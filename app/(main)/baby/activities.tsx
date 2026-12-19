import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { BackButton } from "@/components/ui/BackButton";
import { Icon } from "@/components/ui/Icon";
import { LogRow } from "@/components/baby/LogTiles";
import { FormField } from "@/components/baby/FormField";
import { DateTimeField } from "@/components/baby/DateTimeField";
import { KeyboardScrollView } from "@/lib/ui/keyboard";
import { useActiveChild } from "@/lib/age/useActiveChild";
import {
  ACTIVITY_KINDS, ACTIVITY_META, activityDay, activityLog, lastSevenDays, type ActivityKind,
} from "@/lib/baby/activities";
import { loadTimer, saveTimer, timerMinutes, type ActivityTimer } from "@/lib/baby/activityTimer";
import { durationLabel } from "@/lib/baby/dayStats";
import { stopwatch } from "@/lib/parent/pregnancyTools";
import { clockTime, formatDate } from "@/lib/dateUtils";
import { haptics } from "@/lib/haptics";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { shadows } from "@/lib/shadows";
import { useAppState } from "@/lib/state/AppStateContext";
import { TONES, useTones } from "@/lib/theme/tone";
import { useToast } from "@/lib/toast/ToastContext";

const isKind = (v: unknown): v is ActivityKind => typeof v === "string" && v in ACTIVITY_META;
const PAGE = 20;

/**
 * Aktivitetet: qumështi i nxjerrë, koha në bark, banja, shëtitja dhe loja. Kronometër që mbijeton mbylljen e app-it,
 * ose shënim me dorë; poshtë, 7 ditët e fundit dhe historiku (rrëshqitja majtas fshin, me "Zhbëj").
 */
