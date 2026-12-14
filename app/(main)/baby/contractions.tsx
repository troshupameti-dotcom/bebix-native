import { useEffect, useState, type ReactNode } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Pressable } from "@/components/ui/Pressable";
import { SafeAreaView } from "react-native-safe-area-context";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { Play, Square } from "lucide-react-native";
import { BackButton } from "@/components/ui/BackButton";
import { TONES, useTones } from "@/lib/theme/tone";
import { shadows } from "@/lib/shadows";
import { haptics } from "@/lib/haptics";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { clockTime } from "@/lib/dateUtils";
import {
  activeContraction, durationSec, formatSec, intervalSec, loadContractions, saveContractions, startContraction,
  stopContraction, stopwatch, summarizeContractions, type Contraction,
} from "@/lib/parent/pregnancyTools";

/**
 * Kronometri i kontraksioneve: një buton për fillimin dhe përfundimin. Ora e fundit përmblidhet (sa, sa zgjasin,
 * sa shpesh) dhe rregulli 5-1-1 thuhet me fjalë. Ekrani s'fiket ndërsa është i hapur.
 */
const KEEP_AWAKE_TAG = "contractions";

export default function ContractionsScreen() {
  const tones = useTones();
  const { t } = useTranslation();
  const [list, setList] = useState<Contraction[] | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let alive = true;
    void loadContractions().then((l) => alive && setList(l));
    // Si te leximi i përrallave: pa `useKeepAwake`, që në disa Android hedh gabim kur aktiviteti s'është gati.
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => {
      alive = false;
      void Promise.resolve()
        .then(() => deactivateKeepAwake(KEEP_AWAKE_TAG))
        .catch(() => {});
    };
  }, []);

  const active = list ? activeContraction(list) : null;
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), active ? 1000 : 30_000);
    return () => clearInterval(id);
  }, [active]);

  function update(next: Contraction[]) {
    setList(next);
    void saveContractions(next);
  }

  function toggle() {
    if (!list) return;
    const at = new Date();
    setNow(at);
    if (active) {
      haptics.success();
      update(stopContraction(list, at));
    } else {
      haptics.tap();
      update(startContraction(list, at));
    }
  }

  function clear() {
    Alert.alert(t("contr_clear"), t("contr_clear_confirm"), [
      { text: t("cancel_action"), style: "cancel" },
      { text: t("delete_action"), style: "destructive", onPress: () => update([]) },
    ]);
  }

  const summary = list ? summarizeContractions(list, now) : null;
  const statusText =
    summary?.status === "511"
      ? t("contr_status_511")
      : summary?.status === "regular"
        ? t("contr_status_regular")
        : summary?.status === "early"
          ? t("contr_status_early")
          : null;
  const statusTone = summary?.status === "511" ? tones.orange : summary?.status === "regular" ? tones.amber : tones.blue;

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="flex-row items-center gap-3 px-4 pb-3 pt-2">
        <BackButton fallback="/(main)/baby" />
        <Text accessibilityRole="header" className="font-display text-xl text-ink">
          {t("preg_contr_title")}
        </Text>
      </View>

      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="font-body text-[14px] leading-5 text-ink-soft">{t("contr_intro")}</Text>

        {/* Kronometri: ora e madhe (00:00 kur s'po mat) dhe një buton i rrumbullakët Fillo / Ndalo. */}
        <View style={shadows.soft} className="mt-5 items-center rounded-[28px] bg-surface px-4 pb-6 pt-5">
          <Text className="font-bodyMedium text-[13px] text-ink-soft">
            {active ? t("contr_hint_running") : t("contr_hint_idle")}
          </Text>
          <Text
            accessibilityLiveRegion="polite"
            accessibilityLabel={active ? t("contr_running", { t: formatSec(durationSec(active, now)) }) : undefined}
            maxFontSizeMultiplier={1.2}
            className="mt-1 font-display text-ink"
            style={{ fontSize: 64, lineHeight: 74, fontVariant: ["tabular-nums"] }}
          >
            {stopwatch(active ? durationSec(active, now) : 0)}
          </Text>
          {/* Dy butona si te një kronometër: Fillo (jeshil) dhe Ndalo (i kuq); ai që s'vlen tani zbehet. */}
          <View className="mt-4 flex-row" style={{ gap: 14 }}>
            <StopwatchButton
              label={t("contr_btn_start")}
              a11y={t("contr_start")}
              color={TONES.green.tint}
              icon={<Play size={22} color="#FFFFFF" fill="#FFFFFF" />}
              disabled={!list || !!active}
              onPress={toggle}
            />
            <StopwatchButton
              label={t("contr_btn_stop")}
              a11y={t("contr_stop")}
              color={TONES.orange.tint}
              icon={<Square size={20} color="#FFFFFF" fill="#FFFFFF" />}
              disabled={!list || !active}
              onPress={toggle}
            />
          </View>
        </View>

        {summary && summary.count > 0 ? (
          <View style={shadows.soft} className="mt-5 rounded-2xl bg-surface p-4">
            <Text className="font-bodySemibold text-[13px] text-ink-soft">{t("contr_last_hour")}</Text>
            <View className="mt-2 flex-row">
              <Stat label={t("contr_count")} value={String(summary.count)} />
              <Stat label={t("contr_avg_len")} value={summary.avgDurationSec != null ? formatSec(summary.avgDurationSec) : "–"} />
              <Stat label={t("contr_avg_gap")} value={summary.avgIntervalSec != null ? formatSec(summary.avgIntervalSec) : "–"} />
            </View>
            {statusText ? (
              <View className="mt-3 rounded-xl p-3" style={{ backgroundColor: statusTone.tintBg }}>
                <Text className="font-bodyMedium text-[14px] leading-5" style={{ color: statusTone.tint }}>
                  {statusText}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <Text className="mt-5 font-body text-[13px] leading-5 text-ink-soft">{t("contr_urgent")}</Text>

        <View className="mt-6 flex-row items-center justify-between">
          <Text className="font-bodySemibold text-[15px] text-ink">{t("preg_contr_title")}</Text>
          {list && list.length > 0 ? (
            <Pressable onPress={clear} hitSlop={10} accessibilityRole="button">
              <Text className="font-bodyMedium text-[13.5px] text-ink-soft">{t("contr_clear")}</Text>
            </Pressable>
          ) : null}
        </View>
        {list && list.length === 0 ? <Text className="mt-2 font-body text-[13.5px] text-ink-soft">{t("contr_empty")}</Text> : null}
        {list?.slice(0, 30).map((c, i) => {
          const gap = intervalSec(list, i);
          return (
            <View key={c.startAt} style={shadows.soft} className="mt-2 flex-row items-center rounded-2xl bg-surface px-4 py-3">
              <Text className="w-14 font-bodySemibold text-[14px] text-ink">{clockTime(new Date(c.startAt))}</Text>
              <View className="flex-1">
                <Text className="font-body text-[13.5px] text-ink">
                  {c.endAt ? t("contr_len", { t: formatSec(durationSec(c)) }) : t("contr_running", { t: formatSec(durationSec(c, now)) })}
                </Text>
                {gap != null ? <Text className="font-body text-[12.5px] text-ink-soft">{t("contr_gap", { t: formatSec(gap) })}</Text> : null}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

/** Butoni i rrumbullakët i kronometrit; kur s'vlen (p.sh. "Ndalo" pa kontraksion), zbehet dhe s'shtypet. */
function StopwatchButton({
  label,
  a11y,
  color,
  icon,
  disabled,
  onPress,
}: {
  label: string;
  a11y: string;
  color: string;
  icon: ReactNode;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        shadows.soft,
        {
          // Ngjyra e plotë e tonit në të dyja temat, që teksti i bardhë të lexohet.
          backgroundColor: color,
          width: 108,
          height: 108,
          borderRadius: 54,
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.35 : 1,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
      ]}
    >
      {icon}
      <Text maxFontSizeMultiplier={1.3} className="mt-1.5 font-bodySemibold text-[17px]" style={{ color: "#FFFFFF" }}>
        {label}
      </Text>
    </Pressable>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1">
      <Text className="font-display text-[22px] text-ink">{value}</Text>
      <Text className="font-body text-[12px] text-ink-soft">{label}</Text>
    </View>
  );
}
