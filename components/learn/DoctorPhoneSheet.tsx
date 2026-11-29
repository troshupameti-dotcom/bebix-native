import { useState } from "react";
import { Text, Pressable } from "react-native";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { FormField } from "@/components/baby/FormField";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { TONES, useTone } from "@/lib/theme/tone";
import { normalizeDoctorPhone } from "@/lib/learn/storage";
import { PrimaryButton } from "./parts";

type Props = {
  visible: boolean;
  /** "first" = herën e parë, nga "Thirr mjekun tënd" (ruan dhe thërret); "edit" = vetëm ndryshon. */
  mode: "first" | "edit";
  initial: string | null;
  onClose: () => void;
  /** Numri i pastruar, ose null kur hiqet. Ruajtjen e bën ekrani. */
  onSubmit: (phone: string | null) => void;
};

/**
 * Dritarja e vogël për numrin e mjekut/gjinekologut. Numri ruhet vetëm në këtë telefon, për këtë llogari.
 * Ekrani e hap të re çdo herë (me `key`), që fusha të nisë nga numri i ruajtur.
 */
export function DoctorPhoneSheet({ visible, mode, initial, onClose, onSubmit }: Props) {
  const { t } = useTranslation();
  const red = useTone(TONES.orange);
  const [value, setValue] = useState(initial ?? "");
  const [invalid, setInvalid] = useState(false);

  const save = () => {
    const phone = normalizeDoctorPhone(value);
    if (!phone) {
      setInvalid(true);
      return;
    }
    onSubmit(phone);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text accessibilityRole="header" className="font-display text-[20px] leading-7 text-ink">
        {t("learn_doctor_title")}
      </Text>
      <Text className="font-body text-[13.5px] text-ink-soft mt-1 mb-4">{t("learn_doctor_note")}</Text>
      <FormField
        label={t("learn_doctor_label")}
        value={value}
        onChangeText={(v) => {
          setValue(v);
          if (invalid) setInvalid(false);
        }}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        autoFocus
        maxLength={24}
        returnKeyType="done"
        onSubmitEditing={save}
      />
      {invalid ? (
        <Text accessibilityLiveRegion="polite" className="font-body text-[13px] mt-2" style={{ color: red.tint }}>
          {t("learn_doctor_invalid")}
        </Text>
      ) : null}
      <PrimaryButton
        label={mode === "first" ? t("learn_doctor_save_call") : t("learn_doctor_save")}
        onPress={save}
        className="mt-5 px-6"
      />
      {mode === "edit" && initial ? (
        <Pressable
          onPress={() => onSubmit(null)}
          accessibilityRole="button"
          className="mt-2 items-center justify-center"
          style={{ minHeight: 44 }}
        >
          <Text className="font-bodyMedium text-[14px] text-ink-soft">{t("learn_doctor_remove")}</Text>
        </Pressable>
      ) : null}
    </BottomSheet>
  );
}
