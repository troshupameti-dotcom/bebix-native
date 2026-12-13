import { View, Text, Pressable, Image, ScrollView, Alert } from "react-native";
import { Price } from "@/components/ui/Price";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAppState } from "@/lib/state/AppStateContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Icon } from "@/components/ui/Icon";
import { shadows } from "@/lib/shadows";
import { ZoomScreen } from "@/components/ZoomScreen";
import { BackButton } from "@/components/ui/BackButton";

export default function CartScreen() {
  const router = useRouter();
  const { state, updateCartQty, removeFromCart, clearCart, cartTotal } = useAppState();
  const { t } = useTranslation();

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <ZoomScreen>
        <View className="flex-row items-center px-5 pt-2 mb-4">
          <BackButton fallback="/(main)/shop" className="mr-3" />
          <Text className="font-display text-2xl text-ink">{t("cart_title")}</Text>
        </View>

        {state.cartItems.length === 0 ? (
          <View className="items-center mt-16 px-8">
            <Icon name="cart" size={28} color="#A79D8A" />
            <Text className="font-body text-sm text-ink-soft mt-3 text-center">{t("cart_empty")}</Text>
            <Pressable onPress={() => router.push("/shop")} className="mt-4">
              <Text className="font-bodyMedium text-sm text-olive">{t("cart_see_products")}</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <ScrollView className="px-5" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
              {state.cartItems.map((item) => (
                // Prekja kudo te rreshti i produktit (jo te butonat – / + / Hiq) të çon te përfundimi i porosisë.
                <Pressable
                  key={item.id}
                  onPress={() => router.push("/shop/checkout")}
                  accessibilityRole="button"
                  accessibilityLabel={t("cart_continue")}
                  style={shadows.soft}
                  className="bg-surface rounded-xl2 p-3 flex-row items-center mb-3 active:opacity-80"
                >
                  <View
                    className={`w-16 h-16 rounded-xl items-center justify-center overflow-hidden mr-3 ${item.imageUrl ? "" : "bg-olive-bg"}`}
                    style={item.imageUrl ? { backgroundColor: "#FFFFFF", padding: 4 } : undefined}
                  >
                    {item.imageUrl ? (
                      <Image source={{ uri: item.imageUrl }} className="w-full h-full" resizeMode="contain" />
                    ) : (
                      <Icon name={item.icon as any} size={22} color="#6E7452" />
                    )}
                  </View>

                  <View className="flex-1">
                    <Text className="font-display text-[15px] text-ink" numberOfLines={2}>{item.name}</Text>
                    <View className="mt-1"><Price price={item.price} size="sm" /></View>

                    <View className="flex-row items-center mt-2">
                      <Pressable
                        onPress={() => updateCartQty(item.id, item.qty - 1)}
                        className="w-7 h-7 rounded-full bg-cream-soft items-center justify-center"
                      >
                        <Text className="font-bodyMedium text-sm text-ink">–</Text>
                      </Pressable>
                      <Text className="font-bodyMedium text-sm text-ink mx-3">{item.qty}</Text>
                      <Pressable
                        onPress={() => updateCartQty(item.id, item.qty + 1)}
                        disabled={item.qty >= 99}
                        style={{ opacity: item.qty >= 99 ? 0.4 : 1 }}
                        className="w-7 h-7 rounded-full bg-cream-soft items-center justify-center"
                      >
                        <Text className="font-bodyMedium text-sm text-ink">+</Text>
                      </Pressable>

                      <Pressable onPress={() => removeFromCart(item.id)} className="ml-auto">
                        <Text className="font-bodyMedium text-xs text-orange">{t("cart_remove")}</Text>
                      </Pressable>
                    </View>
                  </View>
                </Pressable>
              ))}

              <Pressable
                onPress={() =>
                  Alert.alert(t("cart_clear_confirm"), undefined, [
                    { text: t("cancel_action"), style: "cancel" },
                    { text: t("cart_clear"), style: "destructive", onPress: clearCart },
                  ])
                }
                style={shadows.soft}
                className="bg-surface rounded-xl2 py-3 items-center mt-1"
              >
                <Text className="font-bodyMedium text-sm text-orange">{t("cart_clear")}</Text>
              </Pressable>

              {/* Totali dhe butoni menjëherë pas produkteve, pa hapësirë bosh në mes (Meti, 14 dhjetor) */}
              <View className="flex-row items-center justify-between mt-5 mb-3 px-1">
                <Text className="font-bodyMedium text-base text-ink-soft">{t("cart_total")}</Text>
                <Text className="font-display text-2xl text-ink">€{cartTotal().toFixed(2)}</Text>
              </View>
              <Pressable
                onPress={() => router.push("/shop/checkout")}
                accessibilityRole="button"
                className="bg-olive rounded-xl2 items-center justify-center active:opacity-85"
                style={{ minHeight: 60 }}
              >
                <Text className="font-bodySemibold text-lg text-on-accent">{t("cart_continue")}</Text>
              </Pressable>
            </ScrollView>

          </>
        )}
      </ZoomScreen>
    </SafeAreaView>
  );
}