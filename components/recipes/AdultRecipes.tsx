import { useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, RefreshControl } from "react-native";
import { router } from "expo-router";
import { Info } from "lucide-react-native";
import { Chip } from "@/components/stories/StoryParts";
import { RecipeRow } from "@/components/recipes/RecipeParts";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { haptics } from "@/lib/haptics";
import { useRecipes } from "@/lib/recipes/useRecipes";
import { useRecipeFavorites } from "@/lib/recipes/favorites";
import type { ForWhom } from "@/lib/recipes/types";

type Audience = "pregnancy" | "preconception";

/**
 * Recetat për të rriturit te skeda "Ushqim": për shtatzënën, ose për çiftin që provon për fëmijë (për gruan, për
 * burrin, ose për të dy). Vijnë vetëm nga baza dhe vetëm kur janë publikuar (pasi i ka kontrolluar nutricionistja);
 * deri atëherë del një mesazh i qetë. Recetat e bebit mbeten një prekje larg.
 */
export function AdultRecipes({ audience, onShowBaby, padH }: { audience: Audience; onShowBaby: () => void; padH: number }) {
  const { t } = useTranslation();
  const c = useThemeColors();
  const index = useRecipes(audience);
  const favs = useRecipeFavorites();
  const [who, setWho] = useState<ForWhom | null>(null);

  const list = useMemo(
    () => (audience === "preconception" && who ? index.recipes.filter((r) => r.forWhom.length === 0 || r.forWhom.includes(who)) : index.recipes),
    [index.recipes, audience, who],
  );
  const favoriteSet = useMemo(() => new Set(favs.favorites), [favs.favorites]);
  const open = (slug: string) => {
    haptics.tap();
    router.push({ pathname: "/(main)/recipes/[slug]", params: { slug } });
  };

  return (
    <ScrollView
      contentContainerStyle={{ paddingHorizontal: padH, paddingTop: 8, paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={index.refreshing} onRefresh={index.refresh} tintColor={c.olive} colors={[c.olive]} progressBackgroundColor={c.surface} />}
    >
      <Text accessibilityRole="header" className="font-display text-[24px] leading-[30px] text-ink">
        {audience === "pregnancy" ? t("adult_preg_title") : t("adult_pre_title")}
      </Text>
      <Text className="mt-1.5 font-body text-[14.5px] leading-[21px] text-ink-soft">
        {audience === "pregnancy" ? t("adult_preg_sub") : t("adult_pre_sub")}
      </Text>

      {audience === "preconception" ? (
        <View className="mt-4 flex-row flex-wrap" style={{ gap: 8 }}>
          <Chip label={t("adult_for_both")} selected={!who} onPress={() => setWho(null)} />
          <Chip label={t("adult_for_woman")} selected={who === "woman"} onPress={() => setWho(who === "woman" ? null : "woman")} />
          <Chip label={t("adult_for_man")} selected={who === "man"} onPress={() => setWho(who === "man" ? null : "man")} />
        </View>
      ) : null}

      <View className="mt-5">
        {list.length === 0 ? (
          <Text className="py-6 text-center font-body text-[14.5px] leading-[21px] text-ink-faint">{t("adult_empty")}</Text>
        ) : (
          list.map((r) => <RecipeRow key={r.slug} recipe={r} favorite={favoriteSet.has(r.slug)} conflicts={[]} onPress={open} />)
        )}
      </View>

      <View className="mt-2 flex-row" style={{ gap: 8 }}>
        <Info size={14} color={c.inkFaint} style={{ marginTop: 2 }} />
        <Text className="flex-1 font-body text-[12.5px] leading-[18px] text-ink-faint">{t("adult_note")}</Text>
      </View>

      <Pressable
        onPress={() => {
          haptics.tap();
          onShowBaby();
        }}
        accessibilityRole="button"
        className="mt-6 items-center justify-center rounded-full border border-cream-line"
        style={{ minHeight: 48 }}
      >
        <Text className="font-bodySemibold text-[14.5px] text-ink">{t("adult_show_baby")}</Text>
      </Pressable>
    </ScrollView>
  );
}
