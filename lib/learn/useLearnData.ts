import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { loadLearnData, type LearnData, type LearnLoad } from "./api";
import type { LearnLang } from "./types";

/**
 * "Mëso": përmbajtja për ekranet (kreu, lista, artikulli, shenjat e rrezikut).
 * - "loading": herën e parë, pa asnjë kopje;
 * - "error": s'ka rrjet dhe s'ka kopje → "S'u ngarkua. Provo prapë." + `reload()`;
 * - "ready": ka të dhëna (`stale` = kopja e telefonit, sepse rrjeti s'u përgjigj).
 * Kopja në memorie e bën kalimin kreu → artikull të menjëhershëm.
 */
export type LearnDataStatus = "loading" | "ready" | "error";
export type LearnDataState = { data: LearnData | null; status: LearnDataStatus; stale: boolean; reload: () => void };

type Snap = { lang: LearnLang; data: LearnData | null; status: LearnDataStatus; stale: boolean };

let memory: { lang: LearnLang; data: LearnData; stale: boolean } | null = null;

/** Vetëm për testet. */
export function __resetLearnMemoryForTests() {
  memory = null;
}

const empty = (lang: LearnLang): Snap => ({ lang, data: null, status: "loading", stale: false });

export function useLearnData(): LearnDataState {
  const { lang: appLang } = useLanguage();
  const lang: LearnLang = appLang === "en" ? "en" : "sq";

  const [snap, setSnap] = useState<Snap>(() =>
    memory?.lang === lang ? { lang, data: memory.data, status: "ready", stale: memory.stale } : empty(lang),
  );
  /** Vetëm përgjigjja e kërkesës së fundit vlen (një përgjigje e vonuar s'mbishkruan të renë). */
  const run = useRef(0);

  /** Përgjigjja e kërkesës `id` (null = s'u lexua). */
  const settle = useCallback(
    (id: number, res: LearnLoad | null) => {
      if (id !== run.current) return;
      if (res) {
        memory = { lang, data: res.data, stale: res.stale };
        setSnap({ lang, data: res.data, status: "ready", stale: res.stale });
        return;
      }
      // Me të dhëna në ekran, gabimi i rifreskimit s'i fshin: mbeten, të shënuara si të vjetra.
      setSnap((s) => (s.lang === lang && s.data ? { ...s, status: "ready", stale: true } : { lang, data: null, status: "error", stale: false }));
    },
    [lang],
  );

  useEffect(() => {
    const id = ++run.current;
    loadLearnData(lang).then(
      (res) => settle(id, res),
      () => settle(id, null),
    );
  }, [lang, settle]);

  const reload = useCallback(() => {
    // Nga gabimi: tregon "po ngarkohet"; me të dhëna në ekran, ato mbeten gjatë rifreskimit.
    setSnap((s) => (s.lang === lang && s.data ? s : empty(lang)));
    const id = ++run.current;
    loadLearnData(lang, { force: true }).then(
      (res) => settle(id, res),
      () => settle(id, null),
    );
  }, [lang, settle]);

  // Gjuha sapo ndryshoi: të dhënat e gjuhës tjetër s'tregohen deri sa të vijnë të rejat.
  const current = snap.lang === lang ? snap : empty(lang);
  return { data: current.data, status: current.status, stale: current.stale, reload };
}
