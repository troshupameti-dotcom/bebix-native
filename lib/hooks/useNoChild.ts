import { useAppState, active } from "@/lib/state/AppStateContext";
import { useHouseholdRole } from "@/lib/hooks/useHouseholdRole";
import { useChildren } from "@/lib/children/store";
import { useActiveChild } from "@/lib/age/useActiveChild";

/**
 * "S'kam ende fëmijë": serveri u pyet dhe s'ka asnjë fëmijë, emër, datë apo shënim. Atëherë s'ka faqe "Bebi" (Meti,
 * 7 dhjetor): shiriti e fsheh, Cilësimet fshehin rreshtat e bebit dhe "Gjendja ime" e shton fëmijën. Pa përgjigje nga
 * serveri, ose me shënime të vjetra, mbetet gjithçka si më parë. Kush vetëm shikon familjen s'është kurrë "pa fëmijë".
 */
export function useNoChild(): boolean {
  const { state, hydrated } = useAppState();
  const role = useHouseholdRole();
  const ageInfo = useActiveChild();
  const childrenMode = useChildren().mode;
  const { profile, baby } = state;
  // Para se të lexohet profili nga telefoni, emri i bebit duket bosh: pa `hydrated` kreu do të ikte gabimisht.
  return (
    hydrated &&
    role !== "viewer" &&
    childrenMode !== "unknown" &&
    !ageInfo.childId &&
    !profile.babyName &&
    !profile.babyDob &&
    !ageInfo.child.dueDate &&
    active(baby.feedingLog).length + active(baby.sleepLog).length + active(baby.diaperLog).length === 0
  );
}
