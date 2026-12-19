import { useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ACTIVITY_META } from "@/lib/baby/activities";
import { durationLabel, type Translate } from "@/lib/baby/dayStats";
import { parseQuickText, type QuickEntry } from "@/lib/baby/quickText";
import { isNapAt } from "@/lib/baby/sleepKind";
import { trackRecordLogged } from "@/lib/analytics/babyEvents";
import { clockTime } from "@/lib/dateUtils";
import { haptics } from "@/lib/haptics";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { shadows } from "@/lib/shadows";
import { useAppState } from "@/lib/state/AppStateContext";
import { useTones } from "@/lib/theme/tone";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { useToast } from "@/lib/toast/ToastContext";

/** "Sot 14:30" s'duhet; por ora e djeshme duhet thënë, që prindi ta vërejë para se ta ruajë. */
function when(iso: string, t: Translate): string {
  const d = new Date(iso);
  const time = clockTime(d);
  return d.toDateString() === new Date().toDateString() ? time : `${t("qt_yesterday")} ${time}`;
}

export function describeQuick(e: QuickEntry, t: Translate): { icon: IconName; title: string; detail: string } {
  const join = (...parts: (string | null)[]) => parts.filter(Boolean).join(" · ");
  switch (e.kind) {
    case "feeding":
      return {
        icon: e.type === "breast" ? "nursing" : e.type === "water" ? "droplet" : "bottle",
        title: t(`feeding_type_${e.type}`),
        detail: join(e.amountMl ? `${e.amountMl} ml` : null, e.durationMin ? durationLabel(e.durationMin, t) : null, e.side ? t(`feeding_side_${e.side}`) : null, when(e.at, t)),
      };
    case "diaper":
      return { icon: "diaper", title: t("diaper_title"), detail: join(t(`diaper_type_${e.type}`), when(e.at, t)) };
    case "sleep":
      return {
        icon: "moon",
        title: t("sleep_screen_title"),
        detail: join(`${when(e.startAt, t)} – ${clockTime(new Date(e.endAt))}`, durationLabel(Math.round((new Date(e.endAt).getTime() - new Date(e.startAt).getTime()) / 60000), t)),
      };
    case "activity": {
      const meta = ACTIVITY_META[e.activity];
      return { icon: meta.icon, title: t(meta.titleKey), detail: join(e.amountMl ? `${e.amountMl} ml` : null, e.durationMin ? durationLabel(e.durationMin, t) : null, when(e.at, t)) };
    }
    case "growth":
      return { icon: "chart", title: t("growth_screen_title"), detail: join(e.weightKg ? `${e.weightKg} kg` : null, e.heightCm ? `${e.heightCm} cm` : null, when(e.at, t)) };
    case "temperature":
      return { icon: "shield", title: t("medical_type_temperature"), detail: join(`${e.celsius} °C`, when(e.at, t)) };
  }
}

/**
 * "Shkruaje me fjalë": një fjali, disa shënime ("120 ml në 14:30 dhe pelenë e lagur"). Para ruajtjes prindi sheh
 * saktësisht çfarë u kuptua; pjesët e pakuptuara tregohen veç.
 */
export function QuickTextCard() {
  const { t } = useTranslation();
  const { baby } = useAppState();
  const { showToast } = useToast();
  const tones = useTones();
  const theme = useThemeColors();
  const [text, setText] = useState("");
  const { entries, missed } = useMemo(() => parseQuickText(text), [text]);

  function save() {
    // Lexohet sërish, që "tani" të jetë çasti i ruajtjes e jo i shkronjës së fundit.
    const fresh = parseQuickText(text).entries;
    if (!fresh.length) return;
    type Ref = Parameters<typeof baby.bulkDelete>[0][number];
    const refs: Ref[] = [];
    for (const e of fresh) {
      if (e.kind === "feeding") {
        refs.push({ kind: "feeding", id: baby.addFeedingEntry({ type: e.type, amountMl: e.amountMl, durationMin: e.durationMin, side: e.side, at: e.at }) });
        trackRecordLogged({ kind: "feeding", source: "app" });
      } else if (e.kind === "diaper") {
        refs.push({ kind: "diaper", id: baby.addDiaperEntry({ type: e.type, at: e.at }) });
        trackRecordLogged({ kind: "diaper", source: "app" });
      } else if (e.kind === "sleep") {
        const id = `quick-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
        baby.startSleep(isNapAt(e.startAt), { id, at: e.startAt });
        baby.endSleep(id, e.endAt);
        refs.push({ kind: "sleep", id });
        trackRecordLogged({ kind: "sleep", source: "app" });
      } else if (e.kind === "activity") {
        const meta = ACTIVITY_META[e.activity];
        refs.push({ kind: "timeline", id: baby.addActivity(t(meta.titleKey), e.at, { kind: e.activity, durationMin: e.durationMin, amountMl: e.amountMl }) });
      } else if (e.kind === "growth") {
        refs.push({ kind: "growthHistory", id: baby.addGrowthHistoryEntry({ date: e.at, weightKg: e.weightKg, heightCm: e.heightCm }) });
      } else {
        refs.push({ kind: "medical", id: baby.addMedicalRecord({ type: "temperature", title: t("medical_type_temperature"), value: `${e.celsius} °C`, at: e.at }) });
      }
    }
    haptics.success();
    setText("");
    showToast(t("qt_saved", { n: refs.length }), () => baby.bulkDelete(refs));
  }

  const ready = entries.length > 0;
  return (
    <View style={shadows.soft} className="mt-4 rounded-xl3 bg-surface p-4">
      <Text className="font-bodySemibold text-[15px] text-ink">{t("qt_title")}</Text>
      <View className="mt-2.5 flex-row items-center gap-2">
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={t("qt_ph")}
          placeholderTextColor={theme.inkFaint}
          accessibilityLabel={t("qt_title")}
          accessibilityHint={t("qt_examples")}
          maxLength={300}
          returnKeyType="done"
          onSubmitEditing={save}
          className="flex-1 rounded-2xl bg-cream-soft px-4 font-body text-[15px] text-ink"
          style={{ minHeight: 48, minWidth: 0 }}
        />
        <Pressable
          onPress={save}
          disabled={!ready}
          accessibilityRole="button"
          accessibilityLabel={t("qt_save")}
          accessibilityState={{ disabled: !ready }}
          className="h-12 w-12 items-center justify-center rounded-2xl bg-olive active:opacity-80"
          style={{ opacity: ready ? 1 : 0.4 }}
        >
          <Icon name="check" size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      <View accessibilityLiveRegion="polite">
        {entries.map((e, i) => {
          const d = describeQuick(e, t);
          return (
            <View key={i} className="mt-2.5 flex-row items-center gap-2.5">
              <View className="h-8 w-8 items-center justify-center rounded-full" style={{ backgroundColor: tones.green.tintBg }}>
                <Icon name={d.icon} size={15} color={tones.green.tint} />
              </View>
              <Text className="flex-1 font-body text-[13.5px] text-ink-soft">
                <Text className="font-bodySemibold text-ink">{d.title}</Text>
                {`  ${d.detail}`}
              </Text>
            </View>
          );
        })}
        {text.trim() && missed.length ? (
          <Text className="mt-2.5 font-body text-[12.5px] leading-[18px] text-ink-soft">
            {ready ? t("qt_missed", { text: missed.join(", ") }) : t("qt_examples")}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
