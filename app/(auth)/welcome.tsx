import { useRef, useState } from "react";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { View, Text, Pressable, ScrollView, NativeSyntheticEvent, NativeScrollEvent, type ScrollViewInstance } from "react-native";
import { useContentWidth } from "@/lib/layout";
import { useRouter } from "expo-router";
import { MotiView } from "moti";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import { Logo } from "@/components/auth/Logo";
import { PrimaryButton } from "@/components/auth/PrimaryButton";
import { SecondaryButton } from "@/components/auth/SecondaryButton";
import { OnboardingDots } from "@/components/auth/OnboardingDots";
import { markOnboardingSeen, markGuestMode } from "@/lib/hooks/useOnboardingStatus";
import { useShopAvailable } from "@/lib/region/region";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import type { TranslationKey } from "@/lib/i18n/translations";


// Çdo faqe: foto, titull i shkurtër dhe një fjali me dobinë konkrete (jo vetëm slogan), që prindi ta kuptojë në
// 3 sekonda çfarë merr.
const SLIDES: { titleKey: TranslationKey; subKey: TranslationKey; image: number; shop?: boolean }[] = [
  { titleKey: "welcome_title_1", subKey: "welcome_sub_1", image: require("@/assets/images/onboarding/baby-first-steps.jpg") },
  { titleKey: "welcome_title_2", subKey: "welcome_sub_2", image: require("@/assets/images/onboarding/track-illustration.jpg") },
  { titleKey: "welcome_title_3", subKey: "welcome_sub_3", image: require("@/assets/images/onboarding/shop-products.jpg"), shop: true },
];

export default function WelcomeScreen() {
  // Jo `router` global: ai rrëzohet kur shtypet para se navigimi të jetë gati (Sentry, 26 dhjetor).
  const router = useRouter();
  const SCREEN_WIDTH = useContentWidth();
  const { t } = useTranslation();
  const theme = useThemeColors();
  const shop = useShopAvailable();
  const slides = SLIDES.filter((s) => shop || !s.shop);
  const [index, setIndex] = useState(0);
  const scrollRef = useRef<ScrollViewInstance>(null);

  function handleScrollEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setIndex(next);
  }

  function goTo(i: number) {
    scrollRef.current?.scrollTo({ x: i * SCREEN_WIDTH, animated: true });
    setIndex(i);
  }

  async function handleCreateProfile() {
    await markOnboardingSeen();
    router.push("/(auth)/create-profile");
  }

  async function handleGuestShop() {
    await markGuestMode();
    router.replace("/(main)/shop");
  }

  async function handleLogin() {
    await markOnboardingSeen();
    router.push("/(auth)/login");
  }

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top", "bottom"]}>
      <View className="items-center pt-4">
        <Logo tagline={undefined} size="lg" />
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        className="mt-3 flex-1"
      >
        {slides.map((slide, i) => (
          <View key={i} style={{ width: SCREEN_WIDTH }} className="items-center px-6">
            <MotiView
              from={{ opacity: 0, translateY: 24 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "timing", duration: 500, delay: 100 }}
              className="aspect-[3/4] w-full max-h-[62%] overflow-hidden rounded-xl3 bg-cream-soft"
              style={{
                // Në të errët pa hije: hija me ngjyrën e tekstit (të çelët) dilte si mjegull gri rreth kartelës.
                shadowColor: "#000",
                shadowOpacity: theme.isDark ? 0 : 0.08,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 6 },
                elevation: theme.isDark ? 0 : 3,
              }}
            >
              <Image source={slide.image} style={{ width: "100%", height: "100%" }} contentFit="cover" transition={300} />
            </MotiView>

            <MotiView
              from={{ opacity: 0, translateY: 8 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "timing", duration: 400, delay: 200 }}
            >
              <Text accessibilityRole="header" className="mt-4 text-center font-display text-2xl text-ink">{t(slide.titleKey)}</Text>
              <Text className="mt-1.5 px-2 text-center font-body text-[15px] leading-[21px] text-ink-soft">{t(!shop && slide.subKey === "welcome_sub_1" ? "welcome_sub_1_no_shop" : slide.subKey)}</Text>
            </MotiView>
          </View>
        ))}
      </ScrollView>

      <View className="mt-2 items-center">
        <OnboardingDots count={slides.length} activeIndex={index} onSelect={goTo} />
      </View>

      <MotiView
        from={{ opacity: 0, translateY: 12 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 400, delay: 300 }}
        className="gap-3 px-6 pb-2 pt-6"
      >
        <PrimaryButton label={t("welcome_create_profile")} onPress={handleCreateProfile} />
        {shop ? <SecondaryButton label={t("welcome_guest_shop")} onPress={handleGuestShop} /> : null}
      </MotiView>

      <Pressable onPress={handleLogin} className="items-center pb-4 pt-2">
        <Text className="font-body text-sm text-ink-faint underline">{t("welcome_have_account")}</Text>
      </Pressable>
    </SafeAreaView>
  );
}