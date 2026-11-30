import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { TONES, useTone } from "@/lib/theme/tone";
import { Icon } from "@/components/ui/Icon";
import { BackButton } from "@/components/ui/BackButton";
import type { LearnLang, LearnVerdict } from "@/lib/learn/types";
import type { LearnDataStatus } from "@/lib/learn/useLearnData";

/**
 * Pjesët e përbashkëta të ekraneve të "Mëso" (kreu, lista, artikulli, rreziku), që të kenë të njëjtën pamje.
 * Asnjë tekst mjekësor këtu: vetëm etiketat e UI-së nga përkthimet.
 */

/** Gjuha e përmbajtjes: anglisht kur app-i është në anglisht, përndryshe shqip. */
export function useLearnLang(): LearnLang {
  const { lang } = useTranslation();
  return lang === "en" ? "en" : "sq";
}

/** Rreshti sipër me butonin e kthimit (pa link të vjetër, kthehet te Komuniteti). */
export function LearnTopBar() {
  return (
    <View className="flex-row items-center px-5 pt-2 pb-2">
      <BackButton fallback="/(main)/community" />
    </View>
  );
}

/** Butoni kryesor (ulliri, i rrumbullakët, të paktën 48 pt). */
export function PrimaryButton({
  label,
  onPress,
  chevron = false,
  disabled = false,
  className = "mt-5 px-10",
}: {
  label: string;
  onPress: () => void;
  chevron?: boolean;
  disabled?: boolean;
  /** Vetëm hapësira (p.sh. "mt-8"). */
  className?: string;
}) {
  const theme = useThemeColors();
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      className={`${className} flex-row rounded-full bg-olive items-center justify-center active:opacity-80`}
      style={{ minHeight: 48, opacity: disabled ? 0.45 : 1 }}
    >
      <Text className="font-bodySemibold text-[15px] text-on-accent">{label}</Text>
      {chevron ? (
        <View className="ml-1">
          <Icon name="chevronRight" size={16} color={theme.onAccent} />
        </View>
      ) : null}
    </Pressable>
  );
}

/** Etiketë e vogël me shkronja të mëdha ("MIT APO FAKT", "PSE"). */
export function SmallCaps({ label, color }: { label: string; color?: string }) {
  const theme = useThemeColors();
  return (
    <Text maxFontSizeMultiplier={1.4} className="font-bodySemibold" style={{ fontSize: 11.5, letterSpacing: 2, color: color ?? theme.olive }}>
      {label}
    </Text>
  );
}

/** Gjendja pa të dhëna: rrotullimi gjatë ngarkimit, ose "S'u ngarkua" me "Provo prapë". */
export function LearnLoadState({ status, onRetry }: { status: LearnDataStatus; onRetry: () => void }) {
  const { t } = useTranslation();
  const theme = useThemeColors();
  if (status === "loading") return <ActivityIndicator className="mt-8" color={theme.olive} />;
  if (status !== "error") return null;
  return (
    <View className="items-center mt-8">
      <Text className="font-body text-[15px] text-ink-soft text-center">{t("learn_load_failed")}</Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        className="mt-3 px-6 rounded-full border border-cream-line bg-surface items-center justify-center"
        style={{ minHeight: 44 }}
      >
        <Text className="font-bodySemibold text-sm text-ink">{t("learn_retry")}</Text>
      </Pressable>
    </View>
  );
}

/** Shënimi kur shfaqet kopja e ruajtur, pa internet. */
export function StaleNote({ stale }: { stale: boolean }) {
  const { t } = useTranslation();
  if (!stale) return null;
  return <Text className="font-body text-xs text-ink-faint text-center mt-4">{t("learn_offline_copy")}</Text>;
}

/** MIT në të kuqe, FAKT në jeshile (nuk kemi ton të gjelbër-blu në app). */
const VERDICT_TONE = { mit: TONES.orange, fakt: TONES.green } as const;

/** Çelësi MIT | FAKT vetëm për lexim: ana që përputhet mbushet me ngjyrë. */
export function VerdictSwitch({ verdict }: { verdict: LearnVerdict }) {
  const { t } = useTranslation();
  return (
    <View
      accessible
      accessibilityLabel={verdict === "mit" ? t("learn_verdict_a11y_myth") : t("learn_verdict_a11y_fact")}
      className="flex-row rounded-full bg-cream-soft p-1"
      style={{ minHeight: 52 }}
    >
      {(["mit", "fakt"] as const).map((v) => {
        const on = v === verdict;
        return (
          <View
            key={v}
            className="flex-1 rounded-full items-center justify-center"
            // Ngjyra e plotë e tonit (jo ajo e zbardhur e temës së errët), që teksti i bardhë të lexohet në të dyja temat.
            style={on ? { backgroundColor: VERDICT_TONE[v].tint } : undefined}
          >
            <Text
              maxFontSizeMultiplier={1.4}
              className={`font-bodySemibold ${on ? "" : "text-ink-faint"}`}
              style={[{ fontSize: 15, letterSpacing: 2 }, on ? { color: "#FFFFFF" } : null]}
            >
              {v === "mit" ? t("learn_verdict_myth") : t("learn_verdict_fact")}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

/** Etiketa e vogël MIT / FAKT në listë. */
export function VerdictTag({ verdict }: { verdict: LearnVerdict }) {
  const { t } = useTranslation();
  const tone = useTone(VERDICT_TONE[verdict]);
  return (
    <View className="self-start rounded-full px-2.5 py-0.5" style={{ backgroundColor: tone.tintBg }}>
      <Text maxFontSizeMultiplier={1.4} className="font-bodySemibold" style={{ fontSize: 11, letterSpacing: 1.5, color: tone.tint }}>
        {verdict === "mit" ? t("learn_verdict_myth") : t("learn_verdict_fact")}
      </Text>
    </View>
  );
}

/** "Informim i përgjithshëm, jo këshillë mjekësore." */
export function Disclaimer() {
  const { t } = useTranslation();
  return <Text className="font-body text-xs leading-[18px] text-ink-faint text-center mt-8">{t("learn_disclaimer")}</Text>;
}
