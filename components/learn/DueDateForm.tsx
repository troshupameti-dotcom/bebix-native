import { useMemo, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { TONES, useTone } from "@/lib/theme/tone";
import { useAppState } from "@/lib/state/AppStateContext";
import { DUE_MAX_DAYS, DUE_MIN_DAYS, LEARN_MAX_WEEK, dueFromWeek, learnProgress, validateDue, ymdFromParts, type DueError } from "@/lib/learn/dates";
import { saveDueDate } from "@/lib/learn/saveDates";
import { DateWheel, fixWheelDate, type WheelDate } from "./DateWheel";
import { PrimaryButton, SmallCaps } from "./parts";

const DEFAULT_WEEK = 20;
const STEPPER_HEIGHT = 140;

const partsOf = (ymd: string): WheelDate => {
  const [year, month, day] = ymd.split("-").map(Number);
  return { year, month, day };
};

/**
 * "Kur pritet bebja?": rrota e datës (ose java, kur data s'dihet), java dhe tremujori që ndryshojnë gjatë zgjedhjes,
 * dhe "Vazhdo", që s'punon jashtë kufijve (14 ditë më parë deri 273 ditë përpara). Ruhet te fëmija në llogari.
 */
export function DueDateForm({
  childId,
  initialDue,
  today,
  onSaved,
  showNote = true,
}: {
  childId: string | null;
  initialDue: string | null;
  today: Date;
  onSaved?: () => void;
  /** "Mund ta ndryshosh më vonë te Më Shumë." (jo kur hapet nga Më Shumë). */
  showNote?: boolean;
}) {
  const { t } = useTranslation();
  const theme = useThemeColors();
  const red = useTone(TONES.orange);
  const { state } = useAppState();

  const [byWeek, setByWeek] = useState(false);
  const [wheel, setWheel] = useState<WheelDate>(() => partsOf(initialDue ?? dueFromWeek(DEFAULT_WEEK, today)));
  const [week, setWeek] = useState(DEFAULT_WEEK);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // Vitet që mund të japin një datë të lejuar (zakonisht ky vit dhe tjetri).
  const years = useMemo(() => {
    const from = new Date(today.getFullYear(), today.getMonth(), today.getDate() + DUE_MIN_DAYS).getFullYear();
    const to = new Date(today.getFullYear(), today.getMonth(), today.getDate() + DUE_MAX_DAYS).getFullYear();
    const list: number[] = [];
    for (let y = Math.min(from, wheel.year); y <= Math.max(to, wheel.year); y++) list.push(y);
    return list;
  }, [today, wheel.year]);

  const due = byWeek ? dueFromWeek(week, today) : ymdFromParts(wheel.year, wheel.month, wheel.day);
  const error: DueError | null = validateDue(due, today);
  const progress = due && !error ? learnProgress({ dueDate: due }, today) : null;

  const monthsOf = t("diary_months_of").split(",");
  const dueText = due ? (() => {
    const p = partsOf(due);
    return `${p.day} ${monthsOf[p.month - 1]} ${p.year}`;
  })() : "";

  const switchMode = () => {
    setFailed(false);
    if (byWeek) {
      // Rrota nis nga data që doli nga java.
      setWheel(fixWheelDate(partsOf(dueFromWeek(week, today))));
    } else if (progress?.mode === "pregnancy") {
      setWeek(progress.week);
    }
    setByWeek(!byWeek);
  };

  const save = async () => {
    if (!due || error || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await saveDueDate(childId, due, state.profile.babyName ?? null);
      onSaved?.();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <SmallCaps label={t("learn_tab").toUpperCase()} />
      <Text accessibilityRole="header" className="font-display text-[30px] leading-[36px] text-ink mt-2">
        {t("learn_onboarding_title")}
      </Text>
      <Text className="font-body text-[15px] leading-[22px] text-ink-soft mt-1.5 mb-5">{t("learn_due_sub")}</Text>

      {byWeek ? (
        <WeekStepper week={week} onChange={setWeek} />
      ) : (
        <DateWheel
          value={wheel}
          years={years}
          onChange={(v) => {
            setFailed(false);
            setWheel(v);
          }}
        />
      )}

      <View className="items-center mt-5" style={{ minHeight: 48 }} accessibilityLiveRegion="polite">
        {error ? (
          <Text className="font-body text-[14px] leading-5 text-center" style={{ color: red.tint }}>
            {error === "too_past" ? t("learn_due_err_past") : t("learn_due_err_far")}
          </Text>
        ) : progress?.mode === "pregnancy" ? (
          <>
            <Text className="font-body text-[18px] text-ink">
              {t("learn_due_live_prefix")}
              <Text className="font-bodySemibold" style={{ color: theme.olive }}>
                {progress.week}
              </Text>
            </Text>
            <Text className="font-body text-[13px] text-ink-soft mt-1">
              {progress.weeksLeft <= 0
                ? t(`learn_trimester_${progress.trimester}`)
                : progress.weeksLeft === 1
                  ? t("learn_due_live_left_one", { trimester: t(`learn_trimester_${progress.trimester}`) })
                  : t("learn_due_live_left", { trimester: t(`learn_trimester_${progress.trimester}`), n: progress.weeksLeft })}
            </Text>
            {byWeek ? <Text className="font-body text-[13px] text-ink-soft mt-1">{t("learn_due_result", { date: dueText })}</Text> : null}
          </>
        ) : null}
      </View>

      {failed ? (
        <Text accessibilityLiveRegion="polite" className="font-body text-[13.5px] text-center mt-3" style={{ color: red.tint }}>
          {t("learn_save_failed")}
        </Text>
      ) : null}

      <PrimaryButton label={t("learn_continue")} onPress={save} disabled={!!error || !due || busy} className="mt-5 px-10" />

      <Pressable onPress={switchMode} accessibilityRole="button" className="mt-2 items-center justify-center" style={{ minHeight: 44 }}>
        <Text className="font-bodySemibold text-[14px] text-olive">{byWeek ? t("learn_due_known") : t("learn_due_unknown")}</Text>
      </Pressable>

      {showNote ? <Text className="font-body text-xs leading-[18px] text-ink-faint text-center mt-2">{t("learn_due_note")}</Text> : null}
    </View>
  );
}

/** "S'e di datën": java 1–40 me − dhe +. */
function WeekStepper({ week, onChange }: { week: number; onChange: (w: number) => void }) {
  const { t } = useTranslation();
  const step = (d: number) => onChange(Math.min(LEARN_MAX_WEEK, Math.max(1, week + d)));
  return (
    <View className="flex-row items-center justify-between rounded-3xl bg-cream-soft px-4" style={{ height: STEPPER_HEIGHT }}>
      <StepButton off={week <= 1} label={t("learn_week_minus")} glyph="−" onPress={() => step(-1)} />
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={t("learn_week_value", { n: week })}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 1 : -1)}
        className="items-center"
      >
        <Text className="font-bodySemibold text-[13px] text-ink-soft" maxFontSizeMultiplier={1.3}>
          {t("learn_week_label")}
        </Text>
        <Text className="font-body text-[44px] text-ink" style={{ lineHeight: 52 }} maxFontSizeMultiplier={1.15}>
          {week}
        </Text>
      </View>
      <StepButton off={week >= LEARN_MAX_WEEK} label={t("learn_week_plus")} glyph="+" onPress={() => step(1)} />
    </View>
  );
}

function StepButton({ off, label, glyph, onPress }: { off: boolean; label: string; glyph: string; onPress: () => void }) {
  const theme = useThemeColors();
  return (
    <Pressable
      onPress={off ? undefined : onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off }}
      className="w-14 h-14 rounded-full bg-surface border border-cream-line items-center justify-center"
      style={{ opacity: off ? 0.4 : 1 }}
    >
      <Text className="font-display text-[24px]" style={{ color: theme.ink, lineHeight: 28 }} maxFontSizeMultiplier={1.2}>
        {glyph}
      </Text>
    </Pressable>
  );
}
