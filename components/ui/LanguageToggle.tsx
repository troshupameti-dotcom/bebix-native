import { View, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const insets = useSafeAreaInsets();
  const theme = useThemeColors();

  return (
    <View
      pointerEvents="box-none"
      // Djathtas: majtas e mbulonte butonin "mbrapa" te hyrja dhe regjistrimi.
      style={{ position: "absolute", top: insets.top + 8, right: 16, zIndex: 50 }}
    >
      <View
        className="flex-row rounded-full border border-ink/10 bg-cream-soft p-0.5"
        style={{
          // Në të errët pa hije: hija me ngjyrën e tekstit (të çelët) dilte si mjegull gri.
          shadowColor: "#000",
          shadowOpacity: theme.isDark ? 0 : 0.1,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 2 },
          elevation: theme.isDark ? 0 : 4,
        }}
      >
        <Pressable
          onPress={() => setLanguage("sq")}
          className={`rounded-full px-3 py-1.5 ${language === "sq" ? "bg-olive" : ""}`}
        >
          <Text className={`font-bodyMedium text-xs ${language === "sq" ? "text-on-accent" : "text-ink-soft"}`}>SQ</Text>
        </Pressable>
        <Pressable
          onPress={() => setLanguage("en")}
          className={`rounded-full px-3 py-1.5 ${language === "en" ? "bg-olive" : ""}`}
        >
          <Text className={`font-bodyMedium text-xs ${language === "en" ? "text-on-accent" : "text-ink-soft"}`}>EN</Text>
        </Pressable>
      </View>
    </View>
  );
}