import { Text, View } from "react-native";
import { router, Stack, usePathname } from "expo-router";
import { Pressable } from "@/components/ui/Pressable";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useShopAvailable } from "@/lib/region/region";
import { SHOP_OPEN } from "@/lib/shop/open";
import { swipeBackLayout } from "@/components/ui/BackButton";

/**
 * Stiva e kësaj pjese nis gjithmonë nga faqja e saj kryesore, edhe kur një faqe e brendshme hapet nga diku tjetër
 * (p.sh. "Porositë e mia" nga Cilësimet, ose një njoftim). Pa këtë, faqja hapej e vetme në stivë dhe mbetej aty
 * pas kthimit: tab-i i kësaj pjese rihapej te ajo, jo te fillimi.
 */
export const unstable_settings = { anchor: "index" };

export default function ShopLayout() {
  const { t } = useTranslation();
  const available = useShopAvailable();
  const pathname = usePathname();
  // Jashtë vendeve ku dërgojmë skeda s'shfaqet; kush vjen nga një lidhje e vjetër e sheh pse. Pa Redirect: skeda rri
  // gati edhe kur s'shihet dhe do ta tërhiqte prindin nga faqja ku është. Porositë e bëra mbeten të hapshme.
  if (!available && pathname !== "/shop/orders") {
    return (
      <View className="flex-1 items-center justify-center bg-cream px-8">
        <Text accessibilityRole="header" className="text-center font-display text-xl text-ink">
          {t(SHOP_OPEN ? "region_no_shop_title" : "shop_closed_title")}
        </Text>
        <Text className="mt-2 text-center font-body text-sm leading-5 text-ink-soft">{t(SHOP_OPEN ? "region_no_shop_body" : "shop_closed_body")}</Text>
        <Pressable
          onPress={() => router.navigate(SHOP_OPEN ? "/more/language" : "/(main)/baby")}
          accessibilityRole="button"
          className="mt-5 justify-center rounded-full bg-olive px-6"
          style={{ minHeight: 46 }}
        >
          <Text className="font-bodySemibold text-sm text-on-accent">{t(SHOP_OPEN ? "region_change" : "shop_closed_cta")}</Text>
        </Pressable>
      </View>
    );
  }
  return <Stack screenLayout={swipeBackLayout} screenOptions={{ headerShown: false }} />;
}