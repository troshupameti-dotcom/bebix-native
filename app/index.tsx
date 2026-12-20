import { View } from "react-native";
import { Redirect } from "expo-router";
import { Image } from "expo-image";
import { useOnboardingStatus } from "@/lib/hooks/useOnboardingStatus";
import { useRegion, useShopAvailable } from "@/lib/region/region";

export default function Index() {
  const { loading, hasSeenOnboarding, isAuthenticated, isGuest } = useOnboardingStatus();
  const region = useRegion();
  const shop = useShopAvailable();

  // 1. Sa kohë po lexohet storage/auth state, shfaq ekranin e ngarkimit
  if (loading) {
    return (
      // E njëjta figurë, sfond dhe madhësi si splash-i: kalimi s'duket fare.
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: "#344E41" }}>
        <Image source={require("@/assets/images/splash-logo.png")} style={{ width: 300, height: 300 }} contentFit="contain" />
      </View>
    );
  }

  // 2. Redirects të sigurta, deklarative, pasi u ngarkua statusi
  if (isAuthenticated) {
    return <Redirect href="/(main)/baby" />;
  }

  if (!region) {
    return <Redirect href="/(auth)/region" />;
  }

  // Mysafiri sheh vetëm Dyqanin: ku s'ka Dyqan, kalon te hyrja.
  if (isGuest && shop) {
    return <Redirect href="/(main)/shop" />;
  }

  if (hasSeenOnboarding) {
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}