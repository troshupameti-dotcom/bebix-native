import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { trackRecordLogged } from "@/lib/analytics/babyEvents";
import { dismissMissedSleep, snoozeWake, useSleepCheck } from "@/lib/baby/sleepCheck";
import { isNapAt } from "@/lib/baby/sleepKind";
import { clockTime } from "@/lib/dateUtils";
import { haptics } from "@/lib/haptics";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { shadows } from "@/lib/shadows";
import { useAppState } from "@/lib/state/AppStateContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { useToast } from "@/lib/toast/ToastContext";

const STEP_MS = 10 * 60_000;

/** "Gjumi i radhës zakonisht rreth orës 13:00": një rresht te karta "Tani", vetëm kur dihet orari i bebit. */
export function NextSleepLine() {
  const { t } = useTranslation();
  const { next } = useSleepCheck();
  if (!next) return null;
  return <Text className="mb-3 font-body text-xs text-ink-soft">{t("sleep_next_usual", { time: clockTime(next) })}</Text>;
}

function StepButton({ sign, label, disabled, onPress }: { sign: string; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      className={`h-11 w-11 items-center justify-center rounded-full bg-cream-soft ${disabled ? "opacity-40" : ""}`}
    >
      <Text className="font-bodySemibold text-xl text-ink">{sign}</Text>
    </Pressable>
  );
}

function QuietButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-1 items-center justify-center rounded-full bg-cream-soft px-2 active:opacity-80"
      style={{ minHeight: 44 }}
    >
      <Text className="text-center font-bodyMedium text-[13px] text-ink">{label}</Text>
    </Pressable>
  );
}

/**
 * "Fjeti në 13:00?" kur prindi harroi butonin, dhe "U zgjua në 14:30?" kur gjumi mbeti i hapur. Ora rregullohet me
 * −/+ 10 minuta para se të ruhet; asgjë s'shënohet pa prekjen e prindit.
 */
export function SleepCheckCard() {
  const { t } = useTranslation();
  const theme = useThemeColors();
  const { state, baby } = useAppState();
  const { showToast } = useToast();
  const { missed, late, child, now } = useSleepCheck();
  const [shift, setShift] = useState<{ key: string; ms: number }>({ key: "", ms: 0 });

  const usual = late?.usual ?? missed?.usual;
  if (!usual) return null;
  const key = late ? `wake:${late.entry.id}` : `missed:${usual.getTime()}`;
  const name = state.profile.babyName?.trim() || t("sleep_check_baby");

  // Kufijtë: jo në të ardhmen, jo para nisjes së gjumit (zgjimi) ose para zgjimit të fundit (gjumi i harruar).
  const ends = state.baby.sleepLog.flatMap((s) => (s.endAt && !s.deletedAt && !s.archivedAt ? [new Date(s.endAt).getTime()] : []));
  const min = late ? new Date(late.entry.startAt).getTime() + 60_000 : Math.max(0, ...ends);
  const max = now.getTime();
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const ms = clamp(usual.getTime() + (shift.key === key ? shift.ms : 0));
  const chosen = new Date(ms);
  const time = clockTime(chosen);

  function move(by: number) {
    haptics.select();
    setShift({ key, ms: clamp(ms + by) - usual!.getTime() });
  }
  function startAt(at: Date) {
    haptics.success();
    const id = `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    baby.startSleep(isNapAt(at), { id, at: at.toISOString() });
    trackRecordLogged({ kind: "sleep", source: "quick_button", at });
    showToast(t("sleep_saved_start"), () => baby.deleteSleepEntry(id));
  }
  function yes() {
    if (!late) return startAt(chosen);
    const id = late.entry.id;
    haptics.success();
    baby.endSleep(id, chosen.toISOString());
    showToast(t("sleep_saved_end"), () => baby.updateSleepEntry(id, { endAt: null }));
  }
  function no() {
    haptics.tap();
    if (late) snoozeWake(late.entry.id);
    else dismissMissedSleep(child, usual!);
  }

  return (
    <View style={shadows.soft} className="mt-3 rounded-xl3 bg-surface p-4" accessibilityLiveRegion="polite">
      <View className="flex-row items-center">
        <Icon name="moon" size={18} color={theme.olive} />
        <Text accessibilityRole="header" className="ml-2 flex-1 font-bodySemibold text-base text-ink">
          {t(late ? "sleep_check_wake_title" : "sleep_check_missed_title", { name })}
        </Text>
      </View>
      <Text className="mt-1 font-body text-[13px] leading-5 text-ink-soft">
        {t(late ? "sleep_check_wake_body" : "sleep_check_missed_body", { time: clockTime(usual) })}
      </Text>

      <View className="mt-3 flex-row items-center justify-center" style={{ gap: 16 }}>
        <StepButton sign="−" label={t("sleep_check_earlier")} disabled={ms <= min} onPress={() => move(-STEP_MS)} />
        <Text className="font-display text-2xl text-ink" style={{ minWidth: 80, textAlign: "center" }}>
          {time}
        </Text>
        <StepButton sign="+" label={t("sleep_check_later")} disabled={ms >= max} onPress={() => move(STEP_MS)} />
      </View>

      <Pressable
        onPress={yes}
        accessibilityRole="button"
        className="mt-3 items-center justify-center rounded-full bg-olive px-3 active:opacity-80"
        style={{ minHeight: 48 }}
      >
        <Text className="text-center font-bodySemibold text-[15px] text-on-accent">
          {t(late ? "sleep_check_wake_yes" : "sleep_check_missed_yes", { time })}
        </Text>
      </Pressable>
      <View className="mt-2 flex-row" style={{ gap: 10 }}>
        {late ? null : <QuietButton label={t("sleep_check_missed_now")} onPress={() => startAt(new Date())} />}
        <QuietButton label={t(late ? "sleep_check_wake_no" : "sleep_check_missed_no")} onPress={no} />
      </View>
    </View>
  );
}
