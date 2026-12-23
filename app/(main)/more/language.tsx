import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackButton } from "@/components/ui/BackButton";
import { LanguagePicker, RegionList } from "@/components/region/RegionList";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { setRegion, useRegion } from "@/lib/region/region";
import { SHOP_OPEN } from "@/lib/shop/open";

/** Vendi dhe gjuha. Këtu janë dy zgjedhje të ndara: kush ndërron vendin, e mban gjuhën që ka. */
export default function LanguageScreen() {
  const { t, setLanguage } = useLanguage();
  const region = useRegion();

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="mb-2 flex-row items-center px-5 pt-2">
        <BackButton fallback="/(main)/more" className="mr-3" />
        <Text accessibilityRole="header" className="font-display text-xl text-ink">
          {t("region_settings_title")}
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 }}>
        <Text className="mb-2 font-bodySemibold text-sm text-ink">{t("language_title")}</Text>
        <LanguagePicker onPick={setLanguage} />
        <Text className="mb-2 mt-6 font-bodySemibold text-sm text-ink">{t("region_label")}</Text>
        {SHOP_OPEN ? <Text className="-mt-1 mb-3 font-body text-[13px] leading-5 text-ink-soft">{t("region_settings_hint")}</Text> : null}
        <RegionList value={region} onPick={setRegion} />
      </ScrollView>
    </SafeAreaView>
  );
}
