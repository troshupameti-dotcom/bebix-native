import type { SleepEntry } from "@/lib/state/babyTypes";
import { LOOKBACK_DAYS, predictNextWake } from "@/lib/baby/predictions";
import { isNightSleep } from "@/lib/baby/sleepKind";

/**
 * Orari i gjumit nga shënimet e vetë prindit (Meti, 19 dhjetor): nënat shpesh harrojnë ta shtypin butonin. Kur bebi
 * fle zakonisht rreth 13:00 dhe sot s'ka shënim, app-i pyet "Fjeti në 13:00?"; kur gjumi mbetet i hapur, pyet
 * "U zgjua?". Vetëm nga të dhënat e bebit, kurrë nga mesatare të huaja: thotë "zakonisht", jo "duhet".
 *
 * Funksione të pastra me `now` të dhënë, si predictions.ts.
 */
const MIN = 60_000;
const DAY_MIN = 1440;
/** Nisjet brenda kësaj largësie janë i njëjti gjumë i ditës. */
const CLUSTER_MIN = 45;
const MIN_DAYS = 3;
/** Një gjumë i shënuar kaq afër orës së zakonshme do të thotë se s'u harrua. */
const COVER_MIN = 75;
/** Sapo u zgjua: s'pyesim për gjumë tjetër. */
const JUST_WOKE_MIN = 60;
const ASK_FOR_MIN = 4 * 60;
const WAKE_GRACE_MIN = 20;
const REMIND_DAYS = 3;
/** Zgjimet e natës (para 05:00) s'janë orar për t'u kujtuar. */
const FIRST_HOUR = 5;

export type SleepHabit = {
  /** Minuta e ditës, 0–1439. */
  minute: number;
  spreadMin: number;
  days: number;
};
export type QuietHours = { quietFrom: number; quietTo: number };
export type SleepReminder = { id: string; kind: "missed" | "wake"; at: Date; usual: Date };

const ms = (iso: string | null) => (iso ? new Date(iso).getTime() : NaN);
const minuteOf = (t: number) => new Date(t).getHours() * 60 + new Date(t).getMinutes();
const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
/** Largësia me shenjë në rrethin 24-orësh: 23:50 dhe 00:10 janë 20 minuta larg. */
const offset = (minute: number, center: number) => ((minute - center + DAY_MIN * 1.5) % DAY_MIN) - DAY_MIN / 2;
const round5 = (n: number) => Math.round(n / 5) * 5;
const atMinute = (now: Date, dayOffset: number, minute: number) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, 0, minute);

function entries(log: SleepEntry[], now: Date) {
  return log
    .filter((s) => !s.deletedAt && !s.archivedAt)
    .map((s) => ({ s, start: ms(s.startAt), end: s.endAt ? ms(s.endAt) : null }))
    .filter((x) => !Number.isNaN(x.start) && x.start <= now.getTime());
}

export function ongoingSleep(log: SleepEntry[], now: Date): SleepEntry | null {
  return entries(log, now).filter((x) => x.end === null).sort((a, b) => b.start - a.start)[0]?.s ?? null;
}

