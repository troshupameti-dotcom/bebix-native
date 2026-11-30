import { useState } from "react";
import { View, Text } from "react-native";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { TONES, useTone } from "@/lib/theme/tone";
import { validateBirth, ymdFromParts } from "@/lib/learn/dates";
import { useMarkBorn } from "@/lib/learn/saveDates";
import { DateWheel, type WheelDate } from "./DateWheel";
import { PrimaryButton } from "./parts";

/** "Kur lindi bebja?": rrota nis nga sot dhe s'pranon datë në të ardhmen. */
export function BirthDateForm({ today, onSaved }: { today: Date; onSaved?: () => void }) {
  const { t } = useTranslation();
  const red = useTone(TONES.orange);
  const markBorn = useMarkBorn();
  const [wheel, setWheel] = useState<WheelDate>(() => ({ year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() }));
  const [busy, setBusy] = useState(false);

  const birth = ymdFromParts(wheel.year, wheel.month, wheel.day);
  const error = validateBirth(birth, today);
  const years = [today.getFullYear() - 1, today.getFullYear()];

  const save = async () => {
    if (!birth || error || busy) return;
    setBusy(true);
    try {
      await markBorn(birth);
      onSaved?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <Text accessibilityRole="header" className="font-display text-[24px] leading-[30px] text-ink mb-4">
        {t("learn_birth_when")}
      </Text>
      <DateWheel value={wheel} years={years} onChange={setWheel} />
      <View className="items-center justify-center mt-3" style={{ minHeight: 24 }} accessibilityLiveRegion="polite">
        {error ? (
          <Text className="font-body text-[14px] text-center" style={{ color: red.tint }}>
            {t("learn_birth_err_future")}
          </Text>
        ) : null}
      </View>
      <PrimaryButton label={t("learn_birth_save")} onPress={save} disabled={!!error || !birth || busy} className="mt-3 px-10" />
    </View>
  );
}
