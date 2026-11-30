import { useCallback, useEffect, useState, type ComponentType } from "react";
import { Pressable, Text, View } from "react-native";
import { router, useFocusEffect, type Href } from "expo-router";
import { Baby, Camera, Footprints, Luggage, Timer } from "lucide-react-native";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Icon } from "@/components/ui/Icon";
import { FormField } from "@/components/baby/FormField";
import { pregnancyProgress } from "@/lib/age/engine";
import { loadPregnancyWeek, type PregnancyWeek } from "@/lib/parent/pregnancy";
import { EMPTY_BAG, bagProgress, loadBag } from "@/lib/parent/pregnancyTools";
import { bumpPhotos } from "@/lib/baby/bump";
import { formatDobInput, parseDobInput } from "@/lib/babyProfile";
import { saveBabyProfileRemote } from "@/lib/babySync";
import { resolveChildren } from "@/lib/children/resolve";
import { useAppState } from "@/lib/state/AppStateContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useThemeColors } from "@/lib/theme/useThemeColors";
import { shadows } from "@/lib/shadows";
import { haptics } from "@/lib/haptics";

/**
 * Kreu gjatë shtatzënisë: numri i madh i javës, ditët deri në lindje, muaji i pritur dhe tremujorët; përmbajtja e javës
 * kur ekziston (`pregnancy_weeks`, e shkruan Meti; pa të mbetet e qetë); mjetet në rrjetë 2×2; dhe "Bebi lindi": me
 * datëlindjen fëmija kalon vetë te foshnja (infant). Pa karta me ngjyra: ulliri i app-it dhe shumë hapësirë.
 */
export function PregnancyHome({ dueDate, babyName }: { dueDate: string | null; babyName: string | null }) {
  const { t, lang } = useTranslation();
  const theme = useThemeColors();
  const { state, updateProfile } = useAppState();
  const bumpCount = bumpPhotos(state.baby.moments).length;
  const progress = pregnancyProgress(dueDate);
  const [content, setContent] = useState<PregnancyWeek | null>(null);
  const [born, setBorn] = useState(false);
  const [name, setName] = useState(babyName ?? "");
  const [dob, setDob] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const week = progress?.week ?? null;
  const [bag, setBag] = useState(() => bagProgress(EMPTY_BAG));

  // Pas kthimit nga çanta, numri "x nga y" rifreskohet.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void loadBag().then((l) => alive && setBag(bagProgress(l)));
      return () => {
        alive = false;
      };
    }, []),
  );

  useEffect(() => {
    let alive = true;
    if (week != null) void loadPregnancyWeek(week, lang).then((c) => alive && setContent(c));
    return () => {
      alive = false;
    };
  }, [week, lang]);

  async function saveBirth() {
    const birthDate = parseDobInput(dob);
    if (!birthDate) {
      setError(t("children_err_date"));
      return;
    }
    setBusy(true);
    setError(null);
    const [y, m, d] = birthDate.split("-").map(Number);
    const babyNameNext = name.trim() || babyName || null;
    // Profili në telefon menjëherë (kreu kalon te foshnja); serveri pas (pa rrjet: në pritje, dërgohet më vonë).
    updateProfile({ babyName: babyNameNext, babyDob: new Date(y, m - 1, d).toISOString() });
    await saveBabyProfileRemote(babyNameNext, birthDate);
    await resolveChildren({ force: true }).catch(() => {});
    haptics.success();
    setBusy(false);
    setBorn(false);
  }

  if (!progress) return null;
  const monthsOf = t("diary_months_of").split(",");
  const [dueY, dueM] = (dueDate ?? "").split("-").map(Number);
  const dueMonthText = dueY && dueM ? t("preg_due_month", { month: `${monthsOf[dueM - 1]} ${dueY}` }) : null;

  return (
    <View>
      {/* Java: numri i madh, pa kartë me ngjyrë. Lexuesi i ekranit e dëgjon si "Java 20 e shtatzënisë". */}
      <View className="mt-4" accessible accessibilityLabel={t("preg_week", { n: progress.week })}>
        <Text className="font-bodySemibold text-olive" style={{ fontSize: 11.5, letterSpacing: 2 }} maxFontSizeMultiplier={1.4}>
          {t("preg_hero_label")}
        </Text>
        <View className="mt-1 flex-row items-end">
          <Text className="font-display text-ink" style={{ fontSize: 88, lineHeight: 92 }} maxFontSizeMultiplier={1.1}>
            {progress.week}
          </Text>
          {progress.week <= 40 ? (
            <Text className="mb-3 ml-1.5 font-body text-[22px] text-ink-faint" maxFontSizeMultiplier={1.3}>
              / 40
            </Text>
          ) : null}
        </View>
      </View>
      <Text className="font-bodyMedium text-[16px] text-ink">
        {progress.daysLeft > 0 ? t("preg_days_left", { n: progress.daysLeft }) : t("preg_due_now")}
      </Text>
      {dueMonthText ? <Text className="mt-0.5 font-body text-[14px] text-ink-soft">{dueMonthText}</Text> : null}

      <TrimesterBar week={progress.week} />

      <Pressable
        onPress={() => {
          haptics.tap();
          router.push({ pathname: "/(main)/baby/share-card", params: { kind: "pregnancy", n: String(progress.week) } });
        }}
        accessibilityRole="button"
        hitSlop={8}
        className="mt-4 flex-row items-center gap-1.5 self-start"
        style={{ minHeight: 32 }}
      >
        <Icon name="share" size={15} color={theme.olive} />
        <Text className="font-bodySemibold text-[13.5px] text-olive">{t("preg_share")}</Text>
      </Pressable>

      {content ? (
        <View className="mt-5 border-t border-cream-line pt-5">
          <Text className="font-bodySemibold text-[16px] text-ink">{content.title}</Text>
          <Text className="mt-1.5 font-body text-[14.5px] leading-[22px] text-ink-soft">{content.body}</Text>
          {content.ideas.map((idea) => (
            <Text key={idea} className="mt-1 font-body text-[14px] leading-[21px] text-ink">
              {`• ${idea}`}
            </Text>
          ))}
        </View>
      ) : null}

      <Text accessibilityRole="header" className="mt-8 font-bodySemibold text-[15px] text-ink">
        {t("preg_tools_title")}
      </Text>
      {/* Dy për rresht: 48.5% + 48.5% dhe hapësira mes tyre (jo `gap`, që bashkë me gjerësinë kalonte 100%). */}
      <View className="mt-3 flex-row flex-wrap justify-between" style={{ rowGap: 10 }}>
        <ToolCard
          icon={Camera}
          title={t("bump_title")}
          hint={bumpCount > 0 ? t("bump_hint", { n: bumpCount }) : t("bump_hint_empty")}
          href="/(main)/baby/bump"
        />
        <ToolCard icon={Footprints} title={t("preg_kicks_title")} hint={t("preg_kicks_hint")} href="/(main)/baby/kicks" />
        <ToolCard icon={Timer} title={t("preg_contr_title")} hint={t("preg_contr_hint")} href="/(main)/baby/contractions" />
        <ToolCard
          icon={Luggage}
          title={t("preg_bag_title")}
          hint={t("preg_bag_hint", { done: bag.done, total: bag.total })}
          href="/(main)/baby/hospital-bag"
        />
      </View>

      <Pressable
        onPress={() => {
          haptics.tap();
          setBorn(true);
        }}
        accessibilityRole="button"
        className="mt-6 flex-row items-center rounded-2xl border border-cream-line px-4"
        style={{ minHeight: 64 }}
      >
        <Baby size={22} color={theme.ink} strokeWidth={1.8} />
        <View className="ml-3 flex-1 py-3">
          <Text className="font-bodySemibold text-[15px] text-ink">{t("preg_born_title")}</Text>
          <Text className="mt-0.5 font-body text-[12.5px] text-ink-soft">{t("preg_born_hint")}</Text>
        </View>
        <Icon name="chevronRight" size={18} color={theme.inkFaint} />
      </Pressable>

      <BottomSheet visible={born} onClose={() => setBorn(false)}>
        <View className="gap-4 pb-2">
          <Text accessibilityRole="header" className="font-display text-xl text-ink">
            {t("preg_born_title")}
          </Text>
          <FormField label={t("children_name_label")} placeholder={t("children_name_ph")} value={name} onChangeText={setName} autoCapitalize="words" />
          <FormField
            label={t("children_dob_label")}
            placeholder={t("children_dob_ph")}
            value={dob}
            onChangeText={(v) => setDob(formatDobInput(v))}
            keyboardType="number-pad"
            maxLength={10}
          />
          {error ? (
            <Text accessibilityRole="alert" className="font-body text-[13px] text-orange">
              {error}
            </Text>
          ) : null}
          <Pressable
            onPress={saveBirth}
            disabled={busy}
            accessibilityRole="button"
            accessibilityState={{ disabled: busy, busy }}
            className="items-center rounded-2xl bg-olive py-3.5"
            style={{ opacity: busy ? 0.6 : 1 }}
          >
            <Text className="font-bodySemibold text-[15px] text-on-accent">{t("preg_born_save")}</Text>
          </Pressable>
        </View>
      </BottomSheet>
    </View>
  );
}

type IconCmp = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

/** Tremujorët si tri pjesë (javët 1–13, 14–27, 28–40); mbushet deri te java e sotme. */
const TRIMESTERS: { from: number; to: number }[] = [
  { from: 1, to: 13 },
  { from: 14, to: 27 },
  { from: 28, to: 40 },
];

function TrimesterBar({ week }: { week: number }) {
  const { t } = useTranslation();
  const theme = useThemeColors();
  return (
    <View className="mt-5 flex-row" style={{ gap: 6 }}>
      {TRIMESTERS.map((tr, i) => {
        const len = tr.to - tr.from + 1;
        const fill = Math.min(1, Math.max(0, (week - tr.from + 1) / len));
        const current = week >= tr.from && (week <= tr.to || i === TRIMESTERS.length - 1);
        return (
          <View key={tr.from} style={{ flex: len }}>
            <View className="h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: theme.oliveBg }}>
              <View className="h-1.5 rounded-full" style={{ width: `${fill * 100}%`, backgroundColor: theme.olive }} />
            </View>
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              className={`mt-1.5 text-[11.5px] ${current ? "font-bodySemibold text-ink" : "font-body text-ink-faint"}`}
            >
              {t(`preg_trimester_short_${i + 1}` as "preg_trimester_short_1")}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

/** Një mjet në rrjetë 2×2: ikonë me vijë, emri dhe një rresht gjendjeje; pa sfonde me ngjyra. */
function ToolCard({ icon: IconC, title, hint, href }: { icon: IconCmp; title: string; hint: string; href: Href }) {
  const theme = useThemeColors();
  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        router.push(href);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${hint}`}
      style={[shadows.soft, { width: "48.5%", minHeight: 118 }]}
      className="rounded-2xl border border-cream-line bg-surface p-4 active:opacity-80"
    >
      <IconC size={22} color={theme.olive} strokeWidth={1.8} />
      <Text className="mt-3 font-bodySemibold text-[14.5px] leading-5 text-ink">{title}</Text>
      <Text numberOfLines={2} className="mt-1 font-body text-[12.5px] leading-[17px] text-ink-soft">
        {hint}
      </Text>
    </Pressable>
  );
}
