import type { Contraction, KickSession } from "@/lib/parent/pregnancyTools";
import { kickMinutes } from "@/lib/parent/pregnancyTools";

/**
 * "Shtatzënia jote": historiku i gjithë shtatzënisë pas lindjes, nga ajo që prindi shënoi në app (fotot e barkut,
 * lëvizjet, kontraksionet, çanta) dhe datat (e pritura dhe e lindjes). Funksion i pastër; testet: pregnancyStory.test.
 */
export type StoryEvent =
  | { kind: "bump"; at: string; week: number; momentId: string }
  | { kind: "kicks"; at: string; count: number; minutes: number }
  | { kind: "contractions"; at: string; count: number }
  | { kind: "birth"; at: string };

export type PregnancyStory = {
  /** Java e shtatzënisë kur lindi (javë të plota), kur dihen të dyja datat. */
  weeksAtBirth: number | null;
  /** Ditë para (+) ose pas (−) datës së pritur. */
  daysEarly: number | null;
  bumpCount: number;
  kickSessions: number;
  contractionCount: number;
  events: StoryEvent[];
  /** A ka diçka për të treguar (përndryshe karta s'del). */
  hasStory: boolean;
};

const DAY = 86_400_000;
const localDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const parseYmd = (s: string | null | undefined): Date | null => {
  const m = s ? /^(\d{4})-(\d{2})-(\d{2})/.exec(s) : null;
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};

export function buildPregnancyStory(input: {
  bumps: { momentId: string; week: number; date: string }[];
  kicks: KickSession[];
  contractions: Contraction[];
  dueDate: string | null;
  birthDate: string | null;
}): PregnancyStory {
  const due = parseYmd(input.dueDate);
  const birth = input.birthDate ? (parseYmd(input.birthDate) ?? new Date(input.birthDate)) : null;
  const daysEarly = due && birth && !Number.isNaN(birth.getTime()) ? Math.round((localDay(due) - localDay(birth)) / DAY) : null;
  const weeksAtBirth = daysEarly != null ? Math.min(44, Math.max(20, Math.floor((280 - daysEarly) / 7))) : null;

  const events: StoryEvent[] = [];
  for (const b of input.bumps) events.push({ kind: "bump", at: b.date, week: b.week, momentId: b.momentId });
  for (const k of input.kicks) {
    if (k.kicks.length > 0) events.push({ kind: "kicks", at: k.startedAt, count: k.kicks.length, minutes: kickMinutes(k) });
  }
  // Kontraksionet bashkohen sipas ditës: "12 kontraksione" në një rresht, jo 12 rreshta.
  const byDay = new Map<number, { at: string; count: number }>();
  for (const c of input.contractions) {
    if (!c.endAt) continue;
    const key = localDay(new Date(c.startAt));
    const prev = byDay.get(key);
    if (!prev) byDay.set(key, { at: c.startAt, count: 1 });
    else byDay.set(key, { at: c.startAt < prev.at ? c.startAt : prev.at, count: prev.count + 1 });
  }
  for (const v of byDay.values()) events.push({ kind: "contractions", at: v.at, count: v.count });
  // Lindja s'ka orë: vendoset në fund të ditës së saj, që kontraksionet e po asaj dite të dalin para saj
  // (në çdo zonë kohore, edhe kur CI i provon testet me orë të tjera).
  if (birth && !Number.isNaN(birth.getTime())) {
    events.push({ kind: "birth", at: new Date(birth.getFullYear(), birth.getMonth(), birth.getDate(), 23, 59, 59).toISOString() });
  }
  events.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));

  const contractionCount = [...byDay.values()].reduce((s, v) => s + v.count, 0);
  const kickSessions = events.filter((e) => e.kind === "kicks").length;
  return {
    weeksAtBirth,
    daysEarly,
    bumpCount: input.bumps.length,
    kickSessions,
    contractionCount,
    events,
    hasStory: input.bumps.length + kickSessions + contractionCount > 0 || weeksAtBirth != null,
  };
}
