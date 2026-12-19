import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Vizita te mjeku: data e radhës dhe pyetjet që prindi s'do t'i harrojë. Vetëm në telefon (si mjetet e shtatzënisë):
 * janë shënime private, dhe s'kanë nevojë për server.
 */
export const VISIT_KEY = "bebix_doctor_visit_v1";
export const VISIT_REMINDER_DAY = "bebix-visit-day-before";
export const VISIT_REMINDER_HOURS = "bebix-visit-two-hours";
export const MAX_QUESTION = 200;

export type VisitQuestion = { id: string; text: string; done: boolean };
export type DoctorVisit = { at: string | null; remind: boolean; questions: VisitQuestion[] };
export const EMPTY_VISIT: DoctorVisit = { at: null, remind: false, questions: [] };

export function addQuestion(v: DoctorVisit, text: string, id: string = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`): DoctorVisit {
  const clean = text.replace(/\s+/g, " ").trim().slice(0, MAX_QUESTION);
  if (!clean || v.questions.some((q) => q.text.toLocaleLowerCase() === clean.toLocaleLowerCase())) return v;
  return { ...v, questions: [...v.questions, { id, text: clean, done: false }] };
}

export const toggleQuestion = (v: DoctorVisit, id: string): DoctorVisit => ({
  ...v,
  questions: v.questions.map((q) => (q.id === id ? { ...q, done: !q.done } : q)),
});
export const removeQuestion = (v: DoctorVisit, id: string): DoctorVisit => ({ ...v, questions: v.questions.filter((q) => q.id !== id) });

/** Kur kujtohet: një ditë para në 18:00 dhe 2 orë para. Vetëm kohët që s'kanë kaluar. */
export function reminderTimes(at: string | null, now: Date = new Date()): { dayBefore: Date | null; hoursBefore: Date | null } {
  const visit = at ? new Date(at) : null;
  if (!visit || Number.isNaN(visit.getTime())) return { dayBefore: null, hoursBefore: null };
  const dayBefore = new Date(visit.getFullYear(), visit.getMonth(), visit.getDate() - 1, 18, 0);
  const hoursBefore = new Date(visit.getTime() - 2 * 3_600_000);
  return { dayBefore: dayBefore > now ? dayBefore : null, hoursBefore: hoursBefore > now ? hoursBefore : null };
}

export function parseVisit(raw: string | null): DoctorVisit {
  if (!raw) return EMPTY_VISIT;
  try {
    const v = JSON.parse(raw) as Partial<DoctorVisit> | null;
    const at = typeof v?.at === "string" && !Number.isNaN(new Date(v.at).getTime()) ? v.at : null;
    const questions = Array.isArray(v?.questions)
      ? v.questions.filter((q): q is VisitQuestion => !!q && typeof q.id === "string" && typeof q.text === "string").map((q) => ({ id: q.id, text: q.text, done: q.done === true }))
      : [];
    return { at, remind: at !== null && v?.remind === true, questions };
  } catch {
    return EMPTY_VISIT;
  }
}

export async function loadVisit(): Promise<DoctorVisit> {
  try {
    return parseVisit(await AsyncStorage.getItem(VISIT_KEY));
  } catch {
    return EMPTY_VISIT;
  }
}

export async function saveVisit(v: DoctorVisit): Promise<void> {
  try {
    await AsyncStorage.setItem(VISIT_KEY, JSON.stringify(v));
  } catch {
    // Pa ruajtje: lista mbetet në ekran.
  }
}
