import { Text, View } from "react-native";
import { Pressable } from "@/components/ui/Pressable";
import { Icon } from "@/components/ui/Icon";
import { haptics } from "@/lib/haptics";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { Language } from "@/lib/i18n/translations";
import { isShipCountry, regionsFor } from "@/lib/region/region";
import { SHOP_OPEN } from "@/lib/shop/open";
import { shadows } from "@/lib/shadows";
import { useThemeColors } from "@/lib/theme/useThemeColors";

const LANGUAGES: { code: Language; name: string }[] = [
  { code: "en", name: "English" },
  { code: "sq", name: "Shqip" },
];

/** Dy gjuhët krah për krah, secila me emrin e vet: e gjen edhe kush s'e kupton gjuhën e tanishme. */
export function LanguagePicker({ onPick }: { onPick: (lang: Language) => void }) {
  const { t, language } = useLanguage();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t("language")} className="flex-row rounded-2xl bg-cream-soft p-1">
      {LANGUAGES.map(({ code, name }) => {
        const on = language === code;
        return (
          <Pressable
            key={code}
            onPress={() => {
              haptics.select();
              onPick(code);
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            className={`flex-1 items-center justify-center rounded-xl ${on ? "bg-olive" : ""}`}
            style={{ minHeight: 44 }}
          >
            <Text className={`font-bodySemibold text-[15px] ${on ? "text-on-accent" : "text-ink-soft"}`}>{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function RegionList({ value, onPick }: { value: string | null; onPick: (code: string) => void }) {
  const { t, language } = useLanguage();
  const theme = useThemeColors();
  const regions = regionsFor(language);
  return (
    <View accessibilityRole="radiogroup" className="overflow-hidden rounded-2xl bg-surface" style={shadows.soft}>
      {regions.map((r, i) => {
        const on = r.code === value;
        return (
          <Pressable
            key={r.code}
            onPress={() => {
              haptics.select();
              onPick(r.code);
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            className={`flex-row items-center px-4 ${on ? "bg-olive-bg" : ""}`}
            style={{ minHeight: 52, borderBottomWidth: i === regions.length - 1 ? 0 : 1, borderBottomColor: theme.creamLine }}
          >
            <View className="flex-1 py-2">
              <Text className={`text-[15.5px] text-ink ${on ? "font-bodySemibold" : "font-body"}`}>{r[language]}</Text>
              {SHOP_OPEN && isShipCountry(r.code) ? <Text className="mt-0.5 font-body text-xs text-ink-soft">{t("region_with_shop")}</Text> : null}
            </View>
            {on ? <Icon name="check" size={18} color={theme.olive} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}
