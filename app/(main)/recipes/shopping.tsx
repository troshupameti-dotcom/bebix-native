import { useEffect, useMemo, useState } from "react";
import { View, Text, ScrollView, Pressable, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Check, Info, Plus, Share2, X } from "lucide-react-native";
import { BackButton } from "@/components/ui/BackButton";
import { CATEGORY_LABEL } from "@/components/recipes/FoodParts";
import { shareToWhatsApp, useDayLabels } from "@/components/recipes/PlanParts";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { useTones } from "@/lib/theme/tone";
import { haptics } from "@/lib/haptics";
import { useRecipes } from "@/lib/recipes/useRecipes";
import { useFoods } from "@/lib/recipes/foods";
import { useMealPlan } from "@/lib/recipes/mealPlan";
import { amountText, batchesFor, isoDay, planUses, shoppingList, shoppingText, slotKey, weekDays, weekStartOf, type ShoppingCategory } from "@/lib/recipes/planner";
import { MEAL_TYPES } from "@/lib/recipes/types";
import type { TranslationKey } from "@/lib/i18n/translations";

const checkedKey = (week: string) => `bebix_shopping_checked_v1:${week}`;
/** "Lista ime": çfarë shkruan vetë prindi (s'varet nga java); ruhet në telefon. */
const OWN_KEY = "bebix_shopping_own_v1";
type OwnItem = { id: string; text: string; done: boolean };

/**
 * "Lista e blerjeve": përbërësit e planit të javës (nga sot e tutje), të bashkuar (2 karota + 3 karota = 5 karota) dhe
 * të ndarë sipas kategorisë. ✓ kur e blen (ruhet në këtë telefon); "Ndaje" e dërgon në WhatsApp pa ato të blerat.
 */
