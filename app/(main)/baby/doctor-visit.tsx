import { useEffect, useState } from "react";
import { Pressable, Share, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackButton } from "@/components/ui/BackButton";
import { Icon } from "@/components/ui/Icon";
import { ThemedSwitch } from "@/components/ui/ThemedSwitch";
import { DateTimeField } from "@/components/baby/DateTimeField";
import {
  EMPTY_VISIT,
  MAX_QUESTION,
  VISIT_REMINDER_DAY,
  VISIT_REMINDER_HOURS,
  addQuestion,
  loadVisit,
  reminderTimes,
  removeQuestion,
  saveVisit,
  toggleQuestion,
  type DoctorVisit,
} from "@/lib/parent/doctorVisit";
import { setLocalReminder } from "@/lib/notifications";
import { clockTime, formatDate } from "@/lib/dateUtils";
import { haptics } from "@/lib/haptics";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { shadows } from "@/lib/shadows";
import { useTones } from "@/lib/theme/tone";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { useToast } from "@/lib/toast/ToastContext";
import { KeyboardScrollView } from "@/lib/ui/keyboard";

/** Nesër në 10:00: pikënisje e arsyeshme për rrotën e datës. */
function tomorrowTen(): string {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 10, 0).toISOString();
}

/** Vizita te mjeku: kur është, kujtesa, dhe pyetjet që prindi i shkruan kur i bien ndër mend. Vetëm në telefon. */
export default function DoctorVisitScreen() {
  const { t, lang } = useTranslation();
  const tones = useTones();
  const theme = useThemeColors();
  const { showToast } = useToast();
  const [visit, setVisit] = useState<DoctorVisit | null>(null);
  const [draft, setDraft] = useState("");
  const [openedAt] = useState(() => Date.now());

  useEffect(() => {
    let alive = true;
    void loadVisit().then((v) => alive && setVisit(v));
    return () => {
      alive = false;
    };
  }, []);

  const v = visit ?? EMPTY_VISIT;
  const past = !!v.at && new Date(v.at).getTime() < openedAt;

  function update(next: DoctorVisit) {
    setVisit(next);
    void saveVisit(next);
  }

  /** Vendos (ose heq) dy kujtesat; kthen false kur telefoni s'i lejon. */
  async function schedule(next: DoctorVisit): Promise<boolean> {
    const times = next.remind ? reminderTimes(next.at) : { dayBefore: null, hoursBefore: null };
    const time = next.at ? clockTime(new Date(next.at)) : "";
    const make = (date: Date | null, body: string) => (date ? { title: t("visit_title"), body, date, data: { type: "visit" } } : null);
    const a = await setLocalReminder(VISIT_REMINDER_DAY, make(times.dayBefore, t("visit_notif_day", { time })));
    const b = await setLocalReminder(VISIT_REMINDER_HOURS, make(times.hoursBefore, t("visit_notif_hours", { time })));
    return a && b;
  }

  async function setRemind(remind: boolean) {
    haptics.select();
    const next = { ...v, remind };
    update(next);
    if (!(await schedule(next)) && remind) {
      // Vetëm çelësi kthehet: pyetjet e shkruara ndërkohë s'preken.
      setVisit((cur) => {
        const off = { ...(cur ?? next), remind: false };
        void saveVisit(off);
        return off;
      });
      showToast(t("visit_no_permission"));
    }
  }

  function setAt(at: string | null) {
    const next = { ...v, at, remind: at ? v.remind : false };
    update(next);
    if (v.remind) void schedule(next);
  }

  function add() {
    const next = addQuestion(v, draft);
    if (next === v) return;
    haptics.success();
    setDraft("");
    update(next);
  }

  function share() {
    haptics.tap();
    const head = v.at ? `${t("visit_title")}, ${formatDate(v.at, lang)}, ${clockTime(new Date(v.at))}` : t("visit_title");
    void Share.share({ message: [head, "", ...v.questions.map((q) => `${q.done ? "✓" : "•"} ${q.text}`)].join("\n") });
  }

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="flex-row items-center gap-3 px-4 pb-3 pt-2">
        <BackButton fallback="/(main)/baby" />
        <Text accessibilityRole="header" className="flex-1 font-display text-xl text-ink">
          {t("visit_title")}
        </Text>
        {v.questions.length ? (
          <Pressable onPress={share} accessibilityRole="button" accessibilityLabel={t("visit_share")} className="h-11 w-11 items-center justify-center rounded-full bg-surface">
            <Icon name="share" size={18} color={theme.ink} />
          </Pressable>
        ) : null}
      </View>

      <KeyboardScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View className="rounded-xl3 bg-surface p-5" style={shadows.soft}>
          {v.at ? (
            <>
              <DateTimeField label={t("visit_when")} value={v.at} mode="datetime" onChange={setAt} />
              {past ? (
                <Text className="mt-2.5 font-body text-[13px] text-ink-soft">{t("visit_past")}</Text>
              ) : (
                <View className="mt-4 flex-row items-center gap-3">
                  <View className="flex-1">
                    <Text className="font-bodySemibold text-[14.5px] text-ink">{t("visit_remind")}</Text>
                    <Text className="mt-0.5 font-body text-[12.5px] text-ink-soft">{t("visit_remind_hint")}</Text>
                  </View>
                  <ThemedSwitch value={v.remind} onValueChange={(on) => void setRemind(on)} accessibilityLabel={t("visit_remind")} />
                </View>
              )}
              <Pressable
                onPress={() => {
                  haptics.select();
                  setAt(null);
                }}
                accessibilityRole="button"
                className="mt-3 self-start py-3"
              >
                <Text className="font-bodySemibold text-[13.5px]" style={{ color: tones.orange.tint }}>
                  {t("visit_clear")}
                </Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              onPress={() => {
                haptics.tap();
                setAt(tomorrowTen());
              }}
              disabled={!visit}
              accessibilityRole="button"
              className="flex-row items-center justify-center gap-2 rounded-2xl bg-olive active:opacity-80"
              style={{ minHeight: 48 }}
            >
              <Icon name="plus" size={17} color="#FFFFFF" />
              <Text className="font-bodySemibold text-[15px] text-on-accent">{t("visit_add")}</Text>
            </Pressable>
          )}
        </View>

        <Text accessibilityRole="header" className="mt-6 font-bodySemibold text-[15px] text-ink">
          {t("visit_questions")}
        </Text>
        <Text className="mt-1 font-body text-[13.5px] leading-5 text-ink-soft">{t("visit_questions_hint")}</Text>
        <View className="mt-3 flex-row items-center gap-2">
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={t("visit_question_ph")}
            placeholderTextColor={theme.inkFaint}
            accessibilityLabel={t("visit_question_ph")}
            maxLength={MAX_QUESTION}
            returnKeyType="done"
            onSubmitEditing={add}
            className="flex-1 rounded-2xl border border-ink/10 bg-surface px-4 font-body text-[15px] text-ink"
            style={{ minHeight: 48, minWidth: 0 }}
          />
          <Pressable
            onPress={add}
            disabled={!draft.trim() || !visit}
            accessibilityRole="button"
            accessibilityLabel={t("bag_add")}
            accessibilityState={{ disabled: !draft.trim() }}
            className="h-12 w-12 items-center justify-center rounded-2xl bg-olive"
            style={{ opacity: draft.trim() ? 1 : 0.4 }}
          >
            <Icon name="plus" size={19} color="#FFFFFF" />
          </Pressable>
        </View>

        {v.questions.map((q) => (
          <View key={q.id} style={shadows.soft} className="mt-2 flex-row items-center rounded-2xl bg-surface pl-4">
            <Pressable
              onPress={() => {
                haptics.select();
                update(toggleQuestion(v, q.id));
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: q.done }}
              accessibilityLabel={q.text}
              className="flex-1 flex-row items-center gap-3 py-3.5"
            >
              <View
                className="h-6 w-6 items-center justify-center rounded-md"
                style={{ backgroundColor: q.done ? tones.green.tint : "transparent", borderWidth: q.done ? 0 : 1.5, borderColor: tones.inkSoft }}
              >
                {q.done ? <Icon name="check" size={14} color={theme.surface} /> : null}
              </View>
              <Text className="flex-1 font-body text-[14.5px] leading-5" style={{ color: q.done ? tones.inkSoft : tones.ink }}>
                {q.text}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                haptics.select();
                update(removeQuestion(v, q.id));
                showToast(t("deleted_toast"));
              }}
              accessibilityRole="button"
              accessibilityLabel={`${t("delete_action")}: ${q.text}`}
              className="items-center justify-center"
              style={{ width: 48, height: 48 }}
            >
              <Icon name="close" size={15} color={tones.inkSoft} />
            </Pressable>
          </View>
        ))}
        <Text className="mt-5 font-body text-[12.5px] leading-[18px] text-ink-soft">{t("visit_private")}</Text>
      </KeyboardScrollView>
    </SafeAreaView>
  );
}
