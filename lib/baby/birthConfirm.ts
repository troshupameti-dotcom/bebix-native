import { useCallback, useEffect, useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { saveBabyProfileRemote } from "@/lib/babySync";
import { resolveChildren } from "@/lib/children/resolve";
import { getActiveChildId, getChildrenState, setChildrenState } from "@/lib/children/store";
import { useAppState } from "@/lib/state/AppStateContext";

/**
 * "Bebi lindi" ka një hap konfirmimi: pasi shënohet lindja, kreu i bebit tregon lart "A lindi vërtet bebja?" me
 * "Po, lindi" dhe "Kthehu te shtatzënia" (kur u shtyp gabimisht ose po provohej). Kthimi heq vetëm datëlindjen:
 * data e pritur, fotot e barkut dhe shënimet e shtatzënisë mbeten. Shënimi rri vetëm në telefon.
 */
const KEY = "bebix_birth_confirm_v1";
/** Pas kësaj kohe pa përgjigje, lindja quhet e konfirmuar (s'pyetet përgjithmonë). */
const MAX_PENDING_MS = 30 * 86_400_000;

export type BirthMark = { birthDate: string; at: string };

let state: { loaded: boolean; mark: BirthMark | null } = { loaded: false, mark: null };
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function set(mark: BirthMark | null) {
  state = { loaded: true, mark };
  listeners.forEach((l) => l());
}

function load(): Promise<void> {
  loading ??= (async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      const mark = raw ? (JSON.parse(raw) as BirthMark) : null;
      const fresh = mark && typeof mark.birthDate === "string" && Date.now() - new Date(mark.at).getTime() < MAX_PENDING_MS;
      set(fresh ? mark : null);
    } catch {
      set(null);
    }
  })();
  return loading;
}

/** Thirret sapo shënohet "Bebi lindi" (nga kreu i shtatzënisë, Mëso ose Më Shumë). */
export async function noteBirthMarked(birthDate: string): Promise<void> {
  const mark: BirthMark = { birthDate, at: new Date().toISOString() };
  set(mark);
  await AsyncStorage.setItem(KEY, JSON.stringify(mark)).catch(() => {});
}

async function clearMark(): Promise<void> {
  set(null);
  await AsyncStorage.removeItem(KEY).catch(() => {});
}

export function __resetBirthConfirmForTests() {
  state = { loaded: false, mark: null };
  loading = null;
}

/** Për kreun e bebit: a pritet konfirmimi, dhe dy veprimet. */
export function useBirthConfirm(): { pending: boolean; confirm: () => void; undo: () => Promise<void> } {
  const snap = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
  useEffect(() => {
    void load();
  }, []);
  const { state: app, updateProfile } = useAppState();
  const babyName = app.profile.babyName ?? null;

  const confirm = useCallback(() => {
    void clearMark();
  }, []);

  /** Kthehu te shtatzënia: datëlindja hiqet në telefon dhe te serveri; data e pritur mbetet te fëmija. */
  const undo = useCallback(async () => {
    updateProfile({ babyDob: null });
    // Edhe fëmija në telefon, menjëherë (pa pritur serverin, edhe pa rrjet): kreu kthehet te shtatzënia.
    const children = getChildrenState();
    const activeId = getActiveChildId();
    if (activeId) setChildrenState({ children: children.children.map((c) => (c.id === activeId ? { ...c, birthDate: null } : c)) });
    await clearMark();
    await saveBabyProfileRemote(babyName, null);
    await resolveChildren({ force: true }).catch(() => {});
  }, [babyName, updateProfile]);

  return { pending: snap.loaded && !!snap.mark, confirm, undo };
}
