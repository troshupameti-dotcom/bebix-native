/**
 * "Mëso": format e të dhënave nga `learn_content` dhe `learn_risk_signs`
 * (supabase/migrations/20261126120000_learn_content.sql). Serveri kthen vetëm rreshtat e publikuar (RLS).
 */

export type LearnKind = "week" | "month" | "normal_or_not" | "myth_fact";
export type LearnPhase = "pregnancy" | "postpartum" | "both";
export type LearnVerdict = "mit" | "fakt";
export type LearnLang = "sq" | "en";

export type LearnContent = {
  id: string;
  kind: LearnKind;
  phase: LearnPhase;
  lang: LearnLang;
  /** Vetëm për kind = "week" (1–42). */
  week: number | null;
  /** Vetëm për kind = "month" (1–12, pas lindjes). */
  month: number | null;
  title: string;
  /** Fjalia e kartës kryesore (javët/muajt). */
  summary: string | null;
  /** Teksti i gjatë (javët/muajt). */
  body: string | null;
  /** Vetëm për kind = "myth_fact". */
  verdict: LearnVerdict | null;
  /** Përgjigja e madhe ("Normale apo jo?", "Mit apo fakt"). */
  answer: string | null;
  /** "Pse". */
  why: string | null;
  /** "Pyet mjekun nëse…"; null = pjesa fshihet. */
  askDoctor: string | null;
  source: string | null;
  /** Emri i mjekut/mamisë që e kqyri; null = rreshti "Verifikuar nga" s'shfaqet. */
  verifiedBy: string | null;
  sortOrder: number;
};

export type RiskLevel = "emergency" | "doctor_today";

export type RiskSign = {
  id: string;
  level: RiskLevel;
  phase: LearnPhase;
  lang: LearnLang;
  text: string;
  source: string | null;
  verifiedBy: string | null;
  sortOrder: number;
};

/** Rreshti si vjen nga Supabase (emrat e kolonave). */
export type LearnContentRow = {
  id: string;
  kind: LearnKind;
  phase: LearnPhase;
  lang: LearnLang | null;
  week: number | null;
  month: number | null;
  title: string;
  summary: string | null;
  body: string | null;
  verdict: LearnVerdict | null;
  answer: string | null;
  why: string | null;
  ask_doctor: string | null;
  source: string | null;
  verified_by: string | null;
  sort_order: number | null;
};

export type RiskSignRow = {
  id: string;
  level: RiskLevel;
  phase: LearnPhase;
  lang: LearnLang | null;
  text: string;
  source: string | null;
  verified_by: string | null;
  sort_order: number | null;
};

/** Kolonat që lexon app-i (asnjë më shumë). */
export const LEARN_CONTENT_COLUMNS =
  "id, kind, phase, lang, week, month, title, summary, body, verdict, answer, why, ask_doctor, source, verified_by, sort_order";
export const RISK_SIGN_COLUMNS = "id, level, phase, lang, text, source, verified_by, sort_order";

/** Tekst bosh ose vetëm hapësira = s'ka (që UI të mos tregojë seksione bosh). */
const clean = (v: string | null | undefined): string | null => (v && v.trim() ? v : null);

export function learnContentFromRow(r: LearnContentRow): LearnContent {
  return {
    id: r.id,
    kind: r.kind,
    phase: r.phase,
    lang: r.lang ?? "sq",
    week: r.week,
    month: r.month,
    title: r.title,
    summary: clean(r.summary),
    body: clean(r.body),
    verdict: r.verdict,
    answer: clean(r.answer),
    why: clean(r.why),
    askDoctor: clean(r.ask_doctor),
    source: clean(r.source),
    verifiedBy: clean(r.verified_by),
    sortOrder: r.sort_order ?? 0,
  };
}

export function riskSignFromRow(r: RiskSignRow): RiskSign {
  return {
    id: r.id,
    level: r.level,
    phase: r.phase,
    lang: r.lang ?? "sq",
    text: r.text,
    source: clean(r.source),
    verifiedBy: clean(r.verified_by),
    sortOrder: r.sort_order ?? 0,
  };
}
