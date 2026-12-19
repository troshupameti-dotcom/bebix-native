import type { ActivityKind, BreastSide, DiaperType } from "@/lib/state/babyTypes";

/**
 * "Shkruaje me fjalë": prindi shkruan një fjali ("120 ml në 14:30 dhe pelenë e lagur") dhe TROA e kthen në shënime.
 * Lexohet vetëm në telefon, me rregulla të thjeshta (pa AI, pa rrjet). Asgjë s'ruhet pa e parë prindi: ekrani tregon
 * çfarë u kuptua dhe pret "Ruaj". Kur fjalia s'është e qartë, kthehet bosh, jo një hamendje.
 */
export type QuickEntry =
  | { kind: "feeding"; type: "breast" | "bottle" | "formula" | "water"; amountMl: number | null; durationMin: number | null; side: BreastSide; at: string }
  | { kind: "diaper"; type: DiaperType; at: string }
  | { kind: "sleep"; startAt: string; endAt: string }
  | { kind: "activity"; activity: ActivityKind; durationMin: number | null; amountMl: number | null; at: string }
  | { kind: "growth"; weightKg: number | null; heightCm: number | null; at: string }
  | { kind: "temperature"; celsius: number; at: string };

const MIN = 60_000;

function fold(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

const num = (s: string) => parseFloat(s.replace(",", "."));

/** "40 min", "1 ore", "1 ore e 20 min", "1h 20", "gjysme ore", "nje ore e gjysme". Kthen edhe tekstin pa kohëzgjatjen. */
function takeDuration(text: string): { min: number | null; rest: string } {
  const rules: [RegExp, (m: RegExpMatchArray) => number][] = [
    [/\b(?:nje|1|an?|one) (?:ore|hour) (?:e|and a) (?:gjysme|half)\b/, () => 90],
    [/\b(\d+) ?ore e gjysme\b/, (m) => Number(m[1]) * 60 + 30],
    [/\b(\d+) ?(?:ore|oresh|hours?|hrs?|h) ?(?:e|and)? ?(\d{1,2}) ?(?:minuta?|minutes?|mins?|m)?\b/, (m) => Number(m[1]) * 60 + Number(m[2])],
    [/\b(\d+(?:[.,]\d+)?) ?(?:ore|oresh|hours?|hrs?|h)\b/, (m) => Math.round(num(m[1]) * 60)],
    [/\b(?:gjysme ore|half an hour)\b/, () => 30],
    [/\b(?:nje ore|an hour)\b/, () => 60],
    [/\b(\d+) ?(?:minutash|minuta|minute|minutes|mins?|m)\b/, (m) => Number(m[1])],
  ];
  for (const [re, calc] of rules) {
    const m = text.match(re);
    if (m) return { min: calc(m), rest: text.replace(m[0], " ") };
  }
  return { min: null, rest: text };
}

function clock(h: string, m: string | undefined, half: string | undefined): { h: number; m: number } | null {
  let hour = Number(h);
  const minute = m ? Number(m) : 0;
  if (half?.startsWith("p") && hour < 12) hour += 12;
  if (half?.startsWith("a") && hour === 12) hour = 0;
  return hour <= 23 && minute <= 59 ? { h: hour, m: minute } : null;
}

/** Ora e ditës si çast: sot, ose dje kur ajo orë ende s'ka ardhur (p.sh. "në 23:00" i shkruar në 02:00). */
function atClock(c: { h: number; m: number }, now: Date, yesterday: boolean): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), c.h, c.m);
  if (yesterday || d.getTime() > now.getTime() + 5 * MIN) d.setDate(d.getDate() - 1);
  return d;
}

const TIME = String.raw`(\d{1,2})(?:[:.](\d{2}))? ?(am|pm)?`;

