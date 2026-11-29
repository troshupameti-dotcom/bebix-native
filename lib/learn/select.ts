import type { LearnProgress } from "./dates";
import type { LearnContent, LearnKind, LearnLang, LearnPhase, RiskSign } from "./types";

/**
 * "Mëso": çfarë shfaqet, nga përmbajtja e publikuar (funksione të pastra; testet: __tests__/learnSelect.test.ts).
 * Asnjë tekst s'krijohet këtu: vetëm zgjidhet dhe renditet ajo që vjen nga baza.
 */

export type LearnCategory = "normal_or_not" | "myth_fact";
export const LEARN_CATEGORIES: LearnCategory[] = ["normal_or_not", "myth_fact"];

/** Faza e përmbajtjes për mënyrën; null = onboarding (pa fazë). */
export function phaseOf(progress: LearnProgress | null | undefined): Exclude<LearnPhase, "both"> | null {
  if (progress?.mode === "pregnancy") return "pregnancy";
  if (progress?.mode === "postpartum") return "postpartum";
  return null;
}

const byOrder = <T extends { sortOrder: number; id: string }>(a: T, b: T) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id);

/** Gjuha e përdoruesit kur ka tekst në të; përndryshe shqip (për çdo grup veç e veç). */
export function pickLang<T extends { lang: LearnLang }>(rows: T[], lang: LearnLang): T[] {
  const own = rows.filter((r) => r.lang === lang);
  return own.length > 0 ? own : rows.filter((r) => r.lang === "sq");
}

const ofKind = (content: LearnContent[], kind: LearnKind, lang: LearnLang) =>
  pickLang(
    content.filter((c) => c.kind === kind),
    lang,
  );

const fitsPhase = (rowPhase: LearnPhase, phase: Exclude<LearnPhase, "both"> | null) =>
  phase == null || rowPhase === phase || rowPhase === "both";

/**
 * Karta kryesore: java (ose muaji) më e madhe ≤ e sotmja; kur s'ka asnjë të tillë, më e vogla që ekziston.
 * null kur s'ka asnjë të publikuar (kreu tregon rrethin pa kartë).
 */
export function pickHero(content: LearnContent[], progress: LearnProgress | null | undefined, lang: LearnLang = "sq"): LearnContent | null {
  if (!progress || progress.mode === "onboarding") return null;
  const kind = progress.mode === "pregnancy" ? "week" : "month";
  const current = progress.mode === "pregnancy" ? progress.week : progress.month;
  const numOf = (c: LearnContent) => (kind === "week" ? c.week : c.month);
  const rows = ofKind(content, kind, lang)
    .filter((c) => numOf(c) != null)
    .sort((a, b) => (numOf(a) as number) - (numOf(b) as number) || byOrder(a, b));
  if (rows.length === 0) return null;
  const reached = rows.filter((c) => (numOf(c) as number) <= current);
  return reached.length > 0 ? reached[reached.length - 1] : rows[0];
}

/** Artikujt e një kategorie për fazën e sotme, sipas `sort_order`. */
export function categoryItems(
  content: LearnContent[],
  kind: LearnCategory,
  phase: Exclude<LearnPhase, "both"> | null,
  lang: LearnLang = "sq",
): LearnContent[] {
  return ofKind(content, kind, lang)
    .filter((c) => fitsPhase(c.phase, phase))
    .sort(byOrder);
}

/** Pllakat e kreut: vetëm kategoritë që kanë të paktën një artikull (asnjë pllakë bosh). */
export function visibleCategories(content: LearnContent[], phase: Exclude<LearnPhase, "both"> | null, lang: LearnLang = "sq"): LearnCategory[] {
  return LEARN_CATEGORIES.filter((k) => categoryItems(content, k, phase, lang).length > 0);
}

/** Artikulli tjetër në të njëjtën listë; pas të fundit vjen i pari. null kur lista ka vetëm këtë. */
export function nextInList(items: LearnContent[], id: string): LearnContent | null {
  if (items.length < 2) return null;
  const i = items.findIndex((c) => c.id === id);
  if (i < 0) return null;
  return items[(i + 1) % items.length];
}

export type RiskGroups = { emergency: RiskSign[]; doctorToday: RiskSign[] };

/** Shenjat e rrezikut për fazën e sotme, në dy nivele. */
export function riskGroups(risks: RiskSign[], phase: Exclude<LearnPhase, "both"> | null, lang: LearnLang = "sq"): RiskGroups {
  const rows = pickLang(risks, lang)
    .filter((r) => fitsPhase(r.phase, phase))
    .sort(byOrder);
  return { emergency: rows.filter((r) => r.level === "emergency"), doctorToday: rows.filter((r) => r.level === "doctor_today") };
}

/** Burimet e rreshtave, pa përsëritje dhe sipas radhës: "CDC, ACOG, NHS, Tommy's". */
export function sourcesOf(rows: { source: string | null }[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const r of rows) {
    for (const part of (r.source ?? "").split(",")) {
      const s = part.trim();
      if (s && !seen.has(s.toLowerCase())) {
        seen.add(s.toLowerCase());
        out.push(s);
      }
    }
  }
  return out;
}

const WORDS_PER_MINUTE = 200;

/** "Lexo · N min": të gjitha tekstet që shfaq artikulli, 200 fjalë në minutë, të paktën 1. */
export function readingMinutes(item: Pick<LearnContent, "title" | "summary" | "body" | "answer" | "why" | "askDoctor">): number {
  const text = [item.title, item.summary, item.body, item.answer, item.why, item.askDoctor].filter(Boolean).join(" ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Paragrafët e `body` (rreshta bosh ndajnë paragrafët). */
export function paragraphs(body: string | null | undefined): string[] {
  return (body ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
