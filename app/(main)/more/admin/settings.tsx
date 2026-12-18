import { Pressable, Text, View } from "react-native";
import { Check } from "lucide-react-native";
import { AdminBackdrop } from "@/components/admin/AdminBackdrop";
import { AdminScreen, Btn, Card, Kpi, SectionTitle } from "@/components/admin/AdminUI";
import { accentHex, ACCENTS, BACKGROUNDS, BG_GROUPS, contrast, DEFAULT_THEME, sameTheme, type AdminTheme } from "@/lib/admin/theme";
import { setAdminTheme, useAdminLook, useAdminTheme } from "@/lib/admin/themeStore";
import { haptics } from "@/lib/haptics";
import { useToast } from "@/lib/toast/ToastContext";

const FINISHES = [
  { key: "glass", label: "Xham", body: "Gjysmë të tejdukshme, me shkëlqim" },
  { key: "solid", label: "Të plota", body: "Pa tejdukshmëri, më të qeta për sytë" },
] as const;

/** Pamja e panelit: ngjyra e butonave, sfondi dhe kartelat. Duket menjëherë dhe ruhet te llogaria (edhe për web-in). */
export default function AdminSettings() {
  const theme = useAdminTheme();
  const look = useAdminLook();
  const { showToast } = useToast();
  const hex = accentHex(theme);
  const custom = theme.accent.startsWith("#");
  const tick = (color: string) => (contrast("#FFFFFF", color) >= 3 ? "#FFFFFF" : "#111216");

  const pick = (part: Partial<AdminTheme>) => {
    haptics.select();
    setAdminTheme({ ...theme, ...part }, () => showToast("Pamja u ruajt vetëm në këtë telefon. Kontrollo internetin."));
  };
  const ring = (on: boolean) => ({ borderWidth: 3, borderColor: on ? look.accentText : "transparent" });

  return (
    <AdminScreen title="Cilësimet" subtitle="Pamja e panelit, e njëjtë në app dhe në web. Klientët s’e shohin.">
      <Card>
        <Text className="font-bodySemibold text-[15px] text-ink">Ngjyra e butonave</Text>
        <View className="mt-3 flex-row flex-wrap" style={{ gap: 8 }}>
          {[...ACCENTS, ...(custom ? [{ key: theme.accent, label: "Ngjyra nga web-i", hex }] : [])].map((a) => {
            const on = theme.accent === a.key;
            return (
              <Pressable key={a.key} onPress={() => pick({ accent: a.key })} accessibilityRole="button" accessibilityLabel={a.label} accessibilityState={{ selected: on }} style={{ borderRadius: 26, padding: 2, ...ring(on) }}>
                <View className="h-10 w-10 items-center justify-center rounded-full" style={[look.button, { backgroundColor: a.hex }]}>
                  {on ? <Check size={18} color={tick(a.hex)} strokeWidth={2.6} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card>
        <Text className="font-bodySemibold text-[15px] text-ink">Sfondi</Text>
        {BG_GROUPS.map((g) => (
          <View key={g.key} className="mt-3">
            <Text className="mb-2 font-bodyMedium text-[13px] text-ink-soft">{g.label}</Text>
            <View className="flex-row flex-wrap" style={{ marginHorizontal: -4 }}>
              {BACKGROUNDS.filter((b) => b.group === g.key).map((b) => {
                const on = theme.bg === b.key;
                return (
                  <Pressable key={b.key} onPress={() => pick({ bg: b.key })} accessibilityRole="button" accessibilityLabel={b.label} accessibilityState={{ selected: on }} style={{ width: "33.33%", padding: 4 }}>
                    <View style={{ borderRadius: 17, padding: 2, ...ring(on) }}>
                      <View style={{ height: 62, borderRadius: 12, overflow: "hidden" }}>
                        <AdminBackdrop bg={b} thumb />
                        {on ? (
                          <View className="absolute right-1.5 top-1.5 h-5 w-5 items-center justify-center rounded-full bg-white">
                            <Check size={13} color="#111216" strokeWidth={3} />
                          </View>
                        ) : null}
                      </View>
                    </View>
                    <Text className="mt-1 px-1 font-bodyMedium text-[12px] text-ink" numberOfLines={1}>{b.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <Text className="font-bodySemibold text-[15px] text-ink">Kartelat</Text>
        {FINISHES.map((f) => {
          const on = theme.finish === f.key;
          return (
            <Pressable key={f.key} onPress={() => pick({ finish: f.key })} accessibilityRole="button" accessibilityLabel={f.label} accessibilityState={{ selected: on }} className="mt-2.5 flex-row items-center rounded-2xl px-4 py-3" style={{ borderWidth: on ? 2 : 1, borderColor: on ? look.accentText : look.line }}>
              <View className="flex-1">
                <Text className="font-bodyMedium text-[14px] text-ink">{f.label}</Text>
                <Text className="mt-0.5 font-body text-[12px] text-ink-soft">{f.body}</Text>
              </View>
              {on ? <Check size={18} color={look.accentText} strokeWidth={2.4} /> : null}
            </Pressable>
          );
        })}
      </Card>

      <SectionTitle>Si duket</SectionTitle>
      <View className="mb-3 flex-row gap-3">
        <Kpi label="Shembull kartele" value="€128.40" />
        <View className="flex-1 justify-center">
          <Btn label="Shembull butoni" onPress={() => haptics.tap()} />
        </View>
      </View>
      <Btn label="Kthe pamjen fillestare" kind="light" disabled={sameTheme(theme, DEFAULT_THEME)} onPress={() => pick(DEFAULT_THEME)} />
    </AdminScreen>
  );
}
