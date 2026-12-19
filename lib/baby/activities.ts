import type { IconName } from "@/components/ui/Icon";
import type { ActivityData, ActivityKind, TimelineEvent } from "@/lib/state/babyTypes";
import type { TONES } from "@/lib/theme/tone";
import type { TranslationKey } from "@/lib/i18n/translations";

/**
 * Aktivitetet: koha në bark, banja, shëtitja, loja dhe qumështi i nxjerrë. Ruhen si ngjarje të ditarit (`timeline`)
 * me fushën `activity`, ndaj sinkronizohen me familjen pa ndryshim në bazë. S'janë arritje: kujtimet, libri i vitit
 * dhe pamja e familjes i lënë jashtë me `isMilestoneEvent`.
 */
export type { ActivityData, ActivityKind } from "@/lib/state/babyTypes";

export const ACTIVITY_META: Record<ActivityKind, { icon: IconName; tone: keyof typeof TONES; titleKey: TranslationKey; timed: boolean }> = {
  pump: { icon: "bottle", tone: "pink", titleKey: "act_pump", timed: true },
  tummy: { icon: "baby", tone: "green", titleKey: "act_tummy", timed: true },
  bath: { icon: "bath", tone: "blue", titleKey: "act_bath", timed: false },
  walk: { icon: "globe", tone: "amber", titleKey: "act_walk", timed: true },
  play: { icon: "star", tone: "purple", titleKey: "act_play", timed: true },
};
export const ACTIVITY_KINDS = Object.keys(ACTIVITY_META) as ActivityKind[];

type Event = Pick<TimelineEvent, "activity">;
export const isActivity = <T extends Event>(e: T): e is T & { activity: ActivityData } => !!e.activity && e.activity.kind in ACTIVITY_META;
/** Ngjarje e vërtetë (dhëmb, hapi i parë), jo aktivitet i përditshëm. */
export const isMilestoneEvent = (e: Event): boolean => !e.activity;

/** Aktivitetet e dukshme, më i riu i pari. */
export function activityLog(timeline: TimelineEvent[]): (TimelineEvent & { activity: ActivityData })[] {
  return timeline
    .filter(isActivity)
    .filter((e) => !e.deletedAt && !e.archivedAt && !Number.isNaN(new Date(e.date).getTime()))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export type ActivityDay = { count: number; minutes: number; ml: number };

/** Sa herë, sa minuta dhe sa ml në ditën lokale të `day`. */
export function activityDay(log: TimelineEvent[], kind: ActivityKind, day: Date): ActivityDay {
  const key = day.toDateString();
  const out: ActivityDay = { count: 0, minutes: 0, ml: 0 };
  for (const e of log) {
    if (e.activity?.kind !== kind || new Date(e.date).toDateString() !== key) continue;
    out.count += 1;
    out.minutes += e.activity.durationMin ?? 0;
    out.ml += e.activity.amountMl ?? 0;
  }
  return out;
}

/** 7 ditët e fundit, e sotmja e fundit. */
export function lastSevenDays(now: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i));
}