export default function ShoppingListScreen() {
  const { week: weekParam } = useLocalSearchParams<{ week?: string }>();
  const { t } = useTranslation();
  const c = useThemeColors();
  const tones = useTones();
  const labels = useDayLabels();
  const index = useRecipes();
  const foods = useFoods();
  const { plan } = useMealPlan();
  const today = isoDay(new Date());
  const week = /^\d{4}-\d{2}-\d{2}$/.test(String(weekParam ?? "")) ? String(weekParam) : weekStartOf(new Date());
  const days = weekDays(week).filter((d) => d >= today);
  const [bought, setBought] = useState<Set<string>>(new Set());
  const [own, setOwn] = useState<OwnItem[]>([]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(OWN_KEY)
      .then((raw) => {
        const list = raw ? (JSON.parse(raw) as OwnItem[]) : [];
        if (alive && Array.isArray(list)) setOwn(list.filter((i) => i && typeof i.text === "string"));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const saveOwn = (next: OwnItem[]) => {
    setOwn(next);
    void AsyncStorage.setItem(OWN_KEY, JSON.stringify(next)).catch(() => {});
  };
  const addOwn = () => {
    const text = draft.trim();
    if (!text) return;
    haptics.success();
    saveOwn([{ id: `${Date.now()}-${own.length}`, text, done: false }, ...own]);
    setDraft("");
  };
  const ownLeft = own.filter((i) => !i.done);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(checkedKey(week))
      .then((raw) => {
        if (alive && raw) setBought(new Set(JSON.parse(raw) as string[]));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [week]);

  const lookup = useMemo(() => new Map(index.recipes.map((r) => [r.slug, r])), [index.recipes]);
  const keys = days.flatMap((d) => MEAL_TYPES.map((m) => slotKey(d, m)));
  const uses = planUses(plan, keys, (s) => lookup.get(s));
  const groups = shoppingList(uses, foods);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const left = groups.reduce((n, g) => n + g.items.filter((i) => !bought.has(i.key)).length, 0);
  const cookedOnce = uses.some((u) => batchesFor(u.recipe, u.count) < u.count);
  const label = (cat: ShoppingCategory) => (cat === "other" ? t("shop_list_other") : t(CATEGORY_LABEL[cat] as TranslationKey));

  const toggle = (key: string) => {
    haptics.select();
    setBought((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      void AsyncStorage.setItem(checkedKey(week), JSON.stringify([...next])).catch(() => {});
      return next;
    });
  };

  const share = () => {
    const mine = ownLeft.length ? `${t("shop_own_title")}\n${ownLeft.map((i) => `• ${i.text}`).join("\n")}\n\n` : "";
    const fromPlan = total ? shoppingText(groups, `🛒 ${t("shop_list_title")} · ${labels.range(week)}`, label, t("recipes_optional"), bought) : `🛒 ${t("shop_list_title")}`;
    void shareToWhatsApp(total ? `${mine}${fromPlan}` : `${fromPlan}\n\n${mine}`.trim());
  };

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top", "left", "right"]}>
      <View className="px-4 pb-1 pt-2">
        <BackButton fallback="/(main)/recipes/plan" />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36, alignItems: "center" }}>
        <View style={{ width: "100%", maxWidth: 760 }}>
          <Text accessibilityRole="header" className="font-display text-[26px] leading-[32px] text-ink">
            {t("shop_list_title")}
          </Text>
          <Text className="mt-1 font-body text-[14px] leading-5 text-ink-soft">
            {labels.range(week)} · {total ? t("shop_list_count", { left, total }) : t("shop_list_sub")}
          </Text>

          {total || ownLeft.length ? (
            <Pressable onPress={share} accessibilityRole="button" className="mt-4 flex-row items-center justify-center rounded-full bg-ink active:opacity-80" style={{ minHeight: 46, gap: 8 }}>
              <Share2 size={16} color={c.cream} />
              <Text className="font-bodySemibold text-[14.5px] text-cream">{t("shop_list_share")}</Text>
            </Pressable>
          ) : null}

          {/* "Lista ime": çfarë shkruan vetë (Meti, 7 dhjetor). */}
          <Text className="mb-2 mt-6 font-bodySemibold text-[17px] text-ink" accessibilityRole="header">
            {t("shop_own_title")}
          </Text>
          <View className="flex-row items-center rounded-2xl border border-cream-line bg-surface pl-3.5" style={{ minHeight: 48 }}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={addOwn}
              returnKeyType="done"
              blurOnSubmit={false}
              placeholder={t("shop_own_placeholder")}
              placeholderTextColor={c.inkFaint}
              accessibilityLabel={t("shop_own_placeholder")}
              className="flex-1 font-body text-[15px] text-ink"
              style={{ paddingVertical: 10 }}
            />
            <Pressable onPress={addOwn} disabled={!draft.trim()} accessibilityRole="button" accessibilityLabel={t("shop_own_add")} className="h-12 w-12 items-center justify-center" style={{ opacity: draft.trim() ? 1 : 0.35 }}>
              <Plus size={20} color={c.ink} />
            </Pressable>
          </View>
          {own.length === 0 ? <Text className="mt-2 font-body text-[13px] text-ink-faint">{t("shop_own_empty")}</Text> : null}
          {own.map((item) => (
            <View key={item.id} className="flex-row items-center border-b border-cream-line" style={{ minHeight: 50 }}>
              <Pressable
                onPress={() => {
                  haptics.select();
                  saveOwn(own.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i)));
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.done }}
                accessibilityLabel={item.text}
                className="flex-1 flex-row items-center py-3 active:opacity-70"
                style={{ gap: 12 }}
              >
                <View className="h-6 w-6 items-center justify-center rounded-md" style={{ borderWidth: item.done ? 0 : 1.5, borderColor: c.inkFaint, backgroundColor: item.done ? tones.green.tint : "transparent" }}>
                  {item.done ? <Check size={15} color="#fff" strokeWidth={3} /> : null}
                </View>
                <Text className={`flex-1 font-bodyMedium text-[15px] ${item.done ? "text-ink-faint line-through" : "text-ink"}`}>{item.text}</Text>
              </Pressable>
              <Pressable onPress={() => saveOwn(own.filter((i) => i.id !== item.id))} hitSlop={8} accessibilityRole="button" accessibilityLabel={`${t("delete_action")}: ${item.text}`} className="h-10 w-10 items-center justify-center">
                <X size={16} color={c.inkFaint} />
              </Pressable>
            </View>
          ))}
          {own.some((i) => i.done) ? (
            <Pressable onPress={() => saveOwn(ownLeft)} accessibilityRole="button" className="mt-2 self-start py-2">
              <Text className="font-bodyMedium text-[13px] text-ink-soft">{t("shop_own_clear_done")}</Text>
            </Pressable>
          ) : null}

          {/* Nga plani i javës, ashtu siç janë. */}
          <Text className="mb-1 mt-7 font-bodySemibold text-[17px] text-ink" accessibilityRole="header">
            {t("shop_from_plan")}
          </Text>
          {total ? null : (
            <View className="mt-5 rounded-3xl border border-cream-line bg-surface p-5">
              <Text className="font-bodySemibold text-[15.5px] text-ink">{t("shop_list_empty_title")}</Text>
              <Text className="mt-1 font-body text-[14px] leading-5 text-ink-soft">{t("shop_list_empty")}</Text>
              <Pressable onPress={() => router.replace("/(main)/recipes/plan")} accessibilityRole="button" className="mt-4 self-start justify-center rounded-full bg-ink px-5" style={{ minHeight: 44 }}>
                <Text className="font-bodyMedium text-[13.5px] text-cream">{t("plan_title")}</Text>
              </Pressable>
            </View>
          )}

          {groups.map((g) => (
            <View key={g.category} className="mt-5">
              <Text className="mb-1 font-bodySemibold text-[13px] uppercase tracking-[1px] text-ink-faint" accessibilityRole="header">
                {label(g.category)}
              </Text>
              {g.items.map((item) => {
                const done = bought.has(item.key);
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => toggle(item.key)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: done }}
                    accessibilityLabel={`${item.name}, ${amountText(item)}`}
                    className="flex-row items-center border-b border-cream-line py-3 active:opacity-70"
                    style={{ gap: 12, minHeight: 52 }}
                  >
                    <View
                      className="h-6 w-6 items-center justify-center rounded-md"
                      style={{ borderWidth: done ? 0 : 1.5, borderColor: c.inkFaint, backgroundColor: done ? tones.green.tint : "transparent" }}
                    >
                      {done ? <Check size={15} color="#fff" strokeWidth={3} /> : null}
                    </View>
                    <View className="flex-1">
                      <Text className={`font-bodyMedium text-[15.5px] ${done ? "text-ink-faint line-through" : "text-ink"}`}>
                        {item.name}
                        {item.optional ? <Text className="font-body text-ink-faint">{` (${t("recipes_optional")})`}</Text> : null}
                      </Text>
                      <Text numberOfLines={1} className="mt-0.5 font-body text-[12px] text-ink-faint">
                        {item.recipes.join(" · ")}
                      </Text>
                    </View>
                    <Text className={`font-bodySemibold text-[14px] ${done ? "text-ink-faint" : "text-ink"}`}>{amountText(item)}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}

          {total ? (
            <View className="mt-6 flex-row" style={{ gap: 8 }}>
              <Info size={14} color={c.inkFaint} style={{ marginTop: 2 }} />
              <Text className="flex-1 font-body text-[12.5px] leading-[18px] text-ink-faint">
                {cookedOnce ? `${t("shop_list_batches")} ` : ""}
                {t("shop_list_note")}
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
