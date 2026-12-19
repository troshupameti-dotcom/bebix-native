import { Pressable, ScrollView, Text } from "react-native";
import { router } from "expo-router";
import { Icon } from "@/components/ui/Icon";
import { ACTIVITY_KINDS, ACTIVITY_META, activityDay, activityLog } from "@/lib/baby/activities";
import { durationLabel } from "@/lib/baby/dayStats";
import { haptics } from "@/lib/haptics";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useAppState } from "@/lib/state/AppStateContext";
import { useTones } from "@/lib/theme/tone";

/** Rreshti i aktiviteteve te kreu: një çip për secilin, me shumën e sotme. Prekja hap ekranin te ai aktivitet. */
export function ActivitiesCard() {
  const { t } = useTranslation();
  const { state } = useAppState();
  const tones = useTones();
  const log = activityLog(state.baby.timeline);
  const now = new Date();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 mt-4" contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
      {ACTIVITY_KINDS.map((kind) => {
        const meta = ACTIVITY_META[kind];
        const tone = tones[meta.tone];
        const day = activityDay(log, kind, now);
        const sum = kind === "pump" && day.ml ? `${day.ml} ml` : day.minutes ? durationLabel(day.minutes, t) : day.count ? `${day.count}×` : null;
        return (
          <Pressable
            key={kind}
            onPress={() => {
              haptics.tap();
              router.push({ pathname: "/(main)/baby/activities", params: { kind } });
            }}
            accessibilityRole="button"
            accessibilityLabel={sum ? `${t(meta.titleKey)}, ${sum}` : t(meta.titleKey)}
            className="flex-row items-center gap-2 rounded-full px-4 active:opacity-80"
            style={{ minHeight: 44, backgroundColor: tone.tintBg }}
          >
            <Icon name={meta.icon} size={16} color={tone.tint} />
            <Text className="font-bodySemibold text-[13.5px]" style={{ color: tone.tint }}>
              {t(meta.titleKey)}
            </Text>
            {sum ? (
              <Text className="font-body text-[13px]" style={{ color: tone.inkSoft }}>
                {sum}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
