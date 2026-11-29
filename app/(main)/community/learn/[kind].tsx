import { useMemo } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { Icon } from "@/components/ui/Icon";
import { useLearnData } from "@/lib/learn/useLearnData";
import { useLearnProgress } from "@/lib/learn/useLearnProgress";
import { categoryItems, LEARN_CATEGORIES, phaseOf } from "@/lib/learn/select";
import { LearnLoadState, LearnTopBar, StaleNote, VerdictTag, useLearnLang } from "@/components/learn/parts";

/** "Mëso": lista e një kategorie ("Normale apo jo?" ose "Mit apo fakt"), vetëm artikujt e publikuar. */
export default function LearnCategoryScreen() {
  const { kind: raw } = useLocalSearchParams<{ kind: string }>();
  const kind = LEARN_CATEGORIES.find((k) => k === raw) ?? null;
  const router = useRouter();
  const { t } = useTranslation();
  const lang = useLearnLang();
  const theme = useThemeColors();
  const progress = useLearnProgress();
  const { data, status, stale, reload } = useLearnData();
  const phase = phaseOf(progress);
  const items = useMemo(() => (data && kind ? categoryItems(data.content, kind, phase, lang) : []), [data, kind, phase, lang]);

  const title = kind === "myth_fact" ? t("learn_cat_myth") : kind === "normal_or_not" ? t("learn_cat_normal") : t("learn_tab");

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <LearnTopBar />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        <Text accessibilityRole="header" className="font-display text-[28px] leading-[34px] text-ink mt-2 mb-5">
          {title}
        </Text>

        {!data ? (
          <LearnLoadState status={status} onRetry={reload} />
        ) : items.length === 0 ? (
          <Text className="font-body text-[15px] text-ink-faint text-center mt-6">{t("learn_empty")}</Text>
        ) : (
          <View style={{ gap: 10 }}>
            {items.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => router.push(`/community/learn/article/${c.id}`)}
                accessibilityRole="button"
                className="flex-row items-center rounded-2xl bg-surface border border-cream-line px-4 py-3.5 active:opacity-80"
                style={{ minHeight: 56 }}
              >
                <View className="flex-1 pr-3">
                  {c.verdict ? <VerdictTag verdict={c.verdict} /> : null}
                  <Text className={`font-bodySemibold text-[15.5px] leading-[22px] text-ink ${c.verdict ? "mt-1.5" : ""}`}>{c.title}</Text>
                </View>
                <Icon name="chevronRight" size={18} color={theme.inkFaint} />
              </Pressable>
            ))}
          </View>
        )}

        <StaleNote stale={stale} />
      </ScrollView>
    </SafeAreaView>
  );
}
