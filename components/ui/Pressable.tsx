import { useState } from "react";
import { Pressable as RNPressable, type GestureResponderEvent, type PressableProps } from "react-native";

/**
 * Pressable me `style={({ pressed }) => ...}` që punon edhe në telefon.
 *
 * NativeWind (react-native-css-interop) e mbështjell çdo Pressable dhe e kalon `style` nëpër përpunimin e vet;
 * një funksion humbet aty, ndaj në iPhone/Android butonat mbeteshin pa sfond e pa përmasa (p.sh. rrethi i
 * bardhë i "Luaj" te Modaliteti i natës, Meti 14 dhjetor). Në web s'dukej, sepse aty NativeWind punon ndryshe.
 *
 * - Pa `className`: Pressable-i i react-native pa NativeWind (`cssInterop={false}`), që e thërret vetë funksionin;
 *   shtypja s'kalon nga React-i, ndaj butoni s'dridhet (Meti: "ka pak gliç kur e prek").
 * - Me `className`: gjendja "i shtypur" mbahet këtu dhe NativeWind-it i jepet stil i zakonshëm.
 */
export function Pressable(props: PressableProps & { className?: string }) {
  if (typeof props.style === "function" && !props.className) {
    const direct = { ...props, cssInterop: false } as PressableProps;
    return <RNPressable {...direct} />;
  }
  return <StatefulPressable {...props} />;
}

function StatefulPressable({ style, onPressIn, onPressOut, ...rest }: PressableProps) {
  const [pressed, setPressed] = useState(false);
  const resolved = typeof style === "function" ? style({ pressed }) : style;
  return (
    <RNPressable
      {...rest}
      style={resolved}
      onPressIn={(e: GestureResponderEvent) => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        setPressed(false);
        onPressOut?.(e);
      }}
    />
  );
}
