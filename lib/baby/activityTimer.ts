import AsyncStorage from "@react-native-async-storage/async-storage";
import { ACTIVITY_META, type ActivityKind } from "@/lib/baby/activities";

// Veç nga activities.ts: ditari dhe kujtimet e përdorin atë pa pasur nevojë për ruajtjen në telefon.
// ---------- Kronometri (mbijeton mbylljen e app-it) ----------

export const ACTIVITY_TIMER_KEY = "bebix_activity_timer_v1";
/** `childId`: kronometri i një fëmije s'ruhet te fëmija tjetër. */
export type ActivityTimer = { kind: ActivityKind; startedAt: string; childId: string | null };

/** Pas 6 orësh kronometri është harruar ndezur: s'ruhet si aktivitet. */
export const MAX_TIMER_MIN = 360;

export function timerMinutes(timer: ActivityTimer, now: Date = new Date()): number {
  const min = (now.getTime() - new Date(timer.startedAt).getTime()) / 60_000;
  return Math.min(MAX_TIMER_MIN, Math.max(1, Math.round(min)));
}

export function parseTimer(raw: string | null, now: Date = new Date()): ActivityTimer | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<ActivityTimer>;
    const start = typeof v.startedAt === "string" ? new Date(v.startedAt).getTime() : NaN;
    if (!v.kind || !(v.kind in ACTIVITY_META) || Number.isNaN(start)) return null;
    if (now.getTime() - start > MAX_TIMER_MIN * 60_000) return null;
    return { kind: v.kind, startedAt: v.startedAt as string, childId: typeof v.childId === "string" ? v.childId : null };
  } catch {
    return null;
  }
}

export async function loadTimer(): Promise<ActivityTimer | null> {
  try {
    return parseTimer(await AsyncStorage.getItem(ACTIVITY_TIMER_KEY));
  } catch {
    return null;
  }
}

export async function saveTimer(timer: ActivityTimer | null): Promise<void> {
  try {
    if (timer) await AsyncStorage.setItem(ACTIVITY_TIMER_KEY, JSON.stringify(timer));
    else await AsyncStorage.removeItem(ACTIVITY_TIMER_KEY);
  } catch {
    // Pa ruajtje: kronometri vazhdon në ekran.
  }
}