/** Orët kur bebi bie zakonisht në gjumë: të paktën 3 ditë të ndryshme në 14 ditët e fundit, dhe jo rastësi. */
export function sleepHabits(log: SleepEntry[], now: Date): SleepHabit[] {
  const from = now.getTime() - LOOKBACK_DAYS * DAY_MIN * MIN;
  let starts = entries(log, now)
    // Nën 5 minuta = prekje pa dashje.
    .filter((x) => x.start >= from && (x.end === null || x.end - x.start >= 5 * MIN))
    // Gjumi pas mesnatës i përket mbrëmjes së mëparshme: 00:05 dhe 23:45 e së njëjtës datë janë dy netë.
    .map((x) => ({ minute: minuteOf(x.start), day: new Date(x.start - FIRST_HOUR * 60 * MIN).toDateString() }));
  const loggedDays = new Set(starts.map((x) => x.day)).size;
  const need = Math.max(MIN_DAYS, Math.ceil(loggedDays * 0.4));

  const habits: SleepHabit[] = [];
  while (starts.length >= need) {
    let best = { days: 0, dist: Infinity, center: 0 };
    for (const c of starts) {
      const near = starts.filter((x) => Math.abs(offset(x.minute, c.minute)) <= CLUSTER_MIN);
      const days = new Set(near.map((x) => x.day)).size;
      const dist = near.reduce((sum, x) => sum + Math.abs(offset(x.minute, c.minute)), 0) / near.length;
      if (days > best.days || (days === best.days && dist < best.dist)) best = { days, dist, center: c.minute };
    }
    if (best.days < need) break;
    const center = best.center;
    const offs = starts.map((x) => offset(x.minute, center)).filter((o) => Math.abs(o) <= CLUSTER_MIN);
    const mid = median(offs);
    habits.push({
      minute: (round5(center + mid) + DAY_MIN) % DAY_MIN,
      spreadMin: median(offs.map((o) => Math.abs(o - mid))),
      days: best.days,
    });
    starts = starts.filter((x) => Math.abs(offset(x.minute, center)) > CLUSTER_MIN);
  }
  return habits.filter((h) => h.minute >= FIRST_HOUR * 60).sort((a, b) => a.minute - b.minute);
}

/** Sa presim pas orës së zakonshme para se të pyesim. */
const graceMin = (h: SleepHabit) => Math.min(30, Math.max(15, Math.round(h.spreadMin) + 10));

function covered(log: SleepEntry[], at: number, now: Date): boolean {
  return entries(log, now).some(
    (x) =>
      Math.abs(x.start - at) <= COVER_MIN * MIN ||
      (x.start <= at && x.end !== null && x.end >= at - JUST_WOKE_MIN * MIN)
  );
}

const isDismissed = (at: number, dismissed: number[]) => dismissed.some((d) => Math.abs(d - at) <= COVER_MIN * MIN);

/** Gjumi që prindi ndoshta harroi ta shënojë sot; null kur gjithçka është në rregull. */
export function missedSleep(log: SleepEntry[], now: Date, dismissed: number[] = []): { usual: Date } | null {
  if (ongoingSleep(log, now)) return null;
  const t = now.getTime();
  const last = sleepHabits(log, now)
    .map((h) => ({ h, at: atMinute(now, 0, h.minute).getTime() }))
    .filter(({ h, at }) => at + graceMin(h) * MIN <= t && t - at <= ASK_FOR_MIN * MIN)
    .pop();
  if (!last || covered(log, last.at, now) || isDismissed(last.at, dismissed)) return null;
  // Ka një gjumë të shënuar më vonë: dita ka ecur përpara.
  if (entries(log, now).some((x) => x.start > last.at)) return null;
  return { usual: new Date(last.at) };
}

/** Gjumi i radhës sipas orarit të bebit, brenda 12 orëve; null kur po fle ose s'ka ende orar. */
export function nextUsualSleep(log: SleepEntry[], now: Date, dismissed: number[] = []): Date | null {
  if (ongoingSleep(log, now)) return null;
  const t = now.getTime();
  const habits = sleepHabits(log, now);
  for (const day of [0, 1]) {
    for (const h of habits) {
      const at = atMinute(now, day, h.minute).getTime();
      if (at + graceMin(h) * MIN <= t || at - t > 12 * 60 * MIN) continue;
      if (!covered(log, at, now) && !isDismissed(at, dismissed)) return new Date(at);
    }
  }
  return null;
}

/**
 * Kur zgjohet zakonisht nga gjumi i hapur. Dita: kohëzgjatja e zakonshme. Nata: ora e zakonshme e mëngjesit, sepse
 * nata shpesh shënohet me pjesë dhe kohëzgjatja s'tregon mëngjesin.
 */