/** Koha e ngjarjes: "para 20 min", "në 14:30", "ora 14", "at 2:30 pm". null = s'u tha. */
function takeTime(text: string, now: Date): { at: Date | null; rest: string; bad: boolean } {
  let rest = text;
  const yesterday = /\b(?:dje|mbreme|yesterday|last night)\b/.test(rest);
  rest = rest.replace(/\b(?:dje|mbreme|sot|yesterday|last night|today|tani|now)\b/g, " ");

  const before = rest.match(/\bpara\b (.+)$/) ?? rest.match(/^(.+?) ago\b/);
  if (before) {
    // Në anglisht kohëzgjatja rri para "ago": merret e fundit, që "slept 40 min 2 hours ago" të mos ngatërrohet.
    const { min, rest: tail } = takeDuration(before[1]);
    if (min != null) {
      const head = text.startsWith(before[0]) && before[0].endsWith("ago") ? tail + rest.slice(before[0].length) : rest.replace(before[0], ` ${tail} `);
      return { at: new Date(now.getTime() - min * MIN), rest: head, bad: false };
    }
  }

  const m = rest.match(new RegExp(String.raw`\b(?:ne oren|ne ora|tek ora|te ora|ora|oren|ne|at) ${TIME}(?![\d.,]| ?(?:ml|kg|cm|min))`)) ?? rest.match(/\b(\d{1,2}):(\d{2}) ?(am|pm)?\b/);
  if (m) {
    const c = clock(m[1], m[2], m[3]);
    if (!c) return { at: null, rest, bad: true };
    return { at: atClock(c, now, yesterday), rest: rest.replace(m[0], " "), bad: false };
  }
  // "Dje" pa orë: s'dihet kur, ndaj s'hamendësohet.
  return { at: null, rest, bad: yesterday };
}

function parseClause(raw: string, now: Date, inherited: Date | null): { entry: QuickEntry | null; at: Date | null } {
  let text = fold(raw);
  if (!text) return { entry: null, at: null };

  const has = (re: RegExp) => re.test(text);
  const sleepy = has(/\b(?:fjeti|gjum\w*|dremit\w*|slept|sleep|nap\w*)\b/);

  // Gjumi me dy orë: "fjeti nga 13 deri 14:30", "nap 13:00-14:30".
  if (sleepy) {
    const range = text.match(new RegExp(String.raw`(?:nga |from |prej )?(?:ora )?${TIME} ?(?:deri(?: ne| te)?|to|until|-|–) ?(?:oren |ora )?${TIME}\b`));
    if (range) {
      const a = clock(range[1], range[2], range[3]);
      const b = clock(range[4], range[5], range[6]);
      if (!a || !b) return { entry: null, at: null };
      const end = atClock(b, now, /\b(?:dje|yesterday)\b/.test(text));
      const start = new Date(end.getFullYear(), end.getMonth(), end.getDate(), a.h, a.m);
      if (start >= end) start.setDate(start.getDate() - 1);
      return end.getTime() - start.getTime() <= 16 * 60 * MIN
        ? { entry: { kind: "sleep", startAt: start.toISOString(), endAt: end.toISOString() }, at: end }
        : { entry: null, at: null };
    }
  }

  const when = takeTime(text, now);
  if (when.bad) return { entry: null, at: null };
  text = when.rest;
  const time = when.at ?? inherited ?? now;
  const at = time.toISOString();
  const done = (entry: QuickEntry) => ({ entry, at: when.at ?? inherited });

  const kg = text.match(/(?<![\d.,])(\d{1,2}(?:[.,]\d{1,3})?) ?(?:kg|kile)\b/);
  const cm = text.match(/(?<![\d.,])(\d{2,3}(?:[.,]\d)?) ?cm\b/);
  if (kg || cm) {
    const weightKg = kg ? num(kg[1]) : null;
    const heightCm = cm ? num(cm[1]) : null;
    // Perimetri i kokës s'është gjatësi; dhe një numër jashtë mundësisë është gabim shtypi.
    if (/\b(?:kok\w*|head)\b/.test(text)) return { entry: null, at: null };
    if ((weightKg != null && (weightKg < 0.4 || weightKg > 60)) || (heightCm != null && (heightCm < 25 || heightCm > 180))) return { entry: null, at: null };
    return done({ kind: "growth", weightKg, heightCm, at });
  }

  if (has(/\b(?:temperatur\w*|temp|ethe\w*|fever)\b/)) {
    const deg = text.match(/\b(3[4-9]|4[0-2])(?:[.,](\d))?\b/);
    return deg ? done({ kind: "temperature", celsius: num(deg[2] ? `${deg[1]}.${deg[2]}` : deg[1]), at }) : { entry: null, at: null };
  }

  const mlMatch = text.match(/\b(\d{1,4}) ?ml\b/);
  const ml = mlMatch ? Number(mlMatch[1]) : null;
  if (ml != null && (ml < 1 || ml > 1000)) return { entry: null, at: null };
  const { min } = takeDuration(text);

  if (has(/\b(?:nxjerr\w*|nxora|nxorra|pompe\w*|pompua\w*|pump\w*)\b/)) return done({ kind: "activity", activity: "pump", amountMl: ml, durationMin: min, at });

  if (has(/\b(?:pelen\w*|diapers?|nappy|kaka|jeshil\w*|urin\w*|poop\w*|pee)\b/)) {
    const wet = /\b(?:lag\w*|urin\w*|wet|pee)\b/.test(text);
    const dirty = /\b(?:kaka|ndot\w*|pis\w*|jashteqitj\w*|dirty|poop\w*)\b/.test(text);
    // "Pelenë" vetëm, pa llojin: s'dihet, ndaj s'ruhet.
    if (!wet && !dirty) return { entry: null, at: null };
    return done({ kind: "diaper", type: wet && dirty ? "both" : wet ? "wet" : "dirty", at });
  }

  if (sleepy) {
    if (min == null || min < 1 || min > 16 * 60) return { entry: null, at: null };
    // "Fjeti 40 min në 13:00": ora është nisja; pa orë, gjumi sapo mbaroi.
    const start = when.at && !/\bago\b|\bpara\b/.test(fold(raw)) ? time : new Date(time.getTime() - min * MIN);
    const end = new Date(start.getTime() + min * MIN);
    if (end.getTime() > now.getTime() + 5 * MIN) return { entry: null, at: null };
    return done({ kind: "sleep", startAt: start.toISOString(), endAt: end.toISOString() });
  }

  const activity: ActivityKind | null = has(/\b(?:bark\w*|tummy)\b/)
    ? "tummy"
    : has(/\b(?:banj\w*|dush\w*|bath\w*)\b/)
      ? "bath"
      : has(/\b(?:shetit\w*|walk\w*|stroll\w*)\b/)
        ? "walk"
        : has(/\b(?:loj\w*|luajt\w*|luajti|play\w*)\b/)
          ? "play"
          : null;
  if (activity) return done({ kind: "activity", activity, durationMin: min, amountMl: null, at });

  if (has(/\b(?:gji|gjiri\w*|gjirin|breast\w*|nursed?)\b/)) {
    const left = /\b(?:majt\w*|left)\b/.test(text);
    const right = /\b(?:djatht\w*|right)\b/.test(text);
    return done({ kind: "feeding", type: "breast", amountMl: ml, durationMin: min, side: left && right ? "both" : left ? "left" : right ? "right" : null, at });
  }
  if (ml != null) {
    const type = has(/\b(?:uje|ujin|water)\b/) ? "water" : has(/\bformul\w*\b/) ? "formula" : "bottle";
    return done({ kind: "feeding", type, amountMl: ml, durationMin: null, side: null, at });
  }
  return { entry: null, at: when.at };
}

