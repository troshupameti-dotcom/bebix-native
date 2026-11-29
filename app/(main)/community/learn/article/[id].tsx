import { useMemo, type ReactNode } from "react";
import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { TONES, useTone } from "@/lib/theme/tone";
import { useLearnData } from "@/lib/learn/useLearnData";
import { useLearnProgress } from "@/lib/learn/useLearnProgress";
import { categoryItems, nextInList, paragraphs, phaseOf, sourcesOf } from "@/lib/learn/select";
import type { LearnContent } from "@/lib/learn/types";
import {
  Disclaimer, LearnLoadState, LearnTopBar, PrimaryButton, SmallCaps, StaleNote, VerdictSwitch, useLearnLang,
} from "@/components/learn/parts";

/**
 * "Mëso": një artikull, në tri pamje me të njëjtin komponent:
 * - "Mit apo fakt": çelësi MIT | FAKT, përgjigja, "Pse", "Pyet mjekun nëse", artikulli tjetër;
 * - "Normale apo jo?": si më sipër, pa çelësin;
 * - java / muaji: teksti në paragrafë, pa "Artikulli tjetër".
 * Çdo tekst vjen nga baza; seksionet bosh fshihen.
 */
export default function LearnArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const lang = useLearnLang();
  const amber = useTone(TONES.amber);
  const progress = useLearnProgress();
  const { data, status, stale, reload } = useLearnData();
  const phase = phaseOf(progress);

  const item = useMemo(() => data?.content.find((c) => c.id === id) ?? null, [data, id]);
  const next = useMemo(() => {
    if (!data || !item || (item.kind !== "normal_or_not" && item.kind !== "myth_fact")) return null;
    return nextInList(categoryItems(data.content, item.kind, phase, lang), item.id);
  }, [data, item, phase, lang]);

  let content: ReactNode;
  if (!data) {
    content = <LearnLoadState status={status} onRetry={reload} />;
  } else if (!item) {
    // P.sh. artikulli u hoq nga publikimi pasi u hap lista.
    content = <Text className="font-body text-[15px] text-ink-faint text-center mt-10">{t("learn_not_found")}</Text>;
  } else {
    const isQa = item.kind === "myth_fact" || item.kind === "normal_or_not";
    const tag =
      item.kind === "myth_fact"
        ? t("learn_cat_myth").toUpperCase()
        : item.kind === "normal_or_not"
          ? t("learn_cat_normal").toUpperCase()
          : item.kind === "week"
            ? `${t("learn_week_label")} ${item.week ?? ""}`.trim()
            : `${t("learn_month_label")} ${item.month ?? ""}`.trim();
    const paras = paragraphs(item.body);
    const longText = paras.length > 0 ? paras : item.summary ? [item.summary] : [];

    content = (
      <View>
        <SmallCaps label={tag} />
        <Text accessibilityRole="header" className="font-display text-[28px] leading-[35px] text-ink mt-3">
          {item.title}
        </Text>

        {isQa ? (
          <View>
            {item.kind === "myth_fact" && item.verdict ? (
              <View className="mt-6">
                <VerdictSwitch verdict={item.verdict} />
              </View>
            ) : null}
            {item.answer ? <Text className="font-bodySemibold text-[21px] leading-[30px] text-ink mt-7">{item.answer}</Text> : null}
            {item.why || item.askDoctor ? <View className="h-px bg-cream-line mt-7" /> : null}
            {item.why ? <Section label={t("learn_why")} text={item.why} /> : null}
            {item.askDoctor ? <Section label={t("learn_ask_doctor")} text={item.askDoctor} color={amber.tint} /> : null}
          </View>
        ) : (
          longText.map((p, i) => (
            <Text key={i} className="font-body text-[16px] leading-[26px] text-ink mt-5">
              {p}
            </Text>
          ))
        )}

        <SourceRow item={item} />
        {next ? (
          <PrimaryButton
            label={t("learn_next")}
            chevron
            className="mt-8 px-6"
            onPress={() => router.replace(`/community/learn/article/${next.id}`)}
          />
        ) : null}
        <Disclaimer />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <LearnTopBar />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 32 }}>
        {content}
        <StaleNote stale={stale} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ label, text, color }: { label: string; text: string; color?: string }) {
  return (
    <View className="mt-7">
      <SmallCaps label={label} color={color} />
      <Text className="font-body text-[16px] leading-[25px] text-ink mt-2">{text}</Text>
    </View>
  );
}

/** Burimi (çip) dhe "Verifikuar nga", vetëm kur janë në bazë. */
function SourceRow({ item }: { item: LearnContent }) {
  const { t } = useTranslation();
  const sources = sourcesOf([item]);
  if (sources.length === 0 && !item.verifiedBy) return null;
  return (
    <View className="flex-row flex-wrap items-center mt-8" style={{ gap: 8 }}>
      {sources.map((s) => (
        <View key={s} className="rounded-full bg-cream-soft px-3 py-1.5">
          <Text className="font-bodyMedium text-xs text-ink-soft">{s}</Text>
        </View>
      ))}
      {item.verifiedBy ? <Text className="font-body text-xs text-ink-soft">{t("learn_verified_by", { name: item.verifiedBy })}</Text> : null}
    </View>
  );
}
