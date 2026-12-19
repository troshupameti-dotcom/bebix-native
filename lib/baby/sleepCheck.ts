import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setLocalReminder } from "@/lib/notifications";
import { isNotificationEnabled } from "@/lib/notifications/catalog";
import { clockTime } from "@/lib/dateUtils";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useAppState } from "@/lib/state/AppStateContext";
import type { SleepEntry } from "@/lib/state/babyTypes";
import { useActiveChild } from "@/lib/age/useActiveChild";
import { hasFeature } from "@/lib/age/stageConfig";
import { useHouseholdRole } from "@/lib/hooks/useHouseholdRole";
import { lateWake, missedSleep, nextUsualSleep, sleepReminders, type SleepReminder } from "@/lib/baby/sleepPattern";

/** Përgjigjet e prindit ("Jo", "Ende fle") dhe njoftimet e planifikuara; vetëm në telefon. */
const ANSWERS_KEY = "bebix_sleep_answers_v1";
const PLANNED_KEY = "bebix_sleep_reminders_v1";
const SNOOZE_MS = 60 * 60_000;
/** Pyetja rri kaq që nga hera e parë që u pa, pastaj ikën vetë (Meti, 20 dhjetor: "mos të jetë konstante"). */
const VISIBLE_MS = 10 * 60_000;
/** "Gjumi i radhës" del vetëm kur po afron. */
const NEXT_SOON_MS = 60 * 60_000;

type Answers = { dismissed: { child: string; at: number }[]; snooze: { entryId: string; until: number } | null; asked: { key: string; at: number }[] };
let answers: Answers = { dismissed: [], snooze: null, asked: [] };
let ready = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(next: Answers) {
  answers = next;
  listeners.forEach((l) => l());
}

function load() {
  loading ??= AsyncStorage.getItem(ANSWERS_KEY)
    .then((raw) => {
      const v = (raw ? JSON.parse(raw) : {}) as Partial<Answers>;
      ready = true;
      emit({ dismissed: Array.isArray(v.dismissed) ? v.dismissed : [], snooze: v.snooze ?? null, asked: Array.isArray(v.asked) ? v.asked : [] });
    })
    .catch(() => {
      ready = true;
      emit({ ...answers });
    });
  return loading;
}

function save(next: Answers) {
  emit(next);
  AsyncStorage.setItem(ANSWERS_KEY, JSON.stringify(next)).catch(() => {});
}

export function dismissMissedSleep(child: string, usual: Date) {
  const yesterday = Date.now() - 86_400_000;
  save({ ...answers, dismissed: [...answers.dismissed.filter((d) => d.at > yesterday), { child, at: usual.getTime() }] });
}

export function snoozeWake(entryId: string) {
  // Pas një ore pyetet sërish, ndaj harrohet që u pa.
  const asked = answers.asked.filter((a) => a.key !== wakeKey(entryId));
  save({ ...answers, asked, snooze: { entryId, until: Date.now() + SNOOZE_MS } });
}

export const wakeKey = (entryId: string) => `wake:${entryId}`;
export const missedKey = (child: string, usual: Date) => `missed:${child}:${usual.getTime()}`;

/** Shënon herën e parë që prindi e pa pyetjen. Pret leximin, që të mos i mbishkruajë përgjigjet e ruajtura. */
export async function markAsked(key: string) {
  await load();
  if (answers.asked.some((a) => a.key === key)) return;
  const yesterday = Date.now() - 86_400_000;
  save({ ...answers, asked: [...answers.asked.filter((a) => a.at > yesterday), { key, at: Date.now() }] });
}

/** Rifreskohet çdo minutë dhe kur app-i kthehet në ekran. */
function useMinute(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = setInterval(tick, 60_000);
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") tick();
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);
  return now;
}

function useAnswers(childId: string | null) {
  const a = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => answers,
    () => answers
  );
  useEffect(() => {
    void load();
  }, []);
  const child = childId ?? "";
  return useMemo(
    () => ({ child, dismissed: a.dismissed.filter((d) => d.child === child).map((d) => d.at), snooze: a.snooze, asked: a.asked }),
    [a, child]
  );
}

/** "Ende fle" vlen vetëm për gjumin ku u tha. */
function snoozedUntil(log: SleepEntry[], snooze: Answers["snooze"]): number {
  const open = log.find((s) => !s.endAt && !s.deletedAt && !s.archivedAt);
  return open && snooze?.entryId === open.id ? snooze.until : 0;
}

