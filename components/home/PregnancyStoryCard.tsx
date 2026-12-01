import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { ChevronRight, Heart } from "lucide-react-native";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useTones } from "@/lib/theme/tone";
import { shadows } from "@/lib/shadows";
import { haptics } from "@/lib/haptics";
import type { PregnancyStory } from "@/lib/baby/pregnancyStory";

/** Teksti "Lindi në javën 39 · 3 ditë para datës së pritur" (pjesët që dihen). */
export function useStoryHeadline(story: PregnancyStory): string | null {
  const { t } = useTranslation();
  if (story.weeksAtBirth == null) return null;
  const week = t("story_born_week", { n: story.weeksAtBirth });
  const d = story.daysEarly ?? 0;
  const when =
    d === 0
      ? t("story_on_due")
      : d > 0
        ? d === 1
          ? t("story_days_early_one")
          : t("story_days_early", { n: d })
        : -d === 1
          ? t("story_days_late_one")
          : t("story_days_late", { n: -d });
  return `${week} · ${when}`;
}

/** Numrat e shkurtër: "8 foto të barkut", "5 herë lëvizjet", "23 kontraksione" (vetëm ato që s'janë zero). */
export function useStoryStats(story: PregnancyStory): string[] {
  const { t } = useTranslation();
  return [
    story.bumpCount ? (story.bumpCount === 1 ? t("story_bumps_one") : t("story_bumps", { n: story.bumpCount })) : null,
    story.kickSessions ? (story.kickSessions === 1 ? t("story_kicks_one") : t("story_kicks", { n: story.kickSessions })) : null,
    story.contractionCount ? (story.contractionCount === 1 ? t("story_contr_one") : t("story_contr", { n: story.contractionCount })) : null,
  ].filter((s): s is string => !!s);
}

/**
 * Në fund të kreut të bebit, pas lindjes: "Shtatzënia jote", me javën kur lindi dhe çfarë u shënua gjatë shtatzënisë.
 * Prekja hap historikun e plotë. S'del kur s'ka asgjë për të treguar.
 */
export function PregnancyStoryCard({ story }: { story: PregnancyStory }) {
  const { t } = useTranslation();
  const tones = useTones();
  const headline = useStoryHeadline(story);
  const stats = useStoryStats(story);
  if (!story.hasStory) return null;
  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        router.push("/(main)/baby/pregnancy-story");
      }}
      accessibilityRole="button"
      className="mt-7 rounded-3xl p-5 active:opacity-90"
      style={[shadows.soft, { backgroundColor: tones.pink.tintBg }]}
    >
      <View className="flex-row items-center">
        <View className="h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: tones.pink.chip }}>
          <Heart size={20} color={tones.pink.tint} strokeWidth={2.2} />
        </View>
        <Text accessibilityRole="header" className="ml-3 flex-1 font-display text-[18px]" style={{ color: tones.ink }}>
          {t("story_title")}
        </Text>
        <ChevronRight size={20} color={tones.pink.tint} />
      </View>
      {headline ? (
        <Text className="mt-3 font-bodySemibold text-[15px]" style={{ color: tones.pink.tint }}>
          {headline}
        </Text>
      ) : null}
      {stats.length ? (
        <View className="mt-3 flex-row flex-wrap" style={{ gap: 8 }}>
          {stats.map((s) => (
            <View key={s} className="rounded-full px-3 py-1.5" style={{ backgroundColor: tones.pink.chip }}>
              <Text className="font-bodyMedium text-[12.5px]" style={{ color: tones.ink }}>
                {s}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}
