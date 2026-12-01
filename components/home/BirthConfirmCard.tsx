import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Baby } from "lucide-react-native";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { TONES, useTones } from "@/lib/theme/tone";
import { shadows } from "@/lib/shadows";
import { haptics } from "@/lib/haptics";
import { useBirthConfirm } from "@/lib/baby/birthConfirm";

/**
 * Lart te kreu i bebit, menjëherë pas "Bebi lindi": "A lindi vërtet?". "Po, lindi" e mbyll kartën; "Kthehu te
 * shtatzënia" heq datëlindjen (kur u shtyp gabimisht ose po provohej) dhe kreu kthehet te java e shtatzënisë.
 */
export function BirthConfirmCard({ babyName }: { babyName: string | null }) {
  const { t } = useTranslation();
  const tones = useTones();
  const { pending, confirm, undo } = useBirthConfirm();
  const [busy, setBusy] = useState(false);
  if (!pending) return null;

  return (
    <View className="mt-4 rounded-3xl p-5" style={[shadows.soft, { backgroundColor: tones.blue.tintBg }]} accessibilityLiveRegion="polite">
      <View className="flex-row items-center">
        <View className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: tones.blue.chip }}>
          <Baby size={22} color={tones.blue.tint} strokeWidth={2} />
        </View>
        <Text accessibilityRole="header" className="ml-3 flex-1 font-display text-[19px] leading-6" style={{ color: tones.ink }}>
          {babyName ? t("birth_confirm_title_named", { name: babyName }) : t("birth_confirm_title")}
        </Text>
      </View>
      <Text className="mt-2 font-body text-[14px] leading-5" style={{ color: tones.inkSoft }}>
        {t("birth_confirm_body")}
      </Text>
      <View className="mt-4 flex-row" style={{ gap: 10 }}>
        <Pressable
          onPress={() => {
            haptics.success();
            confirm();
          }}
          disabled={busy}
          accessibilityRole="button"
          className="flex-1 items-center justify-center rounded-full active:opacity-80"
          // Ngjyra e plotë e tonit, që teksti i bardhë të lexohet në të dyja temat.
          style={{ minHeight: 48, backgroundColor: TONES.blue.tint }}
        >
          <Text className="font-bodySemibold text-[15px]" style={{ color: "#FFFFFF" }}>
            {t("birth_confirm_yes")}
          </Text>
        </Pressable>
        <Pressable
          onPress={async () => {
            haptics.tap();
            setBusy(true);
            await undo();
            setBusy(false);
          }}
          disabled={busy}
          accessibilityRole="button"
          accessibilityState={{ disabled: busy, busy }}
          className="flex-1 items-center justify-center rounded-full px-2 active:opacity-80"
          style={{ minHeight: 48, borderWidth: 1.5, borderColor: tones.blue.tint, opacity: busy ? 0.6 : 1 }}
        >
          <Text numberOfLines={2} className="text-center font-bodySemibold text-[14px]" style={{ color: tones.blue.tint }}>
            {t("birth_confirm_undo")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
