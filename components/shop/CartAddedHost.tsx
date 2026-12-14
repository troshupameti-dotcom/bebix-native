import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, BackHandler, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Price } from "@/components/ui/Price";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { onCartAdded } from "@/lib/shop/cartAdded";
import { useAppState } from "@/lib/state/AppStateContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { haptics } from "@/lib/haptics";

// Karroca: vizatimi 34×28 i zmadhuar S herë dhe i kthyer (doreza djathtas, ecën majtas).
const S = 1.15;
const CART_W = 34 * S;
const CART_H = 28 * S;
const WHEEL = 8 * S;
const ROPE = 8;
const CREAM = "#FBF6EE";
const BOX = "#C9702E";
const SHADE = "#14110C";
// Shporta hapet deri në 85% të ekranit (Meti, 14 dhjetor); në tablet jo më shumë se 520 pt.
// Karroca me litarin (rreth 47 pt) duhet të zërë vend në 15% që mbeten (48 pt në telefonin 320 pt).
const OPEN_SHARE = 0.85;
const MAX_DRAWER = 520;
// Foto e produktit: 3 herë më e madhe se katrori i mëparshëm 56 pt, ndaj emri dhe sasia rrinë poshtë saj.
const PHOTO_H = 168;

// Koha (ms): karroca tërheq shportën, pastaj kutia bie brenda karrocës.
const T_PULL = 700;
const T_DROP = T_PULL + 40;
const T_LAND = T_DROP + 300;
const T_CLOSE = 320;

/**
 * Shtimi në shportë: një karrocë hyn nga e djathta dhe tërheq me litar shportën anësore deri në 85% të
 * ekranit; pastaj kutia bie brenda karrocës. Shporta tregon produktet (më i fundit sipër), totalin dhe
 * "Vazhdo me Porosinë". Mbyllet me X, me prekje te pjesa e errët, me rrëshqitje djathtas ose me "Prapa".
 * Me "Zvogëlo lëvizjet" të telefonit shporta del pa lëvizje. Kur shtohen disa produkte njëherësh,
 * hapet një herë.
 */
export function CartAddedHost() {
  const [open, setOpen] = useState(0);
  const isOpen = useRef(false);

  useEffect(
    () =>
      onCartAdded(() => {
        if (isOpen.current) return;
        isOpen.current = true;
        setOpen((n) => n + 1);
      }),
    []
  );

  const onClosed = useCallback(() => {
    isOpen.current = false;
    setOpen(0);
  }, []);

  if (!open) return null;
  return <CartDrawer key={open} onClosed={onClosed} />;
}

