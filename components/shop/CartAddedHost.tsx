import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Pressable, Text, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { onCartAdded } from "@/lib/shop/cartAdded";
import { haptics } from "@/lib/haptics";

// Skena: pilula e errët poshtë, mbi shiritin e skedave. Karroca hyn nga e djathta dhe tërheq pas vetes
// dritaren "Vazhdo me Porosinë" (Meti, 14 dhjetor); prekja e dritares hap shportën.
const H = 64;
const CART_W = 34;
const CART_H = 28;
const CART_TOP = 20;
const CART_STOP = 14;
const ROPE = 10;
const WHEEL = 8;
const CREAM = "#FBF6EE";
const BOX = "#C9702E";
const BG = "#2C271F";

// Koha (ms): karroca me dritaren hyn, kutia bie brenda, dritarja rri sa të mund të preket.
const T_ROLL_IN = 620;
const T_DROP = T_ROLL_IN + 60;
const T_LAND = T_DROP + 300;
const T_HIDE = 4200;
const T_END = 4500;

/**
 * Animacioni i shtimit në shportë: një karrocë e vogël hyn nga e djathta duke tërhequr dritaren
 * "Vazhdo me Porosinë", ndalet majtas dhe një kuti bie brenda saj. Prekja e dritares të çon te shporta.
 * Me "Zvogëlo lëvizjet" të telefonit dritarja del pa lëvizje. Kur shtohen disa produkte njëherësh
 * (p.sh. "Porosit përsëri"), animacioni luhet një herë.
 */
export function CartAddedHost() {
  const { t } = useTranslation();
  const [play, setPlay] = useState(0);
  const playing = useRef(false);

  useEffect(
    () =>
      onCartAdded(() => {
        if (playing.current) return;
        playing.current = true;
        setPlay((n) => n + 1);
      }),
    []
  );

  const close = () => {
    playing.current = false;
    setPlay(0);
  };

  useEffect(() => {
    if (!play) return;
    AccessibilityInfo.announceForAccessibility(t("cart_added_check"));
    const end = setTimeout(close, T_END);
    return () => clearTimeout(end);
  }, [play, t]);

  if (!play) return null;
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
      <SafeAreaView edges={["bottom"]} pointerEvents="box-none">
        <CartScene
          key={play}
          added={t("cart_added_check")}
          action={t("cart_continue")}
          onOpen={() => {
            haptics.tap();
            close();
            router.push("/shop/cart");
          }}
        />
      </SafeAreaView>
    </View>
  );
}

