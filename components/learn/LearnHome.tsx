import { useEffect, useMemo, useState, type ReactNode } from "react";
import { View, Text, ScrollView, Pressable, useWindowDimensions } from "react-native";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { TONES, useTone } from "@/lib/theme/tone";
import { Icon } from "@/components/ui/Icon";
import { LEARN_MAX_MONTH, LEARN_MAX_WEEK, shouldShowBirthPrompt } from "@/lib/learn/dates";
import { useCanEditLearnDates, useLearnDates } from "@/lib/learn/useLearnProgress";
import { useLearnData } from "@/lib/learn/useLearnData";
import { loadLearnLocal, saveLearnLocal } from "@/lib/learn/storage";
import { phaseOf, pickHero, readingMinutes, visibleCategories, type LearnCategory } from "@/lib/learn/select";
import { ProgressRing } from "./ProgressRing";
import { DueDateForm } from "./DueDateForm";
import { BirthPromptSheet } from "./BirthPromptSheet";
import { LearnLoadState, PrimaryButton, StaleNote, useLearnLang } from "./parts";

type Props = {
  onOpenArticle: (id: string) => void;
  onOpenCategory: (kind: LearnCategory) => void;
  onOpenRisk: () => void;
  /** Mysafiri s'ka ku ta ruajë datën: e çon te hyrja. */
  onSignIn?: () => void;
};

/** "A lindi bebja?" del më së shumti një herë për çdo hapje të app-it. */
let birthPromptShown = false;
export function __resetBirthPromptForTests() {
  birthPromptShown = false;
}

/**
 * Kreu i "Mëso" te Komuniteti: rrethi i javës (ose i muajit pas lindjes), karta e kësaj jave, dy pllaka dhe
 * "Shenjat e rrezikut", që rri poshtë, gjithmonë e dukshme pa lëvizur faqen. Pa data: "Kur pritet bebja?" me rrotën.
 * Përmbajtja vjen vetëm nga Supabase (e publikuar); këtu s'ka asnjë tekst mjekësor.
 */
export function LearnHome({ onOpenArticle, onOpenCategory, onOpenRisk, onSignIn }: Props) {
  const { t } = useTranslation();
  const lang = useLearnLang();
  const { height } = useWindowDimensions();
  const { child, childId, today, progress } = useLearnDates();
  const { userId, canEdit } = useCanEditLearnDates();
  const { data, status, stale, reload } = useLearnData();

  // "A lindi bebja?": data e pritur ka kaluar, pa datëlindje, dhe "Jo ende" s'u shtyp në 3 ditët e fundit.
  const [birthPrompt, setBirthPrompt] = useState(false);
  const duePassed = progress.mode === "pregnancy" && progress.duePassed;
  useEffect(() => {
    if (birthPromptShown || !canEdit || !duePassed) return;
    let alive = true;
    void loadLearnLocal(userId).then((local) => {
      if (!alive || birthPromptShown || !shouldShowBirthPrompt(child, local.birthPromptDismissedAt, today)) return;
      birthPromptShown = true;
      setBirthPrompt(true);
    });
    return () => {
      alive = false;
    };
  }, [canEdit, duePassed, userId, child, today]);

  const phase = phaseOf(progress);
  const hero = useMemo(() => (data ? pickHero(data.content, progress, lang) : null), [data, progress, lang]);
  const categories = useMemo(() => (data ? visibleCategories(data.content, phase, lang) : []), [data, phase, lang]);
  // Rrethi zvogëlohet në telefonat e ulët (360×640), që karta e javës dhe "Lexo" të dalin pa lëvizur faqen.
  const ringSize = Math.round(Math.min(220, Math.max(150, height * 0.23)));

  const catLabel = (k: LearnCategory) => (k === "normal_or_not" ? t("learn_cat_normal") : t("learn_cat_myth"));

  let body: ReactNode;
  if (progress.mode === "onboarding") {
    body = canEdit ? (
      <DueDateForm childId={childId} initialDue={null} today={today} />
    ) : (
      // Mysafiri (pa llogari) ose gjyshërit (vetëm shikim): data s'ruhet dot nga ky telefon.
      <View className="flex-1 items-center justify-center py-10">
        <Text className="font-display text-[26px] leading-8 text-ink text-center">{t("learn_onboarding_title")}</Text>
        {!userId ? (
          <>
            <Text className="font-body text-[15px] leading-[22px] text-ink-soft text-center mt-2">{t("learn_guest_dates")}</Text>
            {onSignIn ? <PrimaryButton label={t("learn_sign_in")} onPress={onSignIn} /> : null}
          </>
        ) : null}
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

        {!data ? (
          <LearnLoadState status={status} onRetry={reload} />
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
                    className="flex-1 rounded-full bg-surface border border-cream-line items-center justify-center px-3 py-2"
                    style={{ minHeight: 46 }}
                  >
                    {/* Me shkronja të mëdha të telefonit kalon në dy rreshta, pa u prerë. */}
                    <Text maxFontSizeMultiplier={1.5} className="font-bodyMedium text-[14px] text-ink text-center">
                      {catLabel(k)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <StaleNote stale={stale} />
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
      {birthPrompt ? (
        <BirthPromptSheet
          today={today}
          onClose={() => setBirthPrompt(false)}
          onNotYet={() => {
            setBirthPrompt(false);
            void saveLearnLocal(userId, { birthPromptDismissedAt: new Date().toISOString() });
          }}
        />
      ) : null}
    </View>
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
      className="w-full flex-row items-center rounded-full px-4 py-2 bg-surface"
      style={{ minHeight: 48, maxWidth: 360, borderWidth: 1.5, borderColor: red.tint }}
    >
      <View className="w-5 h-5 rounded-full items-center justify-center mr-3" style={{ backgroundColor: red.tint }}>
        <Text className="font-display text-[12px]" style={{ color: theme.onAccent, lineHeight: 14 }} maxFontSizeMultiplier={1}>
          !
        </Text>
      </View>
      <Text maxFontSizeMultiplier={1.6} className="flex-1 font-bodySemibold text-[15px]" style={{ color: red.tint }}>
        {label}
      </Text>
      <Icon name="chevronRight" size={18} color={red.tint} />
    </Pressable>
  );
}
