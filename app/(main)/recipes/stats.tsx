import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BarChart3, Info, X } from "lucide-react-native";
import { BackButton } from "@/components/ui/BackButton";
import { Chip } from "@/components/stories/StoryParts";
import { useDayLabels } from "@/components/recipes/PlanParts";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { useTones } from "@/lib/theme/tone";
import { haptics } from "@/lib/haptics";
import { isoDay } from "@/lib/recipes/planner";
import { last7Days, mealStats, useMealLog, type MealWho, type StatsPeriod } from "@/lib/recipes/mealLog";
import type { TranslationKey } from "@/lib/i18n/translations";

const MACROS: { key: "kcal" | "protein" | "carbs" | "fat"; label: TranslationKey; unit: string; tone: "orange" | "green" | "amber" | "purple" }[] = [
  { key: "kcal", label: "stats_kcal", unit: "kcal", tone: "orange" },
  { key: "protein", label: "stats_protein", unit: "g", tone: "green" },
  { key: "carbs", label: "stats_carbs", unit: "g", tone: "amber" },
  { key: "fat", label: "stats_fat", unit: "g", tone: "purple" },
];

const round = (v: number, kcal: boolean) => (kcal ? Math.round(v) : Math.round(v * 10) / 10);

/**
 * "Statistikat e ushqimit": kalori, proteina, karbohidrate dhe yndyrna për bebin ose mamin, sot / këtë javë / këtë
 * muaj, nga vaktet e shënuara ("Shëno si ushqim" te receta e bebit, "E hëngra" te receta për të rriturit).
 */
export default function FoodStatsScreen() {
  const { t } = useTranslation();
  const c = useThemeColors();
  const tones = useTones();
  const labels = useDayLabels();
  const { list, remove } = useMealLog();
  const [who, setWho] = useState<MealWho>("baby");
  const [period, setPeriod] = useState<StatsPeriod>("day");
  // Ora llogaritet kur hapet ekrani (jo në çdo render).
  const [now] = useState(() => new Date());

  const stats = useMemo(() => mealStats(list, who, period, now), [list, who, period, now]);
  const bars = useMemo(() => last7Days(list, who, now), [list, who, now]);
  const maxBar = Math.max(1, ...bars.map((b) => b.kcal));

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top", "left", "right"]}>
      <View className="px-4 pb-1 pt-2">
        <BackButton fallback="/(main)/recipes" />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36, alignItems: "center" }}>
        <View style={{ width: "100%", maxWidth: 760 }}>
          <View className="flex-row items-center" style={{ gap: 10 }}>
            <BarChart3 size={22} color={tones.green.tint} />
            <Text accessibilityRole="header" className="flex-1 font-display text-[26px] leading-[33px] text-ink">
              {t("stats_title")}
            </Text>
          </View>
          <Text className="mt-1 font-body text-[13.5px] leading-[19px] text-ink-soft">{t("stats_sub")}</Text>

          <View className="mt-4 flex-row" style={{ gap: 8 }}>
            <Chip label={t("stats_baby")} selected={who === "baby"} onPress={() => setWho("baby")} />
            <Chip label={t("stats_mom")} selected={who === "mom"} onPress={() => setWho("mom")} />
          </View>
          <View className="mt-3 flex-row rounded-2xl border border-cream-line bg-surface p-1" accessibilityRole="tablist">
            {(["day", "week", "month"] as StatsPeriod[]).map((p) => {
              const on = period === p;
              return (
                <Pressable
                  key={p}
                  onPress={() => {
                    haptics.select();
                    setPeriod(p);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  className={`flex-1 items-center justify-center rounded-xl ${on ? "bg-ink" : ""}`}
                  style={{ minHeight: 38 }}
                >
                  <Text className={`font-bodySemibold text-[13.5px] ${on ? "text-cream" : "text-ink-soft"}`}>{t(`stats_${p}` as TranslationKey)}</Text>
                </Pressable>
              );
            })}
          </View>

          <View className="mt-4 flex-row flex-wrap justify-between" style={{ rowGap: 10 }}>
            {MACROS.map((m) => {
              const tone = tones[m.tone];
              return (
                <View key={m.key} className="rounded-2xl p-3.5" style={{ width: "48.5%", backgroundColor: tone.tintBg }}>
                  <Text className="font-bodyMedium text-[12.5px]" style={{ color: tone.ink }}>
                    {t(m.label)}
                  </Text>
                  <Text className="mt-1 font-display text-[24px] leading-[30px]" style={{ color: tone.ink }} numberOfLines={1} adjustsFontSizeToFit>
                    {round(stats.total[m.key], m.key === "kcal")} <Text className="font-body text-[13px]">{m.unit}</Text>
                  </Text>
                  {period !== "day" ? (
                    <Text className="mt-0.5 font-body text-[11.5px]" style={{ color: tone.ink }}>
                      {t("stats_per_day", { n: String(round(stats.perDay[m.key], m.key === "kcal")), unit: m.unit })}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>

          {/* Kaloritë e 7 ditëve të fundit. */}
          <Text className="mb-2 mt-6 font-bodySemibold text-[15px] text-ink">{t("stats_last7")}</Text>
          <View className="flex-row items-end rounded-2xl border border-cream-line bg-surface px-3 pb-2 pt-3" style={{ height: 150, gap: 6 }}>
            {bars.map((b) => (
              <View key={b.day.toISOString()} className="flex-1 items-center" accessible accessibilityLabel={`${labels.long(isoDay(b.day))}: ${Math.round(b.kcal)} kcal`}>
                <Text className="mb-1 font-body text-[10px] text-ink-faint">{b.kcal ? Math.round(b.kcal) : ""}</Text>
                <View className="w-full rounded-md" style={{ height: Math.max(3, (b.kcal / maxBar) * 90), backgroundColor: b.kcal ? tones.orange.tint : c.creamLine }} />
                <Text className="mt-1 font-bodyMedium text-[11px] text-ink-soft">{labels.short(isoDay(b.day))}</Text>
              </View>
            ))}
          </View>

          <Text className="mb-1 mt-6 font-bodySemibold text-[15px] text-ink">{t("stats_meals")}</Text>
          {stats.entries.length === 0 ? <Text className="mt-1 rounded-2xl bg-cream-soft p-3.5 font-body text-[13.5px] leading-5 text-ink-soft">{who === "baby" ? t("stats_empty_baby") : t("stats_empty_mom")}</Text> : null}
          {stats.entries.map((e) => (
            <View key={e.id} className="flex-row items-center border-b border-cream-line py-2.5" style={{ gap: 10 }}>
              <View className="flex-1">
                <Text numberOfLines={1} className="font-bodyMedium text-[14px] text-ink">
                  {e.title}
                </Text>
                <Text className="font-body text-[12px] text-ink-faint">
                  {labels.dayMonth(isoDay(new Date(e.at)))} · {Math.round(e.kcal)} kcal · P {round(e.protein, false)} g · K {round(e.carbs, false)} g · Y {round(e.fat, false)} g
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  haptics.tap();
                  remove(e.id);
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`${t("delete_action")}: ${e.title}`}
                className="h-9 w-9 items-center justify-center"
              >
                <X size={16} color={c.inkFaint} />
              </Pressable>
            </View>
          ))}

          <View className="mt-6 flex-row" style={{ gap: 8 }}>
            <Info size={14} color={c.inkFaint} style={{ marginTop: 2 }} />
            <Text className="flex-1 font-body text-[12.5px] leading-[18px] text-ink-faint">{t("stats_note")}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
