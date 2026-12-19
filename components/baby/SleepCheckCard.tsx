import { useCallback, useState } from "react";
import { AppState, Pressable, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Icon } from "@/components/ui/Icon";
import { trackRecordLogged } from "@/lib/analytics/babyEvents";
import { dismissMissedSleep, markAsked, snoozeWake, useSleepCheck } from "@/lib/baby/sleepCheck";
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
 * "A fjeti?" kur prindi harroi butonin, "A u zgjua?" kur gjumi mbeti i hapur. Një rresht i vogël që ikën vetë pas
 * pak minutash; prekja e orës hap −/+ 10 minuta. Asgjë s'shënohet pa prekjen e prindit.
 */
export function SleepCheckCard() {
  const { t } = useTranslation();
  const theme = useThemeColors();
  const { state, baby } = useAppState();
  const { showToast } = useToast();
  const { missed, late, child, now, key, expired } = useSleepCheck();
  const [shift, setShift] = useState<{ key: string; ms: number }>({ key: "", ms: 0 });
  const [openKey, setOpenKey] = useState("");
  const open = key !== null && openKey === key;

  // `now` ndryshon çdo minutë: pyetja që doli në sfond numërohet si e parë vetëm kur app-i hapet.
  useFocusEffect(
    useCallback(() => {
      if (key && AppState.currentState !== "background") void markAsked(key);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, now])
  );

  const usual = late?.usual ?? missed?.usual;
  // E hapur = prindi po e rregullon orën; s'i ikën nga dora.
  if (!usual || !key || (expired && !open)) return null;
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
    setShift({ key: key!, ms: clamp(ms + by) - usual!.getTime() });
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
    <View style={shadows.soft} className="mt-3 rounded-xl3 bg-surface py-1 pl-4 pr-1" accessibilityLiveRegion="polite">
      <View className="flex-row items-center">
        <Icon name="moon" size={16} color={theme.olive} />
        <Pressable
          onPress={() => {
            haptics.select();
            setOpenKey(open ? "" : key);
          }}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={`${t(late ? "sleep_check_wake_title" : "sleep_check_missed_title", { name })} ${time}. ${t("edit_action")}`}
          className="ml-2 flex-1 justify-center active:opacity-70"
          style={{ minHeight: 48 }}
        >
          <Text numberOfLines={1} className="font-bodyMedium text-sm text-ink">
            {t(late ? "sleep_check_wake_title" : "sleep_check_missed_title", { name })}
          </Text>
          <Text numberOfLines={1} className="font-body text-xs text-ink-soft">
            {time} · <Text className="underline">{t("edit_action")}</Text>
          </Text>
        </Pressable>
        <Pressable
          onPress={yes}
          accessibilityRole="button"
          accessibilityLabel={t(late ? "sleep_check_wake_yes" : "sleep_check_missed_yes", { time })}
          hitSlop={{ top: 4, bottom: 4 }}
          className="items-center justify-center rounded-full bg-olive px-5 active:opacity-80"
          style={{ minHeight: 38 }}
        >
          <Text className="font-bodySemibold text-sm text-on-accent">{t("sleep_check_yes")}</Text>
        </Pressable>
        <Pressable
          onPress={no}
          accessibilityRole="button"
          accessibilityLabel={t(late ? "sleep_check_wake_no" : "sleep_check_missed_no")}
          className="h-12 w-11 items-center justify-center active:opacity-70"
        >
          <Icon name="close" size={16} color={theme.inkSoft} />
        </Pressable>
      </View>

      {open ? (
        <View className="flex-row items-center pb-2 pr-3" style={{ gap: 8 }}>
          <StepButton sign="−" label={t("sleep_check_earlier")} disabled={ms <= min} onPress={() => move(-STEP_MS)} />
          <Text className="font-bodySemibold text-base text-ink" style={{ minWidth: 48, textAlign: "center" }}>
            {time}
          </Text>
          <StepButton sign="+" label={t("sleep_check_later")} disabled={ms >= max} onPress={() => move(STEP_MS)} />
          {late ? null : <QuietButton label={t("sleep_check_missed_now")} onPress={() => startAt(new Date())} />}
        </View>
      ) : null}
    </View>
  );
}