export function usualWake(log: SleepEntry[], now: Date): Date | null {
  const open = ongoingSleep(log, now);
  if (!open) return null;
  if (!isNightSleep(open.startAt)) {
    const p = predictNextWake(log, now);
    return p ? new Date(p.at) : null;
  }
  const from = now.getTime() - LOOKBACK_DAYS * DAY_MIN * MIN;
  const perDay = new Map<string, number>();
  for (const x of entries(log, now)) {
    if (x.end === null || x.end < from || !isNightSleep(new Date(x.start))) continue;
    const minute = minuteOf(x.end);
    if (minute < FIRST_HOUR * 60 || minute > 11 * 60) continue;
    const day = new Date(x.end).toDateString();
    perDay.set(day, Math.max(perDay.get(day) ?? 0, minute));
  }
  if (perDay.size < MIN_DAYS) return null;
  const minute = round5(median([...perDay.values()]));
  const start = new Date(open.startAt);
  const sameDay = atMinute(start, 0, minute);
  return sameDay.getTime() > start.getTime() ? sameDay : atMinute(start, 1, minute);
}

/** Gjumi mbeti i hapur shumë pas zgjimit të zakonshëm. `snoozedUntil`: prindi tha "ende fle". */
export function lateWake(log: SleepEntry[], now: Date, snoozedUntil = 0): { entry: SleepEntry; usual: Date } | null {
  const entry = ongoingSleep(log, now);
  const usual = usualWake(log, now);
  if (!entry || !usual) return null;
  if (now.getTime() < Math.max(usual.getTime() + WAKE_GRACE_MIN * MIN, snoozedUntil)) return null;
  return { entry, usual };
}

/** A bie në orët e qeta; `quietFrom === quietTo` = pa orë të qeta. */
export function inQuietHours(at: Date, q: QuietHours): boolean {
  const h = at.getHours();
  if (q.quietFrom === q.quietTo) return false;
  return q.quietFrom > q.quietTo ? h >= q.quietFrom || h < q.quietTo : h >= q.quietFrom && h < q.quietTo;
}

function afterQuiet(at: Date, q: QuietHours): Date {
  if (!inQuietHours(at, q)) return at;
  const end = new Date(at.getFullYear(), at.getMonth(), at.getDate(), q.quietTo);
  return end > at ? end : new Date(at.getFullYear(), at.getMonth(), at.getDate() + 1, q.quietTo);
}

/**
 * Njoftimet lokale për 3 ditët e ardhshme. Rillogariten sa herë ndryshon historiku; nëse app-i s'hapet fare, pas
 * 3 ditësh ndalen vetë. Gjumi i harruar në orët e qeta s'kujtohet; zgjimi pret fundin e tyre.
 */
export function sleepReminders(
  log: SleepEntry[],
  now: Date,
  quiet: QuietHours,
  dismissed: number[] = [],
  snoozedUntil = 0
): SleepReminder[] {
  const out: SleepReminder[] = [];
  const open = ongoingSleep(log, now);
  const wake = usualWake(log, now);
  // Sa kohë fle, s'kujtohet gjumi tjetër: deri një orë pas zgjimit të pritur.
  let busyUntil = 0;
  if (open) {
    const fallback = ms(open.startAt) + (isNightSleep(open.startAt) ? 11 * 60 : 2 * 60) * MIN;
    busyUntil = (wake?.getTime() ?? fallback) + JUST_WOKE_MIN * MIN;
  }
  if (wake) {
    const at = afterQuiet(new Date(Math.max(wake.getTime() + WAKE_GRACE_MIN * MIN, snoozedUntil)), quiet);
    if (at > now) out.push({ id: "bebix-sleep-wake", kind: "wake", at, usual: wake });
  }
  const habits = sleepHabits(log, now);
  for (let day = 0; day < REMIND_DAYS; day++) {
    for (const h of habits) {
      const usual = atMinute(now, day, h.minute);
      const at = new Date(usual.getTime() + graceMin(h) * MIN);
      if (at <= now || usual.getTime() < busyUntil || inQuietHours(at, quiet)) continue;
      if (covered(log, usual.getTime(), now) || isDismissed(usual.getTime(), dismissed)) continue;
      out.push({ id: `bebix-sleep-${day}-${h.minute}`, kind: "missed", at, usual });
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}
