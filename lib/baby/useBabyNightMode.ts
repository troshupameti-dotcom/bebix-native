import { useActiveChild } from "@/lib/age/useActiveChild";
import { useAppState } from "@/lib/state/AppStateContext";
import { useNightMode, type NightPrefs } from "@/lib/baby/nightMode";

/**
 * Modaliteti i natës ka kuptim vetëm kur ka një bebe të lindur (ushqyerja, pelenat dhe gjumi natën). Gjatë
 * shtatzënisë dhe pa fëmijë s'shfaqet: as kreu i natës, as shiriti i errët, as butoni dhe cilësimi.
 * Përdoruesit e vjetër me emër bebeje por pa datë mbeten si më parë.
 */
export function useBabyNightMode(): { active: boolean; prefs: NightPrefs; loaded: boolean; relevant: boolean } {
  const night = useNightMode();
  const { child } = useActiveChild();
  const { state } = useAppState();
  const relevant = !!child.birthDate || (!child.dueDate && !!state.profile.babyName);
  return { ...night, active: night.active && relevant, relevant };
}
