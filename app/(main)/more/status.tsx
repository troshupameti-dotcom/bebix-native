import { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Pressable } from "@/components/ui/Pressable";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Baby, Check, HeartHandshake, Sprout, type LucideIcon } from "lucide-react-native";
import { BackButton } from "@/components/ui/BackButton";
import { IconTile, TILE_COLORS } from "@/components/settings/IconTile";
import { AddChildSheet } from "@/components/children/AddChildSheet";
import { PremiumModal } from "@/components/children/PremiumModal";
import { useShopAvailable } from "@/lib/region/region";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { useActiveChild } from "@/lib/age/useActiveChild";
import { useNoChild } from "@/lib/hooks/useNoChild";
import { haptics } from "@/lib/haptics";
import { shadows } from "@/lib/shadows";
import type { TranslationKey } from "@/lib/i18n/translations";

type Status = "expecting" | "baby" | "none";

/**
 * Cilësimet → "Gjendja ime" (Meti, 7 dhjetor): kurdo, "Pres bebe", "Kam bebe" ose "S'kam ende fëmijë". Pa fëmijë s'ka
 * faqe "Bebi"; sapo shtohet shtatzënia ose bebja, faqja del dhe hapet. Gjatë shtatzënisë "Kam bebe" çon te "Bebja
 * lindi". Fëmijët e shtuar s'fshihen nga këtu (s'ka mënyrë të sigurt për t'i hequr nga app-i).
 */
export default function StatusScreen() {
  const { t } = useTranslation();
  const theme = useThemeColors();
  const { child } = useActiveChild();
  const noChild = useNoChild();
  const shop = useShopAvailable();
  const status: Status = noChild ? "none" : !child.birthDate && child.dueDate ? "expecting" : "baby";
  const [sheet, setSheet] = useState<"born" | "expecting" | null>(null);
  const [premium, setPremium] = useState(false);

  const openHome = () => router.navigate("/(main)/baby");

  const options: { key: Status; icon: LucideIcon; color: string; title: TranslationKey; sub: TranslationKey; cta: TranslationKey | null; onPress: (() => void) | null }[] = [
    {
      key: "expecting",
      icon: Sprout,
      color: TILE_COLORS.purple,
      title: "status_expecting",
      sub: "status_expecting_sub",
      cta: status === "none" ? "status_add_expecting" : status === "expecting" ? "more_learn_due" : "status_another",
      onPress: status === "expecting" ? () => router.push("/more/due-date") : () => setSheet("expecting"),
    },
    {
      key: "baby",
      icon: Baby,
      color: TILE_COLORS.pink,
      title: "status_baby",
      sub: "status_baby_sub",
      cta: status === "none" ? "status_add_baby" : status === "expecting" ? "more_learn_born" : "status_another",
      onPress: status === "expecting" ? () => router.push("/more/baby-born") : () => setSheet("born"),
    },
    {
      key: "none",
      icon: HeartHandshake,
      color: TILE_COLORS.teal,
      title: "status_none",
      sub: shop ? "status_none_sub" : "status_none_sub_no_shop",
      cta: null,
      onPress:
        status === "none"
          ? null
          : () =>
              Alert.alert(t("status_none_has_title"), t("status_none_has_body"), [
                { text: t("help_center"), onPress: () => router.push("/more/help") },
                { text: t("ok_action"), style: "cancel" },
              ]),
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="flex-row items-center px-5 pb-2 pt-2">
        <BackButton fallback="/(main)/more" />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 40 }}>
        <Text accessibilityRole="header" className="px-1 font-display text-[26px] leading-[33px] text-ink">
          {t("status_title")}
        </Text>
        <Text className="mb-4 mt-1 px-1 font-body text-[13.5px] leading-[19px] text-ink-soft">{t("status_sub")}</Text>

        {options.map((o) => {
          const current = o.key === status;
          return (
            <Pressable
              key={o.key}
              disabled={!o.onPress}
              onPress={() => {
                haptics.tap();
                o.onPress?.();
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: current, disabled: !o.onPress }}
              accessibilityLabel={[t(o.title), current ? t("status_current") : null, o.cta ? t(o.cta) : null].filter(Boolean).join(", ")}
              style={({ pressed }) => [shadows.soft, { opacity: pressed ? 0.92 : 1, borderWidth: current ? 1.5 : 0, borderColor: theme.olive }]}
              className="mb-3 rounded-2xl bg-surface px-4 py-3.5"
            >
              <View className="flex-row items-center" style={{ gap: 12 }}>
                <IconTile icon={o.icon} color={o.color} size={36} />
                <View className="flex-1">
                  <Text className="font-bodySemibold text-[16px] text-ink">{t(o.title)}</Text>
                  <Text className="mt-0.5 font-body text-[13px] leading-[18px] text-ink-soft">{t(o.sub)}</Text>
                </View>
                {current ? (
                  <View className="flex-row items-center rounded-full bg-olive-bg px-2.5 py-1" style={{ gap: 4 }}>
                    <Check size={13} color={theme.olive} strokeWidth={2.6} />
                    <Text className="font-bodySemibold text-[12px] text-olive">{t("status_current")}</Text>
                  </View>
                ) : null}
              </View>
              {o.cta ? <Text className="mt-2.5 pl-12 font-bodySemibold text-[14px] text-olive">{t(o.cta)} →</Text> : null}
            </Pressable>
          );
        })}
      </ScrollView>

      {sheet ? (
        <AddChildSheet
          key={sheet}
          visible
          initialKind={sheet}
          onClose={() => setSheet(null)}
          onPremium={() => setPremium(true)}
          // Fëmija i parë: faqja "Bebi" del tani, ndaj hapet menjëherë.
          onAdded={status === "none" ? openHome : undefined}
        />
      ) : null}
      <PremiumModal visible={premium} onClose={() => setPremium(false)} />
    </SafeAreaView>
  );
}
