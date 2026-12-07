import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ban, Search, X } from "lucide-react-native";
import { BackButton } from "@/components/ui/BackButton";
import { Chip } from "@/components/stories/StoryParts";
import { FoodAvatar } from "@/components/recipes/FoodParts";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { useTones } from "@/lib/theme/tone";
import { haptics } from "@/lib/haptics";
import { fold } from "@/lib/settings/search";
import { useFoods } from "@/lib/recipes/foods";
import { useFoodBans } from "@/lib/recipes/bans";
import { useRecipeChild } from "@/lib/recipes/useRecipeChild";
import { ALLERGENS } from "@/lib/recipes/types";
import type { TranslationKey } from "@/lib/i18n/translations";

/**
 * "Ushqime të ndaluara": alergjenët dhe ushqimet që i japin alergji fëmijës. Recetat që i përmendin s'dalin askund
 * (filtri është te `useRecipes`). Alergjitë e profilit të bebit janë të ndaluara gjithmonë dhe s'hiqen dot këtu.
 */
export default function FoodBansScreen() {
  const { t } = useTranslation();
  const c = useThemeColors();
  const tones = useTones();
  const foods = useFoods();
  const kid = useRecipeChild();
  const { bans, toggleAllergen, addFood, removeFood } = useFoodBans();
  const [query, setQuery] = useState("");

  const byKey = useMemo(() => new Map(foods.map((f) => [f.foodKey, f])), [foods]);
  const q = fold(query.trim());
  const results = useMemo(
    () => (q ? foods.filter((f) => !bans.foods.includes(f.foodKey) && fold(f.name).includes(q)).slice(0, 12) : []),
    [q, foods, bans.foods],
  );

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top", "left", "right"]}>
      <View className="px-4 pb-1 pt-2">
        <BackButton fallback="/(main)/recipes" />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36, alignItems: "center" }}>
        <View style={{ width: "100%", maxWidth: 760 }}>
          <View className="flex-row items-center" style={{ gap: 10 }}>
            <Ban size={22} color={tones.orange.tint} />
            <Text accessibilityRole="header" className="flex-1 font-display text-[26px] leading-[33px] text-ink">
              {t("bans_title")}
            </Text>
          </View>
          <Text className="mt-1 font-body text-[14px] leading-5 text-ink-soft">{t("bans_intro")}</Text>

          <Text className="mb-2 mt-5 font-bodySemibold text-[12.5px] uppercase tracking-[1px] text-ink-faint">{t("bans_allergens")}</Text>
          <View className="flex-row flex-wrap" style={{ gap: 8 }}>
            {ALLERGENS.map((a) => {
              const fromProfile = kid.allergens.includes(a);
              const on = fromProfile || bans.allergens.includes(a);
              return (
                <Chip
                  key={a}
                  label={t(`recipes_allergen_${a}` as TranslationKey)}
                  selected={on}
                  onPress={() => {
                    if (fromProfile) return;
                    haptics.select();
                    toggleAllergen(a);
                  }}
                />
              );
            })}
          </View>
          {kid.allergens.length ? <Text className="mt-2 font-body text-[12.5px] leading-[18px] text-ink-faint">{t("bans_from_profile")}</Text> : null}

          <Text className="mb-2 mt-6 font-bodySemibold text-[12.5px] uppercase tracking-[1px] text-ink-faint">{t("bans_foods")}</Text>
          <View className="flex-row items-center rounded-2xl border border-cream-line bg-surface px-3.5" style={{ minHeight: 48, gap: 8 }}>
            <Search size={17} color={c.inkFaint} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t("bans_search")}
              placeholderTextColor={c.inkFaint}
              accessibilityLabel={t("bans_search")}
              autoCorrect={false}
              className="flex-1 font-body text-[15px] text-ink"
              style={{ paddingVertical: 10 }}
            />
            {query ? (
              <Pressable onPress={() => setQuery("")} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("close_action")}>
                <X size={17} color={c.inkFaint} />
              </Pressable>
            ) : null}
          </View>
          {q && results.length === 0 ? <Text className="mt-2 font-body text-[13px] text-ink-soft">{t("bans_no_match")}</Text> : null}
          {results.map((f) => (
            <Pressable
              key={f.foodKey}
              onPress={() => {
                haptics.success();
                addFood(f.foodKey);
                setQuery("");
              }}
              accessibilityRole="button"
              accessibilityLabel={`${t("bans_add")}: ${f.name}`}
              className="mt-2 flex-row items-center rounded-2xl border border-cream-line bg-surface px-3 py-2 active:opacity-80"
              style={{ gap: 10 }}
            >
              <FoodAvatar food={f} size={34} />
              <Text className="flex-1 font-bodyMedium text-[14.5px] text-ink">{f.name}</Text>
              <Text className="font-bodySemibold text-[13px]" style={{ color: tones.orange.ink }}>
                {t("bans_add")}
              </Text>
            </Pressable>
          ))}

          <View className="mt-4" style={{ gap: 8 }}>
            {bans.foods.length === 0 ? <Text className="font-body text-[13.5px] text-ink-soft">{t("bans_none")}</Text> : null}
            {bans.foods.map((key) => {
              const f = byKey.get(key);
              return (
                <View key={key} className="flex-row items-center rounded-2xl px-3 py-2" style={{ gap: 10, backgroundColor: tones.orange.tintBg }}>
                  {f ? <FoodAvatar food={f} size={34} /> : <Ban size={20} color={tones.orange.tint} />}
                  <Text className="flex-1 font-bodySemibold text-[14.5px]" style={{ color: tones.orange.ink }}>
                    {f?.name ?? key}
                  </Text>
                  <Pressable
                    onPress={() => {
                      haptics.tap();
                      removeFood(key);
                    }}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`${t("bans_remove")}: ${f?.name ?? key}`}
                    className="h-9 w-9 items-center justify-center rounded-full bg-surface"
                  >
                    <X size={16} color={c.ink} />
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