function CartDrawer({ onClosed }: { onClosed: () => void }) {
  const { t } = useTranslation();
  const theme = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const { state, updateCartQty, cartTotal } = useAppState();
  const items = [...state.cartItems].reverse();

  const drawerW = Math.round(Math.min(width * OPEN_SHARE, MAX_DRAWER));
  const restX = width - drawerW;
  const awayX = width + ROPE + CART_W + 12;
  // Skaji i majtë i shportës; karroca dhe litari rrinë menjëherë para tij.
  const edge = useSharedValue(reduceMotion ? restX : awayX);
  const cartY = useSharedValue(0);
  const boxY = useSharedValue(reduceMotion ? 3 * S : -70);
  const boxOn = useSharedValue(reduceMotion ? 1 : 0);
  const closing = useSharedValue(false);

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(t("cart_added_check"));
    if (reduceMotion) return;
    edge.set(withTiming(restX, { duration: T_PULL, easing: Easing.out(Easing.cubic) }));
    boxOn.set(withDelay(T_DROP, withTiming(1, { duration: 1 })));
    boxY.set(
      withDelay(
        T_DROP,
        withSequence(
          withTiming(5 * S, { duration: T_LAND - T_DROP, easing: Easing.in(Easing.quad) }),
          withSpring(3 * S, { damping: 9, stiffness: 320 })
        )
      )
    );
    // Karroca ulet pak kur e kap kutinë.
    cartY.set(withDelay(T_LAND, withSequence(withTiming(3, { duration: 70 }), withSpring(0, { damping: 8, stiffness: 300 }))));
    const tap = setTimeout(() => haptics.tap(), T_LAND);
    return () => clearTimeout(tap);
    // Vetëm një herë, kur hapet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Telefoni u rrotullua ndërsa shporta është hapur: skaji shkon në vendin e ri.
  const firstLayout = useRef(true);
  useEffect(() => {
    if (firstLayout.current) {
      firstLayout.current = false;
      return;
    }
    if (!closing.get()) edge.set(restX);
  }, [restX, edge, closing]);

  const close = useCallback(() => {
    if (closing.get()) return;
    closing.set(true);
    edge.set(withTiming(awayX, { duration: reduceMotion ? 1 : T_CLOSE, easing: Easing.in(Easing.cubic) }));
    setTimeout(onClosed, reduceMotion ? 0 : T_CLOSE + 20);
  }, [awayX, edge, closing, onClosed, reduceMotion]);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [close]);

  // Rrëshqitja djathtas e mbyll; vertikalisht lista lëviz si zakonisht.
  const pan = Gesture.Pan()
    .activeOffsetX(12)
    .failOffsetY([-14, 14])
    .onUpdate((e) => {
      edge.set(restX + Math.max(0, e.translationX));
    })
    .onEnd((e) => {
      if (e.translationX > drawerW * 0.3 || e.velocityX > 800) runOnJS(close)();
      else edge.set(withSpring(restX, { damping: 18, stiffness: 220 }));
    });

  const shadeStyle = useAnimatedStyle(() => ({
    opacity: 0.5 * Math.min(1, Math.max(0, (awayX - edge.get()) / (awayX - restX))),
  }));
  const drawerStyle = useAnimatedStyle(() => ({ transform: [{ translateX: edge.get() }] }));
  const trainStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: edge.get() - ROPE - CART_W }, { translateY: cartY.get() }],
  }));
  // Rrotat rrotullohen sa ecën karroca (rruga / rrezja); majtas = kundër orës.
  const wheelStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${edge.get() / (WHEEL / 2)}rad` }] }));
  const boxStyle = useAnimatedStyle(() => ({ opacity: boxOn.get(), transform: [{ translateY: boxY.get() }] }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: SHADE }, shadeStyle]}>
        <Pressable style={{ flex: 1 }} onPress={close} accessible={false} importantForAccessibility="no" />
      </Animated.View>

      {/* Karroca me litarin që tërheq shportën */}
      <Animated.View
        pointerEvents="none"
        style={[{ position: "absolute", left: 0, bottom: insets.bottom + 104, width: CART_W + ROPE, height: CART_H }, trainStyle]}
      >
        <View style={{ position: "absolute", left: CART_W - 2 * S, top: 3.5 * S - 1, width: ROPE + 2 * S, height: 2, borderRadius: 1, backgroundColor: CREAM, opacity: 0.8 }} />
        {/* Kutia: fëmijë i karrocës, që të rrijë brenda saj. */}
        <Animated.View style={[{ position: "absolute", left: 9 * S, top: 0, width: 14 * S, height: 12 * S }, boxStyle]}>
          <Svg width={14 * S} height={12 * S} viewBox="0 0 14 12">
            <Rect x="0.5" y="0.5" width="13" height="11" rx="1.6" fill={BOX} />
            <Path d="M0.5 3.6h13" stroke="#A85A22" strokeWidth={1} />
            <Rect x="5.6" y="0.5" width="2.8" height="11" fill="#E8B07A" />
          </Svg>
        </Animated.View>
        <Svg width={CART_W} height={CART_H} viewBox="0 0 34 28" style={{ position: "absolute", transform: [{ scaleX: -1 }] }}>
          <Path d="M7.4 8h22.9l-3 10H8.7Z" fill={CREAM} fillOpacity={0.22} />
          <Path d="M1.5 3.5h4.2l3 14.5h18.6l3-10H7.4" fill="none" stroke={CREAM} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
        {[CART_W - 11.5 * S - WHEEL / 2, CART_W - 25 * S - WHEEL / 2].map((left) => (
          <Animated.View key={left} style={[{ position: "absolute", left, top: 23.5 * S - WHEEL / 2, width: WHEEL, height: WHEEL }, wheelStyle]}>
            <Svg width={WHEEL} height={WHEEL} viewBox="0 0 8 8">
              <Circle cx="4" cy="4" r="2.9" fill={SHADE} stroke={CREAM} strokeWidth={1.8} />
              <Circle cx="4" cy="1.9" r="0.75" fill={CREAM} />
            </Svg>
          </Animated.View>
        ))}
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View
          accessibilityViewIsModal
          style={[
            {
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: drawerW,
              backgroundColor: theme.surface,
              borderTopLeftRadius: 24,
              borderBottomLeftRadius: 24,
              paddingTop: insets.top + 16,
              paddingBottom: insets.bottom + 16,
              shadowColor: "#000",
              shadowOffset: { width: -6, height: 0 },
              shadowOpacity: 0.25,
              shadowRadius: 18,
              elevation: 16,
            },
            drawerStyle,
          ]}
        >
          <View className="flex-row items-start px-5">
            <View className="flex-1 mr-3">
              <Text className="font-display text-2xl text-ink">{t("cart_title")}</Text>
              <View className="flex-row items-center mt-1.5">
                <Icon name="check" size={14} color={theme.olive} />
                <Text className="font-bodyMedium text-xs text-ink-soft ml-1.5" numberOfLines={1}>
                  {t("cart_added_check")}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={close}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t("a11y_close")}
              className="w-10 h-10 rounded-full bg-cream-soft items-center justify-center active:opacity-70"
            >
              <Icon name="close" size={18} color={theme.ink} />
            </Pressable>
          </View>

          <ScrollView className="flex-1 mt-3" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
            {items.length === 0 ? (
              <Text className="font-body text-sm text-ink-soft mt-6">{t("cart_empty")}</Text>
            ) : (
              items.map((item, i) => (
                <View key={item.id} className={`py-3 ${i ? "border-t border-cream-line" : ""}`}>
                  <View
                    className={`w-full rounded-2xl items-center justify-center overflow-hidden mb-2.5 ${item.imageUrl ? "" : "bg-olive-bg"}`}
                    style={[{ height: PHOTO_H }, item.imageUrl ? { backgroundColor: "#FFFFFF", padding: 8 } : null]}
                  >
                    {item.imageUrl ? (
                      <Image source={{ uri: item.imageUrl }} style={{ width: "100%", height: "100%" }} resizeMode="contain" />
                    ) : (
                      <Icon name={item.icon as IconName} size={66} color="#6E7452" />
                    )}
                  </View>
                  <View>
                    <Text className="font-bodyMedium text-[15px] text-ink" numberOfLines={2}>
                      {item.name}
                    </Text>
                    <View className="flex-row items-center justify-between mt-1.5">
                      <Price price={item.price} size="sm" />
                      <View className="flex-row items-center">
                        <Pressable
                          onPress={() => updateCartQty(item.id, item.qty - 1)}
                          hitSlop={6}
                          className="w-7 h-7 rounded-full bg-cream-soft items-center justify-center"
                        >
                          <Text className="font-bodyMedium text-sm text-ink">–</Text>
                        </Pressable>
                        <Text className="font-bodyMedium text-sm text-ink mx-2.5">{item.qty}</Text>
                        <Pressable
                          onPress={() => updateCartQty(item.id, item.qty + 1)}
                          disabled={item.qty >= 99}
                          hitSlop={6}
                          style={{ opacity: item.qty >= 99 ? 0.4 : 1 }}
                          className="w-7 h-7 rounded-full bg-cream-soft items-center justify-center"
                        >
                          <Text className="font-bodyMedium text-sm text-ink">+</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          <View className="px-5 pt-4 border-t border-cream-line">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="font-bodyMedium text-base text-ink-soft">{t("cart_total")}</Text>
              <Text className="font-display text-2xl text-ink">€{cartTotal().toFixed(2)}</Text>
            </View>
            <Pressable
              onPress={() => {
                haptics.tap();
                router.push("/shop/checkout");
                close();
              }}
              disabled={items.length === 0}
              accessibilityRole="button"
              accessibilityLabel={t("cart_continue")}
              className="bg-olive rounded-xl2 items-center justify-center active:opacity-85"
              style={{ minHeight: 60, opacity: items.length ? 1 : 0.4 }}
            >
              <Text className="font-bodySemibold text-lg text-on-accent">{t("cart_continue")}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
