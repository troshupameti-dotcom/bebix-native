import { useCallback } from "react";
import { supabase } from "@/lib/supabase/client";
import { toChildError } from "@/lib/children/api";
import { resolveChildren } from "@/lib/children/resolve";
import { saveBabyProfileRemote } from "@/lib/babySync";
import { noteBirthMarked } from "@/lib/baby/birthConfirm";
import { useAppState } from "@/lib/state/AppStateContext";

/**
 * "Mëso": ruajtja e datave te fëmija në llogari (jo në telefon), që Baby tab dhe Mëso të shohin të njëjtën gjë.
 */

/**
 * Data e pritur te fëmija aktiv (`children.due_date`; prindi e ka lejen e ndryshimit). Pa asnjë fëmijë në llogari,
 * krijohet i pari "pres bebe", njësoj si te regjistrimi. Hedh gabim kur s'ruhet (pa rrjet, pa leje).
 */
export async function saveDueDate(childId: string | null, dueDate: string, babyName: string | null): Promise<void> {
  if (childId) {
    const { data, error } = await supabase.from("children").update({ due_date: dueDate, updated_at: new Date().toISOString() }).eq("id", childId).select("id");
    if (error) throw error;
    // RLS s'jep gabim kur s'lejon: thjesht s'ndryshon asnjë rresht.
    if (!Array.isArray(data) || data.length === 0) throw new Error("NOT_ALLOWED");
  } else {
    const { error } = await supabase.rpc("add_child", { p_name: babyName || null, p_birth_date: null, p_due_date: dueDate });
    if (error) throw toChildError(error);
  }
  await resolveChildren({ force: true }).catch(() => {});
}

/**
 * "Bebja lindi": e njëjta rrugë si "Bebi lindi" te kreu i shtatzënisë. Profili në telefon ndryshon menjëherë
 * (Mëso kalon te muajt), serveri pas; pa rrjet mbetet në pritje dhe dërgohet më vonë.
 */
export function useMarkBorn(): (birthDate: string) => Promise<void> {
  const { state, updateProfile } = useAppState();
  const babyName = state.profile.babyName ?? null;
  return useCallback(
    async (birthDate: string) => {
      const [y, m, d] = birthDate.split("-").map(Number);
      updateProfile({ babyName, babyDob: new Date(y, m - 1, d).toISOString() });
      // Kreu i bebit pyet "A lindi vërtet?" me mundësinë për t'u kthyer te shtatzënia.
      void noteBirthMarked(birthDate);
      await saveBabyProfileRemote(babyName, birthDate);
      await resolveChildren({ force: true }).catch(() => {});
    },
    [babyName, updateProfile],
  );
}
