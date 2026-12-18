/** Pamja e panelit të adminit: ngjyrat lexohen gjithmonë, zgjedhja ruhet në telefon. */
import { fakeSupabase, renderScreen, visibleText } from "./helpers/screen";
import { act } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AdminSettings from "@/app/(main)/more/admin/settings";
import { __resetAdminCacheForTests } from "@/lib/admin/access";
import { buildInsights } from "@/lib/admin/insights";
import { ACCENTS, adminColors, BACKGROUNDS, contrast, DEFAULT_THEME, readTheme } from "@/lib/admin/theme";
import { __resetAdminThemeForTests } from "@/lib/admin/themeStore";

const settle = async () => {
  for (let i = 0; i < 6; i++) await act(async () => { await new Promise((r) => setTimeout(r, 15)); });
};

beforeEach(() => {
  __resetAdminCacheForTests();
  __resetAdminThemeForTests();
  fakeSupabase().session = { user: { id: "me", email: "admin@shembull.com" } };
  fakeSupabase().tables.admins = { user_id: "me" };
});
afterEach(() => __resetAdminThemeForTests());

it("teksti lexohet me çdo ngjyrë butoni mbi çdo sfond", () => {
  for (const bg of BACKGROUNDS) {
    for (const accent of ACCENTS) {
      const c = adminColors({ accent: accent.key, bg: bg.key, finish: "glass" });
      expect(contrast(c.onAccent, c.accent)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.accentText, c.surface)).toBeGreaterThanOrEqual(4.5);
    }
  }
  expect(readTheme({ accent: "x", bg: 1 })).toEqual(DEFAULT_THEME);
});

it("muajt dhe klientët numërohen pa porositë e anuluara", () => {
  const r = buildInsights(
    [
      { created_at: "2026-12-02", status: "confirmed", total_price: 30, phone: "044111222", full_name: "Arta" },
      { created_at: "2026-12-03", status: "cancelled", total_price: 99, phone: "045111222", full_name: "Besa" },
    ],
    "2026-12-18",
    (iso) => iso,
  );
  expect([r.customers, r.current.revenue, r.months.length]).toEqual([1, 30, 8]);
});

it("zgjedhja e ngjyrës dhe e sfondit ndryshon panelin menjëherë dhe ruhet në telefon", async () => {
  const r = await renderScreen(<AdminSettings />);
  await settle();
  expect(visibleText(r.root)).toEqual(expect.arrayContaining(["Ngjyra e butonave", "Sfondi", "Liqeni", "Aurora"]));
  const tap = (label: string) => act(async () => r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === "function")[0].props.onPress());
  await tap("Blu");
  await tap("Liqeni");
  await settle();
  expect(JSON.parse((await AsyncStorage.getItem("bebix_admin_theme_v1"))!)).toEqual({ accent: "blu", bg: "liqen", finish: "glass" });
  const photos = r.root.findAll((n) => String(n.props.source?.uri ?? "").endsWith("/admin-bg/liqen-p.webp"));
  expect(photos.length).toBeGreaterThan(0);
});
