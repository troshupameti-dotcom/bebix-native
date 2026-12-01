import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import { ThemedSwitch } from "@/components/ui/ThemedSwitch";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackButton } from "@/components/ui/BackButton";
import { useAppState } from "@/lib/state/AppStateContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Icon } from "@/components/ui/Icon";
import { shadows } from "@/lib/shadows";
import { hourLabel } from "@/lib/baby/nightMode";
import { useBabyNightMode } from "@/lib/baby/useBabyNightMode";

export default function AppearanceScreen() {
  const { state, setDarkMode } = useAppState();
  const { t } = useLanguage();
  const night = useBabyNightMode();

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="flex-row items-center px-5 pt-2 mb-4">
        <BackButton fallback="/(main)/more" className="mr-3" />
        <Text className="font-display text-xl text-ink">{t("appearance_title")}</Text>
      </View>
      <View className="px-5">
        <Text className="font-body text-sm text-ink-soft mb-6">{t("appearance_hint")}</Text>

        <View className="bg-surface rounded-xl2 overflow-hidden" style={shadows.soft}>
          <View className="flex-row items-center px-4 py-3.5">
            <View className="w-8 h-8 rounded-full bg-cream-soft items-center justify-center mr-3">
              <Icon name="moon" size={16} color="#6E7452" />
            </View>
            <Text className="font-bodyMedium text-sm text-ink flex-1">
              {state.darkMode ? t("appearance_dark") : t("appearance_light")}
            </Text>
            <ThemedSwitch
              value={state.darkMode}
              onValueChange={setDarkMode}
            />
          </View>
        </View>

        {/* Modaliteti i natës: cilësimet (ndezja, orari, pamja e orës) kanë ekranin e vet. Vetëm me bebe të lindur. */}
        {night.relevant ? (
        <View className="bg-surface rounded-xl2 overflow-hidden mt-4" style={shadows.soft}>
          <Pressable onPress={() => router.push("/more/night-mode")} accessibilityRole="button" className="flex-row items-center px-4 py-3.5" style={{ minHeight: 56 }}>
            <View className="w-8 h-8 rounded-full bg-cream-soft items-center justify-center mr-3">
              <Icon name="moon" size={16} color="#B23A1C" />
            </View>
            <View className="flex-1 mr-3">
              <Text className="font-bodyMedium text-sm text-ink">{t("night_title")}</Text>
              <Text className="font-body text-xs text-ink-soft mt-0.5">
                {night.prefs.auto ? t("night_auto_hint", { from: hourLabel(night.prefs.fromHour), to: hourLabel(night.prefs.toHour) }) : t("night_off_hint")}
              </Text>
            </View>
            <Icon name="chevronRight" size={16} color="#A79D8A" />
          </Pressable>
        </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}