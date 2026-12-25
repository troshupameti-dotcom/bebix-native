import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, Share, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Heart } from "lucide-react-native";
import { BackButton } from "@/components/ui/BackButton";
import { Icon } from "@/components/ui/Icon";
import { BABY_NAMES, filterNames, loadSavedNames, saveNames, type BabyName, type NameGender } from "@/lib/parent/babyNames";
import { hasRegionNames } from "@/lib/parent/regionNames";
import { regionName, useRegion } from "@/lib/region/region";
import { haptics } from "@/lib/haptics";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import type { TranslationKey } from "@/lib/i18n/translations";
import { shadows } from "@/lib/shadows";
import { TONES, useTones } from "@/lib/theme/tone";
import { useThemeColors } from "@/lib/theme/useThemeColors";

const GENDERS: { id: NameGender | "all"; label: TranslationKey }[] = [
  { id: "all", label: "names_all" },
  { id: "f", label: "names_girls" },
  { id: "m", label: "names_boys" },
];

type Source = "region" | "sq" | "all";

/** Emra për bebe: nis me emrat e vendit të zgjedhur te Cilësimet, kuptimi, kërkimi (edhe sipas kuptimit: "dritë"), zemra për t'i ruajtur dhe ndarja me familjen. */
export default function BabyNamesScreen() {
  const { t, lang } = useTranslation();
  const tones = useTones();
  const theme = useThemeColors();
  const [gender, setGender] = useState<NameGender | "all">("all");
  const region = useRegion();
  const ownRegion = hasRegionNames(region) ? region : null;
  const [picked, setPicked] = useState<Source>("region");
  const source: Source = picked === "region" && !ownRegion ? "all" : picked;
  const [onlySaved, setOnlySaved] = useState(false);
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    void loadSavedNames().then((v) => alive && setSaved(v));
    return () => {
      alive = false;
    };
  }, []);

  const savedSet = useMemo(() => new Set(saved), [saved]);
  const list = useMemo(
    () => filterNames({ gender, query, albanianOnly: source === "sq", region: source === "region" ? ownRegion : null, saved: onlySaved ? savedSet : null }, lang),
    [gender, query, source, ownRegion, onlySaved, savedSet, lang],
  );

  function toggle(name: string) {
    haptics.select();
    const next = savedSet.has(name) ? saved.filter((n) => n !== name) : [...saved, name];
    setSaved(next);
    void saveNames(next);
  }

  function share() {
    haptics.tap();
    const rows = BABY_NAMES.filter((n) => savedSet.has(n.name)).map((n) => `${n.name}: ${n[lang]}`);
    void Share.share({ message: [t("names_share_title"), "", ...rows].join("\n") });
  }

  const chip = (label: string, on: boolean, onPress: () => void, a11y = label) => (
    <Pressable
      key={label}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ selected: on }}
      className={`justify-center rounded-full px-4 ${on ? "bg-ink" : "bg-surface"}`}
      style={{ minHeight: 44 }}
    >
      <Text className={`font-bodyMedium text-[13.5px] ${on ? "text-cream" : "text-ink"}`}>{label}</Text>
    </Pressable>
  );

  const row = ({ item }: { item: BabyName }) => {
    const on = savedSet.has(item.name);
    const tone = item.gender === "f" ? tones.pink : tones.blue;
    return (
      <View className="mb-2 flex-row items-center rounded-2xl bg-surface pl-4" style={shadows.soft}>
        <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tone.tint }} />
        <View className="ml-3 flex-1 py-3" accessible accessibilityLabel={`${item.name}, ${t(item.gender === "f" ? "names_girl" : "names_boy")}. ${item[lang]}`}>
          <Text className="font-display text-[19px] text-ink">{item.name}</Text>
          <Text className="mt-0.5 font-body text-[13.5px] text-ink-soft">
            {item[lang]}
            {item.origin !== "sq" ? ` · ${t(`names_origin_${item.origin}` as TranslationKey)}` : ""}
          </Text>
        </View>
        <Pressable
          onPress={() => toggle(item.name)}
          accessibilityRole="button"
          accessibilityState={{ selected: on }}
          accessibilityLabel={`${t(on ? "names_unsave" : "names_save")}: ${item.name}`}
          className="items-center justify-center"
          style={{ width: 56, height: 56 }}
        >
          <Heart size={21} color={on ? TONES.pink.tint : theme.inkFaint} fill={on ? TONES.pink.tint : "transparent"} strokeWidth={2} />
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="flex-row items-center gap-3 px-4 pb-3 pt-2">
        <BackButton fallback="/(main)/baby" />
        <Text accessibilityRole="header" className="flex-1 font-display text-xl text-ink">
          {t("names_title")}
        </Text>
        {saved.length ? (
          <Pressable onPress={share} accessibilityRole="button" accessibilityLabel={t("names_share")} className="h-11 w-11 items-center justify-center rounded-full bg-surface">
            <Icon name="share" size={18} color={theme.ink} />
          </Pressable>
        ) : null}
      </View>
      <View className="px-5">
        <View className="flex-row items-center gap-2 rounded-2xl bg-surface px-4" style={{ minHeight: 48 }}>
          <Icon name="search" size={16} color={theme.inkFaint} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("names_search")}
            placeholderTextColor={theme.inkFaint}
            accessibilityLabel={t("names_search")}
            autoCorrect={false}
            className="flex-1 font-body text-[15px] text-ink"
            style={{ minHeight: 48, minWidth: 0 }}
          />
        </View>
        <View className="mb-3 mt-3 flex-row flex-wrap" style={{ gap: 8 }}>
          {GENDERS.map((g) => chip(t(g.label), gender === g.id, () => setGender(g.id)))}
          {chip(`♥ ${saved.length}`, onlySaved, () => setOnlySaved((v) => !v), `${t("names_saved")}: ${saved.length}`)}
        </View>
        <View className="mb-3 flex-row flex-wrap" style={{ gap: 8 }}>
          {ownRegion ? chip(regionName(ownRegion, lang), source === "region", () => setPicked("region")) : null}
          {chip(t("names_albanian"), source === "sq", () => setPicked("sq"))}
          {chip(t("names_all_countries"), source === "all", () => setPicked("all"))}
        </View>
      </View>
      <FlatList
        data={list}
        keyExtractor={(n) => `${n.gender}-${n.name}`}
        renderItem={row}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={14}
        ListEmptyComponent={
          <Text className="mt-6 text-center font-body text-[14px] text-ink-soft">{t(onlySaved && !saved.length ? "names_none_saved" : "names_none")}</Text>
        }
      />
    </SafeAreaView>
  );
}
