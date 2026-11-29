import { useMemo, type ReactNode } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator, useWindowDimensions } from "react-native";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { TONES, useTone } from "@/lib/theme/tone";
import { Icon } from "@/components/ui/Icon";
import { useActiveChild } from "@/lib/age/useActiveChild";
import { learnProgress, LEARN_MAX_MONTH, LEARN_MAX_WEEK } from "@/lib/learn/dates";
import { useToday } from "@/lib/learn/useToday";
import { useLearnData } from "@/lib/learn/useLearnData";
import { phaseOf, pickHero, readingMinutes, visibleCategories, type LearnCategory } from "@/lib/learn/select";
import type { LearnLang } from "@/lib/learn/types";
import { ProgressRing } from "./ProgressRing";

type Props = {
  onOpenArticle: (id: string) => void;
  onOpenCategory: (kind: LearnCategory) => void;
  onOpenRisk: () => void;
  /** Rrota e datës (faza 6); pa të, butoni s'shfaqet. */
  onSetDate?: () => void;
};

/**
 * Kreu i "Mëso" te Komuniteti: rrethi i javës (ose i muajit pas lindjes), karta e kësaj jave, dy pllaka dhe
 * "Shenjat e rrezikut", që rri poshtë, gjithmonë e dukshme pa lëvizur faqen.
 * Përmbajtja vjen vetëm nga Supabase (e publikuar); këtu s'ka asnjë tekst mjekësor.
 */
export function LearnHome({ onOpenArticle, onOpenCategory, onOpenRisk, onSetDate }: Props) {
  const { t, lang: appLang } = useTranslation();
  const lang: LearnLang = appLang === "en" ? "en" : "sq";
  const theme = useThemeColors();
  const { height } = useWindowDimensions();
  const today = useToday();
  const { child } = useActiveChild();
  const progress = useMemo(() => learnProgress(child, today), [child, today]);
  const { data, status, stale, reload } = useLearnData();

  const phase = phaseOf(progress);
  const hero = useMemo(() => (data ? pickHero(data.content, progress, lang) : null), [data, progress, lang]);
  const categories = useMemo(() => (data ? visibleCategories(data.content, phase, lang) : []), [data, phase, lang]);
  // Rrethi zvogëlohet në telefonat e ulët (360×640), që "Shenjat e rrezikut" të mbetet në ekran.
  const ringSize = Math.round(Math.min(220, Math.max(150, height * 0.27)));

  const catLabel = (k: LearnCategory) => (k === "normal_or_not" ? t("learn_cat_normal") : t("learn_cat_myth"));

  let body: ReactNode;
  if (progress.mode === "onboarding") {
    body = (
      <View className="flex-1 items-center justify-center py-10">
        <Text className="font-display text-[26px] leading-8 text-ink text-center">{t("learn_onboarding_title")}</Text>
        {onSetDate ? <PrimaryButton label={t("learn_set_date")} onPress={onSetDate} /> : null}
      </View>
    );
  } else {
    const isWeek = progress.mode === "pregnancy";
    const value = isWeek ? progress.week : progress.month;
    const max = isWeek ? LEARN_MAX_WEEK : LEARN_MAX_MONTH;
    const left = isWeek ? progress.weeksLeft : progress.monthsLeft;
    const leftText =
      left <= 0
        ? null
        : isWeek
          ? left === 1
            ? t("learn_weeks_left_one")
            : t("learn_weeks_left", { n: left })
          : left === 1
            ? t("learn_months_left_one")
            : t("learn_months_left", { n: left });

    body = (
      <View>
        <View className="items-center">
          <ProgressRing
            size={ringSize}
            fraction={progress.fraction}
            value={value}
            max={max}
            label={isWeek ? t("learn_week_label") : t("learn_month_label")}
            ofText={t("learn_of", { n: max })}
            a11yLabel={isWeek ? t("learn_ring_week_a11y", { n: value }) : t("learn_ring_month_a11y", { n: value })}
          />
          {leftText ? <Text className="font-bodyMedium text-sm text-ink-soft mt-2">{leftText}</Text> : null}
        </View>

        {!data && status === "loading" ? (
          <ActivityIndicator className="mt-8" color={theme.olive} />
        ) : !data && status === "error" ? (
          <View className="items-center mt-8">
            <Text className="font-body text-[15px] text-ink-soft text-center">{t("learn_load_failed")}</Text>
            <Pressable
              onPress={reload}
              accessibilityRole="button"
              className="mt-3 px-6 rounded-full border border-cream-line bg-surface items-center justify-center"
              style={{ minHeight: 44 }}
            >
              <Text className="font-bodySemibold text-sm text-ink">{t("learn_retry")}</Text>
            </Pressable>
          </View>
        ) : (
          <View>
            {hero ? (
              <View className="items-center mt-6">
                <Text className="font-display text-[22px] leading-7 text-ink text-center">{hero.title}</Text>
                {hero.summary ? (
                  <Text numberOfLines={2} className="font-body text-[15px] leading-[22px] text-ink-soft text-center mt-2">
                    {hero.summary}
                  </Text>
                ) : null}
                <PrimaryButton label={t("learn_read", { n: readingMinutes(hero) })} onPress={() => onOpenArticle(hero.id)} />
              </View>
            ) : categories.length === 0 ? (
              <Text className="font-body text-[15px] text-ink-faint text-center mt-8">{t("learn_empty")}</Text>
            ) : null}

            {categories.length > 0 ? (
              <View className="flex-row mt-5" style={{ gap: 12 }}>
                {categories.map((k) => (
                  <Pressable
                    key={k}
                    onPress={() => onOpenCategory(k)}
                    accessibilityRole="button"
                    className="flex-1 rounded-full bg-surface border border-cream-line items-center justify-center px-3"
                    style={{ minHeight: 46 }}
                  >
                    <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} className="font-bodyMedium text-[14px] text-ink">
                      {catLabel(k)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            {stale ? <Text className="font-body text-xs text-ink-faint text-center mt-4">{t("learn_offline_copy")}</Text> : null}
          </View>
        )}
      </View>
    );
  }

  return (
    <View className="flex-1">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        {body}
      </ScrollView>
      {/* Shenjat e rrezikut: jashtë faqes që lëviz, që të duken gjithmonë, në të dyja mënyrat. */}
      <View className="px-5 pt-2 pb-3 items-center">
        <RiskPill label={t("learn_risk")} onPress={onOpenRisk} />
      </View>
    </View>
  );
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="mt-5 px-10 rounded-full bg-olive items-center justify-center"
      style={{ minHeight: 48 }}
    >
      <Text className="font-bodySemibold text-[15px] text-on-accent">{label}</Text>
    </Pressable>
  );
}

function RiskPill({ label, onPress }: { label: string; onPress: () => void }) {
  const red = useTone(TONES.orange);
  const theme = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="w-full flex-row items-center rounded-full px-4 bg-surface"
      style={{ minHeight: 48, maxWidth: 360, borderWidth: 1.5, borderColor: red.tint }}
    >
      <View className="w-5 h-5 rounded-full items-center justify-center mr-3" style={{ backgroundColor: red.tint }}>
        <Text className="font-display text-[12px]" style={{ color: theme.onAccent, lineHeight: 14 }} maxFontSizeMultiplier={1}>
          !
        </Text>
      </View>
      <Text numberOfLines={1} className="flex-1 font-bodySemibold text-[15px]" style={{ color: red.tint }}>
        {label}
      </Text>
      <Icon name="chevronRight" size={18} color={red.tint} />
    </Pressable>
  );
}
