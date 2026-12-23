import { useState, type ReactNode } from "react";
import { Check } from "lucide-react-native";
import { View, Text, Pressable, TextInput, Image, Alert, ActivityIndicator } from "react-native";
import { KeyboardScrollView } from "@/lib/ui/keyboard";
import { SafeAreaView } from "react-native-safe-area-context";
import { pickMedia } from "@/lib/media/imagePicker";
import { setMyCommunityAvatar } from "@/lib/community/avatars";
import { useAppState } from "@/lib/state/AppStateContext";
import { ParentRelation } from "@/lib/state/types";
import { Icon } from "@/components/ui/Icon";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { useAuthUser } from "@/lib/hooks/useAuthUser";
import { supabase } from "@/lib/supabase/client";
import { BackButton, goBackOr } from "@/components/ui/BackButton";
import { uploadProfilePhoto } from "@/lib/baby/profilePhotos";
import { saveParentNameRemote, syncProfilePhotoToSupabase } from "@/lib/babySync";
import { useCurrentUserId } from "@/lib/hooks/useCurrentUserId";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import type { TranslationKey } from "@/lib/i18n/translations";
import { friendlyError } from "@/lib/errors/userMessage";

const RELATIONS: { value: ParentRelation; labelKey: TranslationKey }[] = [
  { value: "mom", labelKey: "prof_rel_mom" },
  { value: "dad", labelKey: "prof_rel_dad" },
  { value: "guardian", labelKey: "prof_rel_guardian" },
];

const PROVIDER_KEYS: Record<string, TranslationKey> = {
  google: "prof_login_google",
  apple: "prof_login_apple",
  email: "prof_login_email",
};

/** Një rubrikë: titulli dhe rreshtat mes dy vijave të holla, nga skaji në skaj. Pa kartela që notojnë dhe pa hije. */
function Group({ title, note, children }: { title?: string; note?: string; children: ReactNode }) {
  return (
    <View className="mb-7">
      {title ? <Text accessibilityRole="header" className="mb-2 px-5 font-bodySemibold text-[15px] text-ink">{title}</Text> : null}
      {note ? <Text className="mb-2.5 px-5 font-body text-[13px] leading-[19px] text-ink-soft">{note}</Text> : null}
      <View className="border-y border-cream-line bg-surface">{children}</View>
    </View>
  );
}