/**
 * Ndan fjalinë te "dhe", "pastaj", ";" dhe presja (jo presja brenda numrit) dhe lexon secilën pjesë. Ora e thënë një
 * herë vlen edhe për pjesët pas saj. `missed`: pjesët që s'u kuptuan, që prindi t'i shohë.
 */
export function parseQuickText(input: string, now: Date = new Date()): { entries: QuickEntry[]; missed: string[] } {
  const entries: QuickEntry[] = [];
  const missed: string[] = [];
  let inherited: Date | null = null;
  const parts = input
    .slice(0, 300)
    // "lagur dhe kaka", "majtas dhe djathtas" janë një shënim i vetëm: "dhe" ndan vetëm para një ngjarjeje të re.
    .split(/\s*(?:;|\n|,(?!\d)|\s+(?:pastaj|then)\s+|\s+(?:dhe|and)\s+(?!(?:me |e |te )?(?:kaka|lag|ndot|pis|jasht|urin|majt|djath|gjys|poop|pee|wet(?! diaper)|dirty(?! diaper)|left|right|a half)))\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);
  for (const part of parts) {
    const { entry, at } = parseClause(part, now, inherited);
    if (entry) entries.push(entry);
    else missed.push(part);
    if (at) inherited = at;
  }
  return { entries, missed };
}
