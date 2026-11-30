import { useEffect, useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { TONES, useTone, type ThemedTone } from "@/lib/theme/tone";
import { useCurrentUserId } from "@/lib/hooks/useCurrentUserId";
import { useLearnData } from "@/lib/learn/useLearnData";
import { useLearnProgress } from "@/lib/learn/useLearnProgress";
import { phaseOf, riskGroups, sourcesOf } from "@/lib/learn/select";
import { loadLearnLocal, saveLearnLocal } from "@/lib/learn/storage";
import { EMERGENCY_NUMBER } from "@/lib/learn/config";
import type { RiskSign } from "@/lib/learn/types";
import { LearnLoadState, LearnTopBar, StaleNote, useLearnLang } from "@/components/learn/parts";
import { DoctorPhoneSheet } from "@/components/learn/DoctorPhoneSheet";

const dial = (num: string) => void Linking.openURL(`tel:${num}`).catch(() => {});

/**
 * "Shenjat e rrezikut": dy nivele nga baza (urgjencë / mjeku sot) dhe "Thirr mjekun tënd", që rri poshtë,
 * gjithmonë e dukshme. Numri i mjekut ruhet vetëm në telefon; numri i urgjencës vjen vetëm nga config.ts.
 */
export default function LearnRiskScreen() {
  const { t } = useTranslation();
  const lang = useLearnLang();
  const red = useTone(TONES.orange);
  const amber = useTone(TONES.amber);
  const progress = useLearnProgress();
  const owner = useCurrentUserId();
  const { data, status, stale, reload } = useLearnData();
  const phase = phaseOf(progress);

  const groups = useMemo(() => (data ? riskGroups(data.risks, phase, lang) : null), [data, phase, lang]);
  const sources = useMemo(() => (groups ? sourcesOf([...groups.emergency, ...groups.doctorToday]) : []), [groups]);
  const hasRows = !!groups && groups.emergency.length + groups.doctorToday.length > 0;

  // Numri i mjekut për llogarinë e sotme (kur ndryshon llogaria, i vjetri s'shfaqet as për një çast).
  const [local, setLocal] = useState<{ owner: string | null; phone: string | null; loaded: boolean }>({ owner, phone: null, loaded: false });
  useEffect(() => {
    let alive = true;
    loadLearnLocal(owner).then((l) => {
      if (alive) setLocal({ owner, phone: l.doctorPhone, loaded: true });
    });
    return () => {
      alive = false;
    };
  }, [owner]);
  const phone = local.owner === owner ? local.phone : null;
  const phoneReady = local.owner === owner && local.loaded;

  const [sheet, setSheet] = useState<null | "first" | "edit">(null);

  const callDoctor = () => {
    if (!phoneReady) return;
    if (phone) dial(phone);
    else setSheet("first");
  };

  const onSubmit = (next: string | null) => {
    const mode = sheet;
    setSheet(null);
    setLocal({ owner, phone: next, loaded: true });
    void saveLearnLocal(owner, { doctorPhone: next });
    if (mode === "first" && next) dial(next);
  };

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <LearnTopBar />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}>
        <Text accessibilityRole="header" className="font-display text-[28px] leading-[34px] text-ink mt-2">
          {t("learn_risk")}
        </Text>
        <Text className="font-body text-[15px] leading-[22px] text-ink-soft mt-1.5">{t("learn_risk_sub")}</Text>

        {!groups ? (
          <LearnLoadState status={status} onRetry={reload} />
        ) : !hasRows ? (
          <Text className="font-body text-[15px] text-ink-faint text-center mt-8">{t("learn_risk_empty")}</Text>
        ) : (
          <View>
            {groups.emergency.length > 0 ? (
              <RiskCard
                tone={red}
                title={t("learn_risk_emergency")}
                rows={groups.emergency}
                action={EMERGENCY_NUMBER ? { label: t("learn_call_emergency"), number: EMERGENCY_NUMBER } : null}
              />
            ) : null}
            {groups.doctorToday.length > 0 ? <RiskCard tone={amber} title={t("learn_risk_doctor_today")} rows={groups.doctorToday} /> : null}

            <Text className="font-body text-xs leading-[18px] text-ink-faint text-center mt-6">{t("learn_risk_valid")}</Text>
            {sources.length > 0 ? (
              <Text className="font-body text-xs leading-[18px] text-ink-faint text-center">{t("learn_sources", { list: sources.join(", ") })}</Text>
            ) : null}
          </View>
        )}

        <StaleNote stale={stale} />
      </ScrollView>

      {/* "Thirr mjekun tënd" rri jashtë faqes që lëviz: gjithmonë në ekran, edhe me listë të gjatë. */}
      <View className="px-5 pt-2 pb-3 border-t border-cream-line bg-cream">
        <Pressable
          onPress={callDoctor}
          accessibilityRole="button"
          accessibilityLabel={phone ? `${t("learn_call_doctor")}, ${phone}` : t("learn_call_doctor")}
          className="rounded-full bg-ink items-center justify-center active:opacity-80"
          style={{ minHeight: 52 }}
        >
          <Text className="font-bodySemibold text-[16px] text-cream">{t("learn_call_doctor")}</Text>
        </Pressable>
        {phone ? (
          <View className="flex-row flex-wrap items-center justify-center mt-1">
            <Text className="font-body text-[13px] text-ink-soft">{t("learn_doctor_saved", { phone })}</Text>
            <Pressable
              onPress={() => setSheet("edit")}
              accessibilityRole="button"
              accessibilityLabel={t("learn_doctor_edit_a11y")}
              className="ml-1 px-2 justify-center"
              style={{ minHeight: 44 }}
            >
              <Text className="font-bodySemibold text-[13px] text-olive">{t("learn_doctor_edit")}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {sheet ? (
        <DoctorPhoneSheet key={sheet} visible mode={sheet} initial={phone} onClose={() => setSheet(null)} onSubmit={onSubmit} />
      ) : null}
    </SafeAreaView>
  );
}

function RiskCard({
  tone,
  title,
  rows,
  action,
}: {
  tone: ThemedTone;
  title: string;
  rows: RiskSign[];
  action?: { label: string; number: string } | null;
}) {
  return (
    <View className="rounded-3xl px-5 pt-4 pb-2 mt-5" style={{ backgroundColor: tone.tintBg }}>
      <View className="flex-row items-center">
        <View className="w-2.5 h-2.5 rounded-full mr-2.5" style={{ backgroundColor: tone.tint }} />
        <Text accessibilityRole="header" className="flex-1 font-bodySemibold text-[16px] leading-[22px]" style={{ color: tone.tint }}>
          {title}
        </Text>
      </View>
      <View className="mt-3">
        {rows.map((r) => (
          <View key={r.id} className="py-3" style={{ borderTopWidth: 1, borderTopColor: `${tone.tint}33` }}>
            <Text className="font-body text-[15px] leading-[22px]" style={{ color: tone.ink }}>
              {r.text}
            </Text>
          </View>
        ))}
      </View>
      {action ? (
        <Pressable
          onPress={() => dial(action.number)}
          accessibilityRole="button"
          accessibilityLabel={`${action.label}, ${action.number}`}
          className="self-start rounded-full px-4 mb-3 mt-1 items-center justify-center"
          style={{ minHeight: 44, borderWidth: 1.5, borderColor: tone.tint }}
        >
          <Text className="font-bodySemibold text-[14px]" style={{ color: tone.tint }}>
            {action.label} · {action.number}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