export default function ProfileScreen() {
  const { state, updateProfile } = useAppState();
  const { t } = useTranslation();
  const theme = useThemeColors();
  const userId = useCurrentUserId();
  const { email, provider, loading: authLoading } = useAuthUser();
  const [name, setName] = useState(state.profile.parentName || "");
  const [relation, setRelation] = useState<ParentRelation>(state.profile.relation);
  const [photo, setPhoto] = useState(state.profile.parentPhoto);
  const [photoPath, setPhotoPath] = useState(state.profile.parentPhotoPath);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const pickPhoto = async () => {
    const result = await pickMedia("library", { mediaTypes: ["images"], quality: 0.8, allowsEditing: true, aspect: [1, 1] }, t);
    if (!result?.assets[0]) return;

    // Shfaqet menjehere nga cache-i, por ngarkohet sakaq: URI-ja e
    // ImagePicker vdes bashke me cache-in e app-it.
    const localUri = result.assets[0].uri;
    setPhoto(localUri);
    if (!userId) return;
    const path = await uploadProfilePhoto(userId, "parent", localUri);
    if (path) {
      setPhotoPath(path);
      void syncProfilePhotoToSupabase("parent", path);
    }
    // E njëjta foto edhe në komunitet (profili dhe postimet, edhe të vjetrat). Pa rrjet ose pa migrim: s'prish asgjë.
    void setMyCommunityAvatar({ uri: localUri, mimeType: result.assets[0].mimeType ?? null }).catch(() => {});
  };

  const save = () => {
    const parentName = name.trim() || null;
    // Në telefon menjëherë (punon edhe pa rrjet); te serveri në sfond, që të mos humbasë pas daljes ose në telefon tjetër.
    updateProfile({ parentName, relation, parentPhoto: photo, parentPhotoPath: photoPath });
    if (parentName !== (state.profile.parentName ?? null)) void saveParentNameRemote(parentName);
    goBackOr("/(main)/more");
  };

  // Llogaritë e krijuara me Google/Apple s'kanë fjalëkalim derisa të caktojnë një.
  const isSocial = provider === "google" || provider === "apple";

  const savePassword = async () => {
    setPasswordError(null);
    if (password.length < 8) {
      setPasswordError(t("signup_error_password"));
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError(t("signup_error_confirm_password"));
      return;
    }

    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSavingPassword(false);

    if (error) {
      setPasswordError(friendlyError(error, t, "err_generic"));
      return;
    }

    setPassword("");
    setConfirmPassword("");
    Alert.alert(
      isSocial ? t("prof_pw_set_title") : t("prof_pw_changed_title"),
      t("prof_pw_body"),
    );
  };

  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
        <BackButton fallback="/(main)/more" />
        <Text accessibilityRole="header" className="font-bodySemibold text-[17px] text-ink">{t("prof_title")}</Text>
        <Pressable onPress={save} accessibilityRole="button" hitSlop={8} className="justify-center active:opacity-60" style={{ minHeight: 44, minWidth: 40 }}>
          <Text className="text-right font-bodySemibold text-[16px] text-olive">{t("prof_save")}</Text>
        </Pressable>
      </View>

      <KeyboardScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("prof_change_photo")}
          onPress={pickPhoto}
          className="mb-6 mt-2 flex-row items-center px-5 active:opacity-70"
        >
          <View className="h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-full bg-cream-soft">
            {photo ? (
              <Image source={{ uri: photo }} className="h-[72px] w-[72px]" />
            ) : initial ? (
              <Text className="font-display text-[28px] text-ink-soft">{initial}</Text>
            ) : (
              <Icon name="camera" size={24} color="#6E7452" />
            )}
          </View>
          <View className="ml-4 flex-1">
            {name.trim() ? <Text className="font-display text-xl text-ink" numberOfLines={1}>{name.trim()}</Text> : null}
            <Text className="mt-0.5 font-bodyMedium text-[14px] text-olive">{t("prof_change_photo")}</Text>
          </View>
        </Pressable>

        <Group>
          <View className="flex-row items-center px-5" style={{ minHeight: 52 }}>
            <Text className="w-24 font-body text-[15px] text-ink-soft">{t("prof_name")}</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t("prof_ph_name")}
              placeholderClassName="text-ink-faint"
              accessibilityLabel={t("prof_name")}
              className="flex-1 py-3 font-bodyMedium text-[15px] text-ink"
            />
          </View>
        </Group>

        <Group title={t("prof_relation")}>
          {RELATIONS.map((r, i) => {
            const on = relation === r.value;
            return (
              <Pressable
                key={r.value}
                onPress={() => setRelation(r.value)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                className="pl-5 active:opacity-60"
              >
                <View className={`flex-row items-center justify-between pr-5 ${i ? "border-t border-cream-line" : ""}`} style={{ minHeight: 48 }}>
                  <Text className={`text-[15px] text-ink ${on ? "font-bodySemibold" : "font-body"}`}>{t(r.labelKey)}</Text>
                  {on ? <Check size={19} color={theme.olive} strokeWidth={2.4} /> : null}
                </View>
              </Pressable>
            );
          })}
        </Group>

        <Group title={t("prof_account")}>
          <View className="justify-center px-5 py-3" style={{ minHeight: 52 }}>
            {authLoading ? (
              <ActivityIndicator className="text-olive" />
            ) : (
              <>
                <Text className="font-body text-[15px] text-ink">{email ?? t("prof_no_email")}</Text>
                {provider ? (
                  <Text className="mt-0.5 font-body text-[13px] text-ink-soft">
                    {PROVIDER_KEYS[provider] ? t(PROVIDER_KEYS[provider]) : t("prof_login_other", { provider })}
                  </Text>
                ) : null}
              </>
            )}
          </View>
        </Group>

        <Group
          title={isSocial ? t("prof_set_password") : t("prof_change_password")}
          note={isSocial ? t("prof_social_note", { provider: provider === "google" ? "Google" : "Apple" }) : undefined}
        >
          <View className="pl-5">
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={t("prof_ph_new_password")}
              placeholderClassName="text-ink-faint"
              accessibilityLabel={t("prof_ph_new_password")}
              secureTextEntry
              autoComplete="new-password"
              className="py-3 pr-5 font-body text-[15px] text-ink"
              style={{ minHeight: 48 }}
            />
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder={t("prof_ph_repeat")}
              placeholderClassName="text-ink-faint"
              accessibilityLabel={t("prof_ph_repeat")}
              secureTextEntry
              autoComplete="new-password"
              className="border-t border-cream-line py-3 pr-5 font-body text-[15px] text-ink"
              style={{ minHeight: 48 }}
            />
            <Pressable
              onPress={savePassword}
              disabled={savingPassword}
              accessibilityRole="button"
              className="items-start justify-center border-t border-cream-line pr-5 active:opacity-60"
              style={{ minHeight: 48 }}
            >
              {savingPassword ? (
                <ActivityIndicator className="text-olive" />
              ) : (
                <Text className="font-bodySemibold text-[15px] text-olive">
                  {isSocial ? t("prof_set_password_btn") : t("prof_save_password_btn")}
                </Text>
              )}
            </Pressable>
          </View>
        </Group>
        {passwordError ? <Text className="-mt-4 px-5 font-body text-[13px] text-red-500">{passwordError}</Text> : null}
      </KeyboardScrollView>
    </SafeAreaView>
  );
}
