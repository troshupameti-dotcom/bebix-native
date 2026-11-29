import { View, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useThemeColors } from "@/lib/theme/useThemeColors";

type Props = {
  size: number;
  /** 0–1 */
  fraction: number;
  value: number;
  max: number;
  /** "JAVA" / "MUAJI" */
  label: string;
  /** "nga 40" */
  ofText: string;
  a11yLabel: string;
};

/**
 * Rrethi i Mësos: numri i madh në mes, "JAVA" sipër, "nga 40" poshtë, dhe një pikë e bardhë në fund të harkut.
 */
export function ProgressRing({ size, fraction, value, max, label, ofText, a11yLabel }: Props) {
  const theme = useThemeColors();
  const stroke = Math.max(6, Math.round(size * 0.04));
  const dot = stroke * 0.95;
  const r = (size - dot * 2 - 4) / 2;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  const f = Math.min(1, Math.max(0, fraction));
  const angle = -Math.PI / 2 + 2 * Math.PI * f;
  const dotX = c + r * Math.cos(angle);
  const dotY = c + r * Math.sin(angle);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={a11yLabel}
      accessibilityValue={{ min: 0, max, now: value }}
      style={{ width: size, height: size }}
      className="items-center justify-center"
    >
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle cx={c} cy={c} r={r} stroke={theme.oliveBg} strokeWidth={stroke} fill="none" />
        {f > 0 && (
          <Circle
            cx={c}
            cy={c}
            r={r}
            stroke={theme.olive}
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${circ} ${circ}`}
            strokeDashoffset={circ * (1 - f)}
            transform={`rotate(-90 ${c} ${c})`}
          />
        )}
        <Circle cx={dotX} cy={dotY} r={dot} fill={theme.surface} stroke={theme.olive} strokeWidth={Math.max(2, stroke * 0.45)} />
      </Svg>
      <Text maxFontSizeMultiplier={1.3} className="font-bodySemibold text-olive" style={{ fontSize: 11, letterSpacing: 2.5 }}>
        {label}
      </Text>
      <Text
        maxFontSizeMultiplier={1.15}
        className="font-body text-ink"
        style={{ fontSize: Math.round(size * 0.34), lineHeight: Math.round(size * 0.4), includeFontPadding: false }}
      >
        {value}
      </Text>
      <Text maxFontSizeMultiplier={1.3} className="font-body text-ink-faint" style={{ fontSize: 13 }}>
        {ofText}
      </Text>
    </View>
  );
}
