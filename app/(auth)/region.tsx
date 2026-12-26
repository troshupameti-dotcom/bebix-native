import { useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { PrimaryButton } from "@/components/auth/PrimaryButton";
import { LanguagePicker, RegionList } from "@/components/region/RegionList";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { getRegion, languageForRegion, setRegion } from "@/lib/region/region";

/**
 * Hapja e parë: vendi dhe gjuha (Meti, 20 dhjetor). App-i nis anglisht; vendi propozon gjuhën, por zgjedhja e bërë me
 * dorë s'ndërrohet më prej tij.
 */
export default function RegionScreen() {
  // Jo `router` global: ai rrëzohet kur shtypet para se navigimi të jetë gati (Sentry, 26 dhjetor).
  const router = useRouter();
  const { t, setLanguage } = useLanguage();
  const [code, setCode] = useState<string | null>(getRegion);
  const picked = useRef(false);

  function next() {
    if (!code) return;
    setRegion(code);
    router.replace("/(auth)/welcome");
  }

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 24, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Text accessibilityRole="header" className="font-display text-3xl text-ink">
          {t("region_title")}
        </Text>
        <Text className="mb-5 mt-2 font-body text-sm leading-5 text-ink-soft">{t("region_sub")}</Text>
        <RegionList
          value={code}
          onPick={(c) => {
            setCode(c);
            if (!picked.current) setLanguage(languageForRegion(c));
          }}
        />
      </ScrollView>
      <View className="border-t border-cream-line bg-cream px-5 pb-3 pt-3" style={{ gap: 12 }}>
        <LanguagePicker
          onPick={(lang) => {
            picked.current = true;
            setLanguage(lang);
          }}
        />
        <PrimaryButton label={t("create_profile_continue")} disabled={!code} onPress={next} />
      </View>
    </SafeAreaView>
  );
}