function CartScene({ added, action, onOpen }: { added: string; action: string; onOpen: () => void }) {
  const reduceMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  const W = Math.min(width - 32, 380);
  const stage = useSharedValue(0);
  const cartX = useSharedValue(reduceMotion ? CART_STOP : W + 8);
  const cartY = useSharedValue(0);
  const boxY = useSharedValue(-44);
  const boxOn = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    stage.value = withSequence(
      withTiming(1, { duration: 160 }),
      withDelay(T_HIDE - 160, withTiming(0, { duration: 260 }))
    );
    if (reduceMotion) {
      boxY.value = 3;
      return;
    }
    cartX.value = withTiming(CART_STOP, { duration: T_ROLL_IN, easing: Easing.out(Easing.cubic) });
    boxOn.value = withDelay(T_DROP, withTiming(1, { duration: 1 }));
    boxY.value = withDelay(
      T_DROP,
      withSequence(
        withTiming(5, { duration: T_LAND - T_DROP, easing: Easing.in(Easing.quad) }),
        withSpring(3, { damping: 9, stiffness: 320 })
      )
    );
    // Karroca ulet pak kur e kap kutinë.
    cartY.value = withDelay(T_LAND, withSequence(withTiming(2.5, { duration: 70 }), withSpring(0, { damping: 8, stiffness: 300 })));
    const tap = setTimeout(() => haptics.tap(), T_LAND);
    return () => clearTimeout(tap);
  }, [reduceMotion, stage, cartX, cartY, boxY, boxOn]);

  const stageStyle = useAnimatedStyle(() => ({ opacity: stage.value, transform: [{ translateY: (1 - stage.value) * 16 }] }));
  const cartStyle = useAnimatedStyle(() => ({ transform: [{ translateX: cartX.value }, { translateY: cartY.value }] }));
  // Dritarja ndjek karrocën nga pas (djathtas), e lidhur me një litar.
  const trainStyle = useAnimatedStyle(() => ({ transform: [{ translateX: cartX.value }] }));
  // Rrotat rrotullohen sa ecën karroca (rruga / rrezja); majtas = kundër orës.
  const wheelStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${cartX.value / (WHEEL / 2)}rad` }] }));
  const boxStyle = useAnimatedStyle(() => ({ opacity: boxOn.value, transform: [{ translateY: boxY.value }] }));
  const winW = W - CART_STOP - CART_W - ROPE - 10;

  return (
    <Animated.View
      style={[
        {
          alignSelf: "center",
          width: W,
          height: H,
          marginBottom: 90,
          borderRadius: 20,
          overflow: "hidden",
          backgroundColor: BG,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.22,
          shadowRadius: 16,
          elevation: 6,
        },
        stageStyle,
      ]}
    >
      <Animated.View style={[{ position: "absolute", left: CART_W, top: 0, bottom: 0, flexDirection: "row", alignItems: "center" }, trainStyle]}>
        {/* Litari nga doreza e karrocës te dritarja */}
        <View style={{ width: ROPE, height: 2, borderRadius: 1, backgroundColor: CREAM, opacity: 0.55, alignSelf: "flex-start", marginTop: CART_TOP + 3 }} />
        <Pressable
          onPress={onOpen}
          accessibilityRole="button"
          accessibilityLabel={action}
          style={({ pressed }) => ({
            width: winW,
            height: H - 16,
            borderRadius: 14,
            backgroundColor: CREAM,
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 14,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: "#6E6555", fontSize: 11.5, fontFamily: "Inter_500Medium" }} numberOfLines={1}>
              {added}
            </Text>
            <Text style={{ color: BG, fontSize: 15.5, fontFamily: "Inter_700Bold", marginTop: 1 }} numberOfLines={1} adjustsFontSizeToFit>
              {action}
            </Text>
          </View>
          <Svg width={18} height={18} viewBox="0 0 24 24">
            <Path d="M9 5l7 7-7 7" fill="none" stroke={BG} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>
      </Animated.View>

      <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, top: CART_TOP, width: CART_W, height: CART_H }, cartStyle]}>
        {/* Kutia: fëmijë i karrocës, që të rrijë brenda saj. */}
        <Animated.View style={[{ position: "absolute", left: 9, top: 0, width: 14, height: 12 }, boxStyle]}>
          <Svg width={14} height={12} viewBox="0 0 14 12">
            <Rect x="0.5" y="0.5" width="13" height="11" rx="1.6" fill={BOX} />
            <Path d="M0.5 3.6h13" stroke="#A85A22" strokeWidth={1} />
            <Rect x="5.6" y="0.5" width="2.8" height="11" fill="#E8B07A" />
          </Svg>
        </Animated.View>
        {/* Karroca e kthyer: doreza djathtas, ecën majtas. */}
        <Svg width={CART_W} height={CART_H} viewBox="0 0 34 28" style={{ position: "absolute", transform: [{ scaleX: -1 }] }}>
          <Path d="M7.4 8h22.9l-3 10H8.7Z" fill={CREAM} fillOpacity={0.16} />
          <Path d="M1.5 3.5h4.2l3 14.5h18.6l3-10H7.4" fill="none" stroke={CREAM} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
        {[CART_W - 11.5 - WHEEL / 2, CART_W - 25 - WHEEL / 2].map((left) => (
          <Animated.View key={left} style={[{ position: "absolute", left, top: 23.5 - WHEEL / 2, width: WHEEL, height: WHEEL }, wheelStyle]}>
            <Svg width={WHEEL} height={WHEEL} viewBox="0 0 8 8">
              <Circle cx="4" cy="4" r="2.9" fill={BG} stroke={CREAM} strokeWidth={1.8} />
              <Circle cx="4" cy="1.9" r="0.75" fill={CREAM} />
            </Svg>
          </Animated.View>
        ))}
      </Animated.View>
    </Animated.View>
  );
}
