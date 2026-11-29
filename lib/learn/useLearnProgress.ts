import { useMemo } from "react";
import { useActiveChild } from "@/lib/age/useActiveChild";
import { learnProgress, type LearnProgress } from "./dates";
import { useToday } from "./useToday";

/** Java (ose muaji) e sotme nga fëmija aktiv; rillogaritet pas mesnatës dhe kur rihapet app-i. */
export function useLearnProgress(): LearnProgress {
  const today = useToday();
  const { child } = useActiveChild();
  return useMemo(() => learnProgress(child, today), [child, today]);
}