export default function ActivitiesScreen() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const { t, lang } = useTranslation();
  const { state, baby } = useAppState();
  const { showToast } = useToast();
  const tones = useTones();
  const childId = useActiveChild().childId ?? null;

  const [kind, setKind] = useState<ActivityKind>(isKind(params.kind) ? params.kind : "pump");
  const [timer, setTimer] = useState<ActivityTimer | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [minutes, setMinutes] = useState("");
  const [ml, setMl] = useState("");
  /** null = tani. */
  const [at, setAt] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    let alive = true;
    void loadTimer().then((v) => {
      if (!alive || !v || v.childId !== childId) return;
      setTimer(v);
      setNow(new Date());
      setKind(v.kind);
    });
    return () => {
      alive = false;
    };
  }, [childId]);

  useEffect(() => {
    if (!timer) return;
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const meta = ACTIVITY_META[kind];
  const tone = tones[meta.tone];
  const log = activityLog(state.baby.timeline);
  const own = log.filter((e) => e.activity.kind === kind);
  const days = lastSevenDays(now).map((d) => ({ date: d, ...activityDay(own, kind, d) }));
  // Çfarë matet: ml te qumështi, minuta te të tjerat, sa herë te banja.
  const measure = (d: { ml: number; minutes: number; count: number }) => (kind === "pump" ? d.ml : kind === "bath" ? d.count : d.minutes);
  const unit = (v: number) => (kind === "pump" ? `${v} ml` : kind === "bath" ? `${v}×` : durationLabel(v, t));
  const max = Math.max(1, ...days.map(measure));
  const total = days.reduce((s, d) => s + measure(d), 0);
  const weekdays = t("diary_weekdays_long").split(",");
  const shortDays = t("diary_weekdays_short").split(",");

  const parsedMin = minutes ? Number(minutes) : null;
  const parsedMl = kind === "pump" && ml ? Number(ml) : null;
  const tooMuch = (parsedMin ?? 0) > 360 || (parsedMl ?? 0) > 1000;

  function add(durationMin: number | null, date: string) {
    const id = baby.addActivity(t(meta.titleKey), date, { kind, durationMin, amountMl: parsedMl });
    haptics.success();
    showToast(t("act_saved", { name: t(meta.titleKey) }), () => baby.deleteTimelineEvent(id));
    setMinutes("");
    setMl("");
    setAt(null);
  }

  function toggleTimer() {
    if (timer) {
      add(timerMinutes(timer), timer.startedAt);
      setTimer(null);
      void saveTimer(null);
      return;
    }
    haptics.tap();
    const next: ActivityTimer = { kind, startedAt: new Date().toISOString(), childId };
    setNow(new Date());
    setTimer(next);
    void saveTimer(next);
  }

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="flex-row items-center gap-3 px-4 pb-3 pt-2">
        <BackButton fallback="/(main)/baby" />
        <Text accessibilityRole="header" className="font-display text-xl text-ink">
          {t("act_title")}
        </Text>
      </View>

      <KeyboardScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {ACTIVITY_KINDS.map((k) => {
            const on = k === kind;
            const tn = tones[ACTIVITY_META[k].tone];
            const locked = !!timer && !on;
            return (
              <Pressable
                key={k}
                disabled={locked}
                onPress={() => {
                  haptics.select();
                  setKind(k);
                  setShown(PAGE);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: on, disabled: locked }}
                className="flex-row items-center gap-2 rounded-full px-4"
                style={{ minHeight: 44, opacity: locked ? 0.4 : 1, backgroundColor: on ? TONES[ACTIVITY_META[k].tone].tint : tn.tintBg }}
              >
                <Icon name={ACTIVITY_META[k].icon} size={16} color={on ? "#FFFFFF" : tn.tint} />
                <Text className="font-bodySemibold text-[14px]" style={{ color: on ? "#FFFFFF" : tn.tint }}>
                  {t(ACTIVITY_META[k].titleKey)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="mt-5 rounded-xl3 p-5" style={[shadows.soft, { backgroundColor: tone.tintBg }]}>
          {meta.timed ? (
            <>
              <Text
                className="text-center font-display text-[46px]"
                style={{ color: tone.ink, lineHeight: 54, fontVariant: ["tabular-nums"] }}
                maxFontSizeMultiplier={1.1}
              >
                {stopwatch(timer ? (now.getTime() - new Date(timer.startedAt).getTime()) / 1000 : 0)}
              </Text>
              <Pressable
                onPress={toggleTimer}
                disabled={!!timer && tooMuch}
                accessibilityRole="button"
                className="mt-3 items-center justify-center rounded-2xl active:opacity-80"
                style={{ minHeight: 52, backgroundColor: TONES[meta.tone].tint }}
              >
                <Text className="font-bodySemibold text-[16px]" style={{ color: "#FFFFFF" }}>
                  {timer ? t("act_stop_save") : t("act_start")}
                </Text>
              </Pressable>
              {timer ? <Text className="mt-2.5 text-center font-body text-[13px]" style={{ color: tone.inkSoft }}>{t("act_timer_note")}</Text> : null}
            </>
          ) : (
            <Pressable
              onPress={() => add(null, new Date().toISOString())}
              accessibilityRole="button"
              className="items-center justify-center rounded-2xl active:opacity-80"
              style={{ minHeight: 52, backgroundColor: TONES[meta.tone].tint }}
            >
              <Text className="font-bodySemibold text-[16px]" style={{ color: "#FFFFFF" }}>
                {t("act_now")}
              </Text>
            </Pressable>
          )}
          {kind === "pump" ? (
            <View className="mt-4">
              <FormField label={t("act_amount")} placeholder="80" value={ml} onChangeText={(v) => setMl(v.replace(/\D/g, ""))} keyboardType="number-pad" maxLength={4} />
            </View>
          ) : null}
          {tooMuch ? (
            <Text accessibilityRole="alert" className="mt-2 font-body text-[13px]" style={{ color: tones.orange.tint }}>
              {t("act_too_much")}
            </Text>
          ) : null}
        </View>

        {!timer ? (
          <View className="mt-4 gap-3 rounded-xl3 bg-surface p-5" style={shadows.soft}>
            <Text className="font-bodySemibold text-[15px] text-ink">{t("act_manual")}</Text>
            {meta.timed ? (
              <FormField label={t("act_minutes")} placeholder="10" value={minutes} onChangeText={(v) => setMinutes(v.replace(/\D/g, ""))} keyboardType="number-pad" maxLength={3} />
            ) : null}
            <DateTimeField label={t("act_when")} value={at ?? now.toISOString()} mode="datetime" onChange={setAt} />
            {(() => {
              const future = !!at && new Date(at).getTime() > now.getTime() + 5 * 60_000;
              const ok = !tooMuch && !future && (kind === "bath" || !!parsedMin || !!parsedMl);
              return (
                <Pressable
                  onPress={() => add(parsedMin || null, at ?? new Date().toISOString())}
                  disabled={!ok}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !ok }}
                  className="items-center justify-center rounded-2xl bg-olive active:opacity-80"
                  style={{ minHeight: 48, opacity: ok ? 1 : 0.4 }}
                >
                  <Text className="font-bodySemibold text-[15px] text-on-accent">{t("act_save")}</Text>
                </Pressable>
              );
            })()}
          </View>
        ) : null}

        <View className="mt-6 flex-row items-baseline justify-between">
          <Text accessibilityRole="header" className="font-bodySemibold text-[15px] text-ink">
            {t("act_week")}
          </Text>
          <Text className="font-body text-[13px] text-ink-soft">{unit(total)}</Text>
        </View>
        <View className="mt-3 flex-row items-end rounded-xl3 bg-surface px-3 pb-3 pt-4" style={[shadows.soft, { gap: 6 }]}>
          {days.map((d) => {
            const v = measure(d);
            const label = weekdays[(d.date.getDay() + 6) % 7];
            return (
              <View key={d.date.toISOString()} className="flex-1 items-center" accessible accessibilityLabel={`${label}: ${unit(v)}`}>
                <Text className="font-body text-[11px] text-ink-soft" maxFontSizeMultiplier={1.2} numberOfLines={1}>
                  {v || ""}
                </Text>
                <View className="mt-1 w-full justify-end" style={{ height: 84 }}>
                  <View style={{ height: v ? Math.max(6, (v / max) * 84) : 3, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: v ? tone.tint : tone.tintBg }} />
                </View>
                <Text className="mt-1.5 font-body text-[11px] text-ink-soft" maxFontSizeMultiplier={1.2}>
                  {shortDays[(d.date.getDay() + 6) % 7]}
                </Text>
              </View>
            );
          })}
        </View>

        <Text accessibilityRole="header" className="mb-3 mt-6 font-bodySemibold text-[15px] text-ink">
          {t("act_history")}
        </Text>
        {own.length === 0 ? <Text className="font-body text-[14px] text-ink-soft">{t("act_empty")}</Text> : null}
        {own.slice(0, shown).map((e) => (
          <LogRow
            key={e.id}
            title={[e.activity.amountMl ? `${e.activity.amountMl} ml` : "", e.activity.durationMin ? durationLabel(e.activity.durationMin, t) : ""].filter(Boolean).join(" · ") || t(meta.titleKey)}
            detail={formatDate(e.date, lang)}
            trailing={clockTime(new Date(e.date))}
            icon={meta.icon}
            tone={TONES[meta.tone]}
            onPress={() => {}}
            onDelete={() => {
              baby.deleteTimelineEvent(e.id);
              showToast(t("deleted_toast"), () => baby.restoreTimelineEvent(e.id));
            }}
            deleteLabel={t("delete_action")}
          />
        ))}
        {own.length > shown ? (
          <Pressable onPress={() => setShown((n) => n + PAGE)} accessibilityRole="button" className="items-center py-3">
            <Text className="font-bodySemibold text-[14px] text-ink">{t("act_more")}</Text>
          </Pressable>
        ) : null}
      </KeyboardScrollView>
    </SafeAreaView>
  );
}
