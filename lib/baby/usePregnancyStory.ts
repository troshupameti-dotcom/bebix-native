import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useAppState } from "@/lib/state/AppStateContext";
import { useActiveChild } from "@/lib/age/useActiveChild";
import { bumpPhotos } from "@/lib/baby/bump";
import { loadContractions, loadKicks, type Contraction, type KickSession } from "@/lib/parent/pregnancyTools";
import { buildPregnancyStory, type PregnancyStory } from "@/lib/baby/pregnancyStory";

/** Historiku i shtatzënisë për fëmijën aktiv (fotot nga ditari, lëvizjet dhe kontraksionet nga telefoni). */
export function usePregnancyStory(): PregnancyStory {
  const { state } = useAppState();
  const { child } = useActiveChild();
  const [kicks, setKicks] = useState<KickSession[]>([]);
  const [contractions, setContractions] = useState<Contraction[]>([]);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void loadKicks().then((k) => alive && setKicks(k.history));
      void loadContractions().then((c) => alive && setContractions(c));
      return () => {
        alive = false;
      };
    }, []),
  );

  const bumps = useMemo(
    () => bumpPhotos(state.baby.moments).map(({ moment, week }) => ({ momentId: moment.id, week, date: moment.date })),
    [state.baby.moments],
  );
  return useMemo(
    () => buildPregnancyStory({ bumps, kicks, contractions, dueDate: child.dueDate ?? null, birthDate: child.birthDate ?? null }),
    [bumps, kicks, contractions, child.dueDate, child.birthDate],
  );
}
