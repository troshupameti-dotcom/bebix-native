import { useMemo } from "react";
import { useActiveChild } from "@/lib/age/useActiveChild";
import { useCurrentUserId } from "@/lib/hooks/useCurrentUserId";
import { useHouseholdRole } from "@/lib/hooks/useHouseholdRole";
import { learnProgress, type LearnDates, type LearnProgress } from "./dates";
import { useToday } from "./useToday";

/** Datat e fëmijës aktiv, dita e sotme dhe java/muaji; rillogaritet pas mesnatës dhe kur rihapet app-i. */
export function useLearnDates(): { child: LearnDates; childId: string | null; today: Date; progress: LearnProgress } {
  const today = useToday();
  const { child, childId } = useActiveChild();
  const progress = useMemo(() => learnProgress(child, today), [child, today]);
  return { child, childId, today, progress };
}

/** Java (ose muaji) e sotme nga fëmija aktiv. */
export function useLearnProgress(): LearnProgress {
  return useLearnDates().progress;
}

/** Kush mund t'i ndryshojë datat: vetëm me llogari, dhe jo gjyshërit ("vetëm shikim"). */
export function useCanEditLearnDates(): { userId: string | null; canEdit: boolean } {
  const userId = useCurrentUserId();
  const role = useHouseholdRole();
  return { userId, canEdit: !!userId && role !== "viewer" };
}
