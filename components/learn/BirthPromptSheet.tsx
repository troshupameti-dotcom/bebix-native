import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { BirthDateForm } from "./BirthDateForm";
import { PrimaryButton } from "./parts";

/**
 * "A lindi bebja?": del kur data e pritur ka kaluar dhe s'ka datëlindje. "Po, lindi" kërkon datën (pastaj Mëso kalon
 * te muajt); "Jo ende" e mbyll dhe s'del më për 3 ditë (këtë e ruan ekrani).
 */
export function BirthPromptSheet({ today, onNotYet, onClose }: { today: Date; onNotYet: () => void; onClose: () => void }) {
  const { t } = useTranslation();
  const theme = useThemeColors();
  const [step, setStep] = useState<"ask" | "date">("ask");

  return (
    <BottomSheet visible onClose={onClose} maxHeightPct={88}>
      {step === "ask" ? (
        <View className="items-center pt-2 pb-2">
          <View className="w-16 h-16 rounded-full bg-olive-bg items-center justify-center">
            <Icon name="heart" size={28} color={theme.olive} />
          </View>
          <Text accessibilityRole="header" className="font-display text-[26px] leading-8 text-ink text-center mt-4">
            {t("learn_birth_title")}
          </Text>
          <Text className="font-body text-[15px] leading-[22px] text-ink-soft text-center mt-2">{t("learn_birth_due_passed")}</Text>
          <Text className="font-body text-[15px] leading-[22px] text-ink-soft text-center">{t("learn_birth_tell_us")}</Text>
          <View className="self-stretch">
            <PrimaryButton label={t("learn_birth_yes")} onPress={() => setStep("date")} className="mt-6 px-10" />
          </View>
          <Pressable onPress={onNotYet} accessibilityRole="button" className="mt-2 px-6 items-center justify-center" style={{ minHeight: 48 }}>
            <Text className="font-bodyMedium text-[15px] text-ink-soft">{t("learn_birth_not_yet")}</Text>
          </Pressable>
        </View>
      ) : (
        <View className="pt-2 pb-2">
          <BirthDateForm today={today} onSaved={onClose} />
        </View>
      )}
    </BottomSheet>
  );
}
