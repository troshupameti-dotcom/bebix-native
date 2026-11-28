import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * "Mëso": vetëm ato që s'janë te fëmija në llogari ruhen në telefon, veç për çdo llogari
 * (një llogari tjetër në të njëjtin telefon s'e sheh numrin e mjekut). Datat rrinë te `children`.
 */
export type LearnLocal = {
  /** Kur u shtyp "Jo ende" te "A lindi bebja?" (ISO). */
  birthPromptDismissedAt: string | null;
  /** Numri i mjekut/gjinekologut, vetëm në këtë telefon. */
  doctorPhone: string | null;
};

const EMPTY: LearnLocal = { birthPromptDismissedAt: null, doctorPhone: null };

export const learnStorageKey = (owner: string | null | undefined) => `bebix_learn_v1:${owner || "guest"}`;

const str = (v: unknown): string | null => (typeof v === "string" && v ? v : null);

export async function loadLearnLocal(owner: string | null | undefined): Promise<LearnLocal> {
  try {
    const raw = await AsyncStorage.getItem(learnStorageKey(owner));
    if (!raw) return { ...EMPTY };
    const o = JSON.parse(raw) as Record<string, unknown> | null;
    return {
      birthPromptDismissedAt: str(o?.birthPromptDismissedAt),
      doctorPhone: normalizeDoctorPhone(str(o?.doctorPhone)),
    };
  } catch {
    return { ...EMPTY };
  }
}

/** Ndryshon vetëm fushat e dhëna; kthen gjendjen e re (edhe kur shkrimi dështon, që ekrani të mos ngecë). */
export async function saveLearnLocal(owner: string | null | undefined, patch: Partial<LearnLocal>): Promise<LearnLocal> {
  const next = { ...(await loadLearnLocal(owner)), ...patch };
  try {
    await AsyncStorage.setItem(learnStorageKey(owner), JSON.stringify(next));
  } catch {
    // ruhet herën tjetër
  }
  return next;
}

/**
 * Numri për `tel:`: hapësirat, vizat, pikat dhe kllapat hiqen; lejohet "+" vetëm në fillim.
 * null kur s'duket numër telefoni (më pak se 6 ose më shumë se 15 shifra, ose shkronja).
 */
export function normalizeDoctorPhone(input: string | null | undefined): string | null {
  if (!input) return null;
  const compact = input.trim().replace(/[\s\-.()/]/g, "");
  const plus = compact.startsWith("+");
  const digits = plus ? compact.slice(1) : compact;
  if (!/^\d{6,15}$/.test(digits)) return null;
  return (plus ? "+" : "") + digits;
}
