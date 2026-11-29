import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase/client";
import {
  LEARN_CONTENT_COLUMNS,
  RISK_SIGN_COLUMNS,
  learnContentFromRow,
  riskSignFromRow,
  type LearnContent,
  type LearnContentRow,
  type LearnLang,
  type RiskSign,
  type RiskSignRow,
} from "./types";

/**
 * "Mëso": leximi nga Supabase. RLS kthen vetëm rreshtat e publikuar; këtu s'ka asnjë rrugë tjetër.
 * Kopja e fundit ruhet në telefon: brenda një dite përdoret pa shkuar në rrjet; pa internet përdoret
 * deri në 14 ditë. Çdo lexim i suksesshëm e zëvendëson krejt, ndaj një artikull i hequr nga publikimi
 * zhduket edhe nga telefoni sapo ka rrjet.
 */
export type LearnData = { content: LearnContent[]; risks: RiskSign[] };
export type LearnLoad = { data: LearnData; fromCache: boolean; stale: boolean };

const DAY_MS = 86_400_000;
/** Pa shkuar në rrjet: përmbajtja ndryshon rrallë, por një heqje nga publikimi arrin brenda ditës. */
export const LEARN_FRESH_MS = DAY_MS;
/** Pa internet: kopja më e vjetër se kaq s'tregohet. */
export const LEARN_OFFLINE_MAX_MS = 14 * DAY_MS;

type Cached = { fetchedAt: number; content: LearnContentRow[]; risks: RiskSignRow[] };

export const learnCacheKey = (lang: LearnLang) => `bebix_learn_content_v1:${lang}`;

/** Shqipja është gjithmonë aty; anglishtja vetëm kur të shkruhet. */
const langsFor = (lang: LearnLang): LearnLang[] => (lang === "sq" ? ["sq"] : [lang, "sq"]);

async function readCache(lang: LearnLang): Promise<Cached | null> {
  try {
    const raw = await AsyncStorage.getItem(learnCacheKey(lang));
    if (!raw) return null;
    const c = JSON.parse(raw) as Cached | null;
    if (!c || typeof c.fetchedAt !== "number" || !Array.isArray(c.content) || !Array.isArray(c.risks)) return null;
    return c;
  } catch {
    return null;
  }
}

const toData = (c: Pick<Cached, "content" | "risks">): LearnData => ({
  content: c.content.map(learnContentFromRow),
  risks: c.risks.map(riskSignFromRow),
});

/** Lexon të dyja tabelat; hedh gabim kur s'ka rrjet ose Supabase s'përgjigjet. */
export async function fetchLearnRows(lang: LearnLang): Promise<Pick<Cached, "content" | "risks">> {
  const langs = langsFor(lang);
  const [content, risks] = await Promise.all([
    supabase.from("learn_content").select(LEARN_CONTENT_COLUMNS).in("lang", langs).order("sort_order"),
    supabase.from("learn_risk_signs").select(RISK_SIGN_COLUMNS).in("lang", langs).order("sort_order"),
  ]);
  if (content.error) throw content.error;
  if (risks.error) throw risks.error;
  return { content: (content.data ?? []) as LearnContentRow[], risks: (risks.data ?? []) as RiskSignRow[] };
}

/**
 * Përmbajtja e Mësos. `force` (butoni "Provo prapë") shkon gjithmonë në rrjet.
 * Hedh gabim vetëm kur s'ka as rrjet as kopje të vlefshme.
 */
export async function loadLearnData(lang: LearnLang, opts: { force?: boolean; now?: number } = {}): Promise<LearnLoad> {
  const now = opts.now ?? Date.now();
  const cached = await readCache(lang);
  const age = cached ? now - cached.fetchedAt : Infinity;
  if (cached && !opts.force && age >= 0 && age < LEARN_FRESH_MS) {
    return { data: toData(cached), fromCache: true, stale: false };
  }
  try {
    const rows = await fetchLearnRows(lang);
    const next: Cached = { fetchedAt: now, ...rows };
    AsyncStorage.setItem(learnCacheKey(lang), JSON.stringify(next)).catch(() => {});
    return { data: toData(next), fromCache: false, stale: false };
  } catch (e) {
    if (cached && age >= 0 && age < LEARN_OFFLINE_MAX_MS) return { data: toData(cached), fromCache: true, stale: true };
    throw e;
  }
}