/** `tick` mund të jetë deri një minutë i vjetër: një gjumë i nisur tani do të dukej "në të ardhmen". */
function check(tick: Date, log: SleepEntry[], dismissed: number[], snooze: Answers["snooze"]) {
  const now = new Date(Math.max(tick.getTime(), Date.now()));
  return {
    now,
    missed: missedSleep(log, now, dismissed),
    late: lateWake(log, now, snoozedUntil(log, snooze)),
    next: nextUsualSleep(log, now, dismissed),
  };
}

/** Çfarë pyet ose sugjeron kreu i bebit tani. */
export function useSleepCheck() {
  const tick = useMinute();
  const { state } = useAppState();
  const log = state.baby.sleepLog;
  const { childId } = useActiveChild();
  const { child, dismissed, snooze, asked } = useAnswers(childId);
  const result = useMemo(() => check(tick, log, dismissed, snooze), [tick, log, dismissed, snooze]);
  const { now, missed, late, next } = result;
  const key = late ? wakeKey(late.entry.id) : missed ? missedKey(child, missed.usual) : null;
  const seen = asked.find((a) => a.key === key)?.at;
  return {
    now,
    missed,
    late,
    child,
    key,
    /** Koha për ta parë kaloi (ose përgjigjet s'janë lexuar ende). */
    expired: !ready || (seen !== undefined && now.getTime() - seen >= VISIBLE_MS),
    next: next && next.getTime() - now.getTime() <= NEXT_SOON_MS ? next : null,
  };
}

// --- Njoftimet lokale --------------------------------------------------------

type Planned = SleepReminder & { title: string; body: string };
let queue: Promise<unknown> = Promise.resolve();

/** Zëvendëson njoftimet e planifikuara me listën e re; pa ndryshim s'bën asgjë. Thirrjet radhiten. */
export function syncSleepReminders(list: Planned[]): Promise<void> {
  const run = queue.then(async () => {
    const raw = await AsyncStorage.getItem(PLANNED_KEY);
    const prev = raw ? (JSON.parse(raw) as { ids: string[]; sig: string }) : { ids: [], sig: "" };
    const future = list.filter((r) => r.at.getTime() > Date.now());
    const sig = future.map((r) => `${r.id}:${r.at.getTime()}:${r.title}:${r.body}`).join("|");
    if (sig === prev.sig) return;
    for (const id of prev.ids) await setLocalReminder(id, null);
    const ids: string[] = [];
    for (const r of future) {
      // `ask: false`: leja kërkohet te hyrja, jo në sfond.
      const ok = await setLocalReminder(r.id, { title: r.title, body: r.body, date: r.at, data: { type: "sleep_check" }, ask: false });
      if (!ok) break;
      ids.push(r.id);
    }
    // Pa leje ende: nënshkrimi bosh e provon sërish herën tjetër.
    await AsyncStorage.setItem(PLANNED_KEY, JSON.stringify({ ids, sig: ids.length === future.length ? sig : "" }));
  });
  const safe = run.catch(() => {});
  queue = safe;
  return safe;
}

/** Mban njoftimet e gjumit në hap me historikun. Thirret një herë, te layout-i i skedave. */
export function useSleepReminders(isAuthenticated: boolean, permissionReady: boolean) {
  const tick = useMinute();
  const { t } = useTranslation();
  const { state, hydrated } = useAppState();
  const { stage, childId } = useActiveChild();
  const { dismissed, snooze } = useAnswers(childId);
  const role = useHouseholdRole();
  const log = state.baby.sleepLog;
  const prefs = state.notificationPrefs;
  const name = state.profile.babyName?.trim() || t("sleep_check_baby");
  const on = isAuthenticated && role !== "viewer" && hasFeature(stage, "trackers") && isNotificationEnabled(prefs, "baby_sleep");
  useEffect(() => {
    if (!hydrated) return;
    const list = on ? sleepReminders(log, new Date(), prefs, dismissed, snoozedUntil(log, snooze)) : [];
    void syncSleepReminders(
      list.map((r) => ({
        ...r,
        title: t(r.kind === "wake" ? "sleep_check_wake_title" : "sleep_check_missed_title", { name }),
        body: t(r.kind === "wake" ? "sleep_push_wake_body" : "sleep_push_missed_body", { time: clockTime(r.usual) }),
      }))
    );
  }, [tick, hydrated, on, log, prefs, dismissed, snooze, name, t, permissionReady]);
}
