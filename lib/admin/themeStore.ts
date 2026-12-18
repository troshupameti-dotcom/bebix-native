import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ViewStyle } from "react-native";
import { supabase } from "@/lib/supabase/client";
import { adminColors, alpha, backgroundOf, contrast, DEFAULT_THEME, readTheme, sameTheme, type AdminColors, type AdminTheme } from "@/lib/admin/theme";
import type { ThemeColors } from "@/lib/theme/useThemeColors";

/**
 * Pamja e panelit të adminit në telefon. Kopja në telefon jep ngjyrat menjëherë (edhe pa rrjet); llogaria
 * (`user_metadata.admin_theme`) është burimi i përbashkët me panelin e webit.
 */
const KEY = "bebix_admin_theme_v1";

let current: AdminTheme = DEFAULT_THEME;
let touched = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function apply(next: AdminTheme) {
  if (sameTheme(next, current)) return;
  current = next;
  listeners.forEach((l) => l());
}

/** Thirret kur hapet paneli: kopja e telefonit, pastaj ajo e llogarisë (ndryshimi i fundit, edhe nga web-i). */
export async function loadAdminTheme(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw && !touched) apply(readTheme(JSON.parse(raw)));
  } catch {
    // Kopja e prishur: mbetet pamja që është.
  }
  try {
    const { data } = await supabase.auth.getUser();
    const saved = data.user?.user_metadata?.admin_theme;
    if (!saved || touched) return;
    apply(readTheme(saved));
    await AsyncStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Pa rrjet: mjafton kopja e telefonit.
  }
}

/** Ndërron pamjen menjëherë dhe e ruan. `onError` thirret kur llogaria s'e mori (p.sh. pa rrjet). */
export function setAdminTheme(next: AdminTheme, onError?: () => void): void {
  touched = true;
  apply(next);
  void AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  clearTimeout(timer);
  timer = setTimeout(() => {
    void supabase.auth
      .updateUser({ data: { admin_theme: next } })
      .then(({ error }) => {
        if (error) onError?.();
        // Llogaria e ka: herën tjetër ndiqet sërish ajo, që të vijnë edhe ndryshimet nga web-i.
        else if (sameTheme(next, current)) touched = false;
      })
      .catch(() => onError?.());
  }, 600);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useAdminTheme(): AdminTheme {
  return useSyncExternalStore(subscribe, () => current, () => current);
}

/** Ngjyrat e panelit me emrat e paletës së app-it, që ikonat, çelësat dhe dritaret e përbashkëta t'i marrin vetë. */
function toTokens(c: AdminColors): ThemeColors {
  return {
    cream: c.page,
    creamSoft: c.soft,
    creamLine: c.line,
    surface: c.surface,
    surfaceAlt: c.surfaceAlt,
    ink: c.ink,
    inkSoft: c.inkSoft,
    inkFaint: c.inkFaint,
    olive: c.accentText,
    oliveBg: c.accentBg,
    orange: c.orange,
    orangeBg: c.orangeBg,
    onAccent: contrast("#FFFFFF", c.accentText) >= 4.5 ? "#FFFFFF" : "#000000",
    isDark: c.tone === "dark",
  };
}

export type AdminLook = AdminColors & { tokens: ThemeColors; card: ViewStyle; button: ViewStyle };
let cached: { theme: AdminTheme; look: AdminLook } | null = null;

function lookOf(theme: AdminTheme): AdminLook {
  if (cached?.theme === theme) return cached.look;
  const c = adminColors(theme);
  const dark = c.tone === "dark";
  const glass = theme.finish === "glass";
  const photo = !!backgroundOf(theme).photo;
  const look: AdminLook = {
    ...c,
    tokens: toTokens(c),
    // Xhami: sfondi duket pak nga poshtë, me vijë drite sipër dhe hije të butë.
    card: {
      borderRadius: 18,
      borderWidth: 1,
      borderColor: glass ? (dark ? "rgba(255, 255, 255, 0.16)" : "rgba(255, 255, 255, 0.8)") : c.line,
      backgroundColor: glass ? (dark ? alpha("#1A1D25", photo ? 0.72 : 0.6) : alpha("#FFFFFF", 0.68)) : c.surface,
      boxShadow: glass
        ? dark
          ? "inset 0px 1px 0px rgba(255, 255, 255, 0.24), 0px 12px 26px -14px rgba(0, 0, 0, 0.65)"
          : "inset 0px 1px 0px rgba(255, 255, 255, 0.95), 0px 12px 26px -16px rgba(30, 30, 60, 0.4)"
        : "none",
    },
    button: {
      backgroundColor: c.accent,
      boxShadow: "inset 0px 1px 0px rgba(255, 255, 255, 0.38), 0px 6px 14px -8px rgba(0, 0, 0, 0.55)",
    },
  };
  cached = { theme, look };
  return look;
}

/** Pamja e gatshme për ekranet e panelit. */
export const useAdminLook = (): AdminLook => lookOf(useAdminTheme());
/** Si `useThemeColors`, për ekranet e panelit (edhe jashtë `AdminScreen`). */
export const useAdminColors = (): ThemeColors => useAdminLook().tokens;

export function __resetAdminThemeForTests(): void {
  clearTimeout(timer);
  touched = false;
  apply(DEFAULT_THEME);
}
