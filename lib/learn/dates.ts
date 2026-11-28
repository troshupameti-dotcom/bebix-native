import { ageInMonths, parseDate, pregnancyProgress } from "@/lib/age/engine";

/**
 * "Mëso": datat, vetëm funksione të pastra (testet: __tests__/learnDates.test.ts).
 * Java dhe muaji vijnë nga motori i moshës (lib/age/engine.ts), që Mëso dhe Baby tab të tregojnë të njëjtin numër;
 * këtu vetëm kufizohen për rrethin (java 1–40, muaji 1–12).
 */

export const LEARN_MAX_WEEK = 40;
export const LEARN_MAX_MONTH = 12;
/** Data e pritur e re lejohet nga 14 ditë më parë deri 273 ditë përpara (java 1). */
export const DUE_MIN_DAYS = -14;
export const DUE_MAX_DAYS = 273;
/** "A lindi bebja?" del sërish vetëm pasi kanë kaluar kaq ditë nga "Jo ende". */
export const BIRTH_PROMPT_COOLDOWN_DAYS = 3;

const DAY_MS = 86_400_000;

export type LearnMode = "onboarding" | "pregnancy" | "postpartum";
export type LearnDates = { dueDate?: string | null; birthDate?: string | null };
export type Trimester = 1 | 2 | 3;

export type LearnProgress =
  | { mode: "onboarding" }
  | { mode: "pregnancy"; week: number; weeksLeft: number; trimester: Trimester; fraction: number; duePassed: boolean }
  | { mode: "postpartum"; month: number; monthsLeft: number; fraction: number };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const pad = (n: number) => String(n).padStart(2, "0");

/** Data lokale si "YYYY-MM-DD" (formati i `children.due_date` / `birth_date`). */
export function toYmd(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Nga rrota (dita, muaji 1–12, viti): "YYYY-MM-DD", ose null për data që s'ekzistojnë (31 shkurt). */
export function ymdFromParts(year: number, month: number, day: number): string | null {
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  return toYmd(d);
}

/** Ditë nga sot deri te data (negative kur ka kaluar), mesnatë lokale me mesnatë lokale. null pa datë. */
export function daysUntil(date: string | null | undefined, now: Date = new Date()): number | null {
  const d = parseDate(date);
  if (!d) return null;
  return Math.round((startOfDay(d).getTime() - startOfDay(now).getTime()) / DAY_MS);
}

/** Datëlindja e vlefshme (jo në të ardhmen). */
function hasBirth(birthDate: string | null | undefined, now: Date): boolean {
  const days = daysUntil(birthDate, now);
  return days != null && days <= 0;
}

/** Mënyra e Mësos, kurrë e ruajtur: me datëlindje → muajt; me datë të pritur → javët; pa asnjë → onboarding. */
export function learnMode(dates: LearnDates | null | undefined, now: Date = new Date()): LearnMode {
  if (hasBirth(dates?.birthDate, now)) return "postpartum";
  if (parseDate(dates?.dueDate)) return "pregnancy";
  return "onboarding";
}

/** Java e plotë e shtatzënisë për rrethin (1–40; pas datës së pritur mbetet 40). */
export function weekFromDue(dueDate: string | null | undefined, now: Date = new Date()): number | null {
  const p = pregnancyProgress(dueDate, now);
  return p ? Math.min(LEARN_MAX_WEEK, p.week) : null;
}

export const weeksLeft = (week: number) => Math.max(0, LEARN_MAX_WEEK - week);

/** Tremujori: javët 1–13, 14–27, 28–40. */
export function trimester(week: number): Trimester {
  if (week <= 13) return 1;
  if (week <= 27) return 2;
  return 3;
}

/** Muaji pas lindjes për rrethin: muaj të plotë, të paktën 1, pas muajit 12 mbetet 12. null pa datë ose në të ardhmen. */
export function monthFromBirth(birthDate: string | null | undefined, now: Date = new Date()): number | null {
  const m = ageInMonths(birthDate, now);
  return m == null ? null : clamp(m, 1, LEARN_MAX_MONTH);
}

export const monthsLeft = (month: number) => Math.max(0, LEARN_MAX_MONTH - month);

/** Sa mbushet rrethi (0–1): java/40 ose muaji/12. */
export function ringFraction(value: number, max: number): number {
  return max > 0 ? clamp(value / max, 0, 1) : 0;
}

/** Gjithçka që i duhet kreut të Mësos, nga datat e fëmijës aktiv. */
export function learnProgress(dates: LearnDates | null | undefined, now: Date = new Date()): LearnProgress {
  const mode = learnMode(dates, now);
  if (mode === "postpartum") {
    const month = monthFromBirth(dates?.birthDate, now) as number;
    return { mode, month, monthsLeft: monthsLeft(month), fraction: ringFraction(month, LEARN_MAX_MONTH) };
  }
  if (mode === "pregnancy") {
    const week = weekFromDue(dates?.dueDate, now) as number;
    const days = daysUntil(dates?.dueDate, now) as number;
    return {
      mode,
      week,
      weeksLeft: weeksLeft(week),
      trimester: trimester(week),
      fraction: ringFraction(week, LEARN_MAX_WEEK),
      duePassed: days < 0,
    };
  }
  return { mode: "onboarding" };
}

export type DueError = "invalid" | "too_past" | "too_far";

/** Data e pritur e re (onboarding ose ndryshimi): nga 14 ditë më parë deri 273 ditë përpara. Datat e ruajtura më parë s'kontrollohen. */
export function validateDue(dueDate: string | null | undefined, now: Date = new Date()): DueError | null {
  const days = daysUntil(dueDate, now);
  if (days == null) return "invalid";
  if (days < DUE_MIN_DAYS) return "too_past";
  if (days > DUE_MAX_DAYS) return "too_far";
  return null;
}

/** "Nuk e di datën": java w (1–40) → data e pritur = sot + (40 − w) × 7 ditë. */
export function dueFromWeek(week: number, now: Date = new Date()): string {
  const w = clamp(Math.round(week), 1, LEARN_MAX_WEEK);
  const today = startOfDay(now);
  return toYmd(new Date(today.getFullYear(), today.getMonth(), today.getDate() + (LEARN_MAX_WEEK - w) * 7));
}

export type BirthError = "invalid" | "future";

/** Datëlindja: s'mund të jetë në të ardhmen. */
export function validateBirth(birthDate: string | null | undefined, now: Date = new Date()): BirthError | null {
  const days = daysUntil(birthDate, now);
  if (days == null) return "invalid";
  if (days > 0) return "future";
  return null;
}

/**
 * "A lindi bebja?": kur data e pritur ka kaluar, s'ka datëlindje, dhe "Jo ende" s'është shtypur ose ka më shumë se
 * 3 ditë. (Që del vetëm një herë për çdo hapje të app-it e mban ekrani.)
 */
export function shouldShowBirthPrompt(
  dates: LearnDates | null | undefined,
  dismissedAt: string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (hasBirth(dates?.birthDate, now)) return false;
  const days = daysUntil(dates?.dueDate, now);
  if (days == null || days >= 0) return false;
  const dismissed = dismissedAt ? new Date(dismissedAt).getTime() : NaN;
  if (Number.isNaN(dismissed)) return true;
  return now.getTime() - dismissed >= BIRTH_PROMPT_COOLDOWN_DAYS * DAY_MS;
}
