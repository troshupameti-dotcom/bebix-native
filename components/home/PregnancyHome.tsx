import { useCallback, useEffect, useMemo, useState, type ComponentType } from "react";
import { Pressable, Text, View } from "react-native";
import { router, useFocusEffect, type Href } from "expo-router";
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Baby, BookOpen, CalendarHeart, Camera, ChevronRight, Footprints, Heart, Luggage, Share2, Stethoscope, Timer } from "lucide-react-native";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { FormField } from "@/components/baby/FormField";
import { pregnancyProgress } from "@/lib/age/engine";
import { loadPregnancyWeek, type PregnancyWeek } from "@/lib/parent/pregnancy";
import {
  EMPTY_BAG, KICK_GOAL, activeContraction, bagProgress, kickMinutes, loadBag, loadContractions, loadKicks, summarizeContractions,
  type Contraction, type KickState,
} from "@/lib/parent/pregnancyTools";
import { bumpPhotos } from "@/lib/baby/bump";
import { noteBirthMarked } from "@/lib/baby/birthConfirm";
import { formatDobInput, parseDobInput } from "@/lib/babyProfile";
import { saveBabyProfileRemote } from "@/lib/babySync";
import { resolveChildren } from "@/lib/children/resolve";
import { useAppState } from "@/lib/state/AppStateContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { TONES, useTones, type ThemedTone } from "@/lib/theme/tone";
import { shadows } from "@/lib/shadows";
import { haptics } from "@/lib/haptics";

type ToolKey = "bump" | "kicks" | "contractions" | "bag";
type IconCmp = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const TOOL: Record<ToolKey, { icon: IconCmp; tone: keyof typeof TONES; href: Href }> = {
  bump: { icon: Camera, tone: "orange", href: "/(main)/baby/bump" },
  kicks: { icon: Footprints, tone: "pink", href: "/(main)/baby/kicks" },
  contractions: { icon: Timer, tone: "purple", href: "/(main)/baby/contractions" },
  bag: { icon: Luggage, tone: "green", href: "/(main)/baby/hospital-bag" },
};

/** Radha e mjeteve sipas tremujorit: më herët barku dhe çanta; në fund lëvizjet dhe kontraksionet. */
export function toolOrder(week: number): ToolKey[] {
  if (week >= 28) return ["contractions", "kicks", "bag", "bump"];
  if (week >= 14) return ["bump", "kicks", "bag", "contractions"];
  return ["bump", "bag", "kicks", "contractions"];
}

const sameDay = (iso: string, now: Date) => {
  const d = new Date(iso);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
};

/**
 * Kreu gjatë shtatzënisë: karta e javës me ngjyrë (numri i madh, rrethi me ditët e mbetura, muaji i pritur, tremujorët),
 * "Sot për ty" (mjeti që vlen më shumë këtë javë), mjetet me ngjyrat e tyre dhe gjendjen e vërtetë (sa gati, herën e
 * fundit, po mat tani), përmbajtja e javës kur ekziston (`pregnancy_weeks`, e shkruan Meti), dhe "Bebi lindi": me
 * datëlindjen fëmija kalon vetë te foshnja (infant). Ngjyrat vijnë nga tonet e app-it, edhe në temën e errët.
 */
export function PregnancyHome({ dueDate, babyName }: { dueDate: string | null; babyName: string | null }) {
  const { t, lang } = useTranslation();
  const tones = useTones();
  const { state, updateProfile } = useAppState();
  const progress = pregnancyProgress(dueDate);
  const [content, setContent] = useState<PregnancyWeek | null>(null);
  const [born, setBorn] = useState(false);
  const [name, setName] = useState(babyName ?? "");
  const [dob, setDob] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const week = progress?.week ?? null;
  const [bag, setBag] = useState(() => bagProgress(EMPTY_BAG));
  const [kicks, setKicks] = useState<KickState | null>(null);
  const [contractions, setContractions] = useState<Contraction[]>([]);

  // Pas kthimit nga një mjet, gjendja e kartave rifreskohet (çanta, lëvizjet, kontraksionet).
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void loadBag().then((l) => alive && setBag(bagProgress(l)));
      void loadKicks().then((k) => alive && setKicks(k));
      void loadContractions().then((c) => alive && setContractions(c));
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

  const bumps = useMemo(() => bumpPhotos(state.baby.moments), [state.baby.moments]);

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
    // Kreu i bebit pyet "A lindi vërtet?" me mundësinë për t'u kthyer te shtatzënia.
    void noteBirthMarked(birthDate);
    await saveBabyProfileRemote(babyNameNext, birthDate);
    await resolveChildren({ force: true }).catch(() => {});
    haptics.success();
    setBusy(false);
    setBorn(false);
  }

  if (!progress) return null;
  const now = new Date();
  const monthsOf = t("diary_months_of").split(",");
  const [dueY, dueM] = (dueDate ?? "").split("-").map(Number);
  const dueMonthText = dueY && dueM ? t("preg_due_month", { month: `${monthsOf[dueM - 1]} ${dueY}` }) : null;
  const trimester = progress.week <= 13 ? 1 : progress.week <= 27 ? 2 : 3;

  // ---- Gjendja e çdo mjeti, me fjalë ----
  const bumpThisWeek = bumps.some((b) => b.week === progress.week);
  const running = activeContraction(contractions);
  const lastHour = summarizeContractions(contractions, now);
  const lastKicks = kicks?.history[0] ?? null;
  const kicksToday = !!kicks?.current || (!!lastKicks && sameDay(lastKicks.startedAt, now));
  const status: Record<ToolKey, string> = {
    bump: bumps.length
      ? bumpThisWeek
        ? t("bump_hint_week_done", { n: bumps.length, w: progress.week })
        : t("bump_hint_week_todo", { n: bumps.length, w: progress.week })
      : t("bump_hint_empty"),
    kicks: kicks?.current
      ? t("preg_kicks_current", { n: kicks.current.kicks.length, goal: KICK_GOAL })
      : lastKicks
        ? t("preg_kicks_last", { n: lastKicks.kicks.length, m: kickMinutes(lastKicks) })
        : t("preg_kicks_hint"),
    contractions: running
      ? t("preg_contr_running_short")
      : lastHour.count > 0
        ? t("preg_contr_last_hour", { n: lastHour.count })
        : t("preg_contr_hint2"),
    bag: t("preg_bag_hint", { done: bag.done, total: bag.total }),
  };
  const toolTitle: Record<ToolKey, string> = {
    bump: t("bump_title"),
    kicks: t("preg_kicks_title"),
    contractions: t("preg_contr_title"),
    bag: t("preg_bag_title"),
  };

  // ---- "Sot për ty": një mjet, ai që vlen më shumë tani ----
  let today: { key: ToolKey; title: string; sub: string } | null = null;
  if (running) today = { key: "contractions", title: t("preg_today_contr_active"), sub: t("preg_today_contr_sub") };
  else if (progress.week >= 37 && bag.done < bag.total) today = { key: "bag", title: t("preg_today_bag"), sub: status.bag };
  else if (progress.week >= 28 && !kicksToday) today = { key: "kicks", title: t("preg_today_kicks"), sub: t("preg_today_kicks_sub") };
  else if (!bumpThisWeek) today = { key: "bump", title: t("preg_today_bump", { n: progress.week }), sub: t("preg_today_bump_sub") };
  else if (bag.done === 0) today = { key: "bag", title: t("preg_today_bag"), sub: status.bag };

  const open = (href: Href) => {
    haptics.tap();
    router.push(href);
  };
  const bornSoon = progress.week >= 36;

  return (
    <View>
      <WeekHero
        week={progress.week}
        daysLeft={progress.daysLeft}
        dueMonthText={dueMonthText}
        trimester={trimester}
        onShare={() => open({ pathname: "/(main)/baby/share-card", params: { kind: "pregnancy", n: String(progress.week) } })}
        onLearn={() => open({ pathname: "/(main)/community", params: { tab: "learn", at: String(Date.now()) } })}
      />

      {today ? <TodayCard toolKey={today.key} title={today.title} sub={today.sub} onPress={() => open(TOOL[today.key].href)} /> : null}

      {content ? (
        <View className="mt-4 rounded-3xl p-5" style={{ backgroundColor: tones.amber.tintBg }}>
          <Text className="font-bodySemibold text-[16px]" style={{ color: tones.ink }}>
            {content.title}
          </Text>
          <Text className="mt-1.5 font-body text-[14.5px] leading-[22px]" style={{ color: tones.inkSoft }}>
            {content.body}
          </Text>
          {content.ideas.map((idea) => (
            <Text key={idea} className="mt-1 font-body text-[14px] leading-[21px]" style={{ color: tones.ink }}>
              {`• ${idea}`}
            </Text>
          ))}
        </View>
      ) : null}

      <Text accessibilityRole="header" className="mt-7 font-bodySemibold text-[15px] text-ink">
        {t("preg_tools_title")}
      </Text>
      {/* Dy për rresht: 48.5% + 48.5% dhe hapësira mes tyre (jo `gap`, që bashkë me gjerësinë kalonte 100%). */}
      <View className="mt-3 flex-row flex-wrap justify-between" style={{ rowGap: 10 }}>
        {toolOrder(progress.week).map((key) => (
          <ToolTile
            key={key}
            toolKey={key}
            title={toolTitle[key]}
            status={status[key]}
            progress={key === "bag" && bag.total ? bag.done / bag.total : null}
            live={(key === "contractions" && !!running) || (key === "kicks" && !!kicks?.current)}
            onPress={() => open(TOOL[key].href)}
          />
        ))}
      </View>

      {/* Vizita dhe emrat: s'kanë gjendje për të matur, ndaj rrinë si dy rreshta nën mjetet. */}
      {(
        [
          { icon: Stethoscope, tone: tones.green, title: t("visit_title"), sub: t("visit_hint"), href: "/(main)/baby/doctor-visit" },
          { icon: Heart, tone: tones.pink, title: t("names_title"), sub: t("names_hint"), href: "/(main)/baby/names" },
        ] as const
      ).map((r) => (
        <Pressable
          key={r.href}
          onPress={() => open(r.href)}
          accessibilityRole="button"
          className="mt-2.5 flex-row items-center rounded-2xl bg-surface px-4 active:opacity-80"
          style={[shadows.soft, { minHeight: 64 }]}
        >
          <View className="h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: r.tone.tintBg }}>
            <r.icon size={19} color={r.tone.tint} strokeWidth={2.2} />
          </View>
          <View className="ml-3 flex-1 py-3">
            <Text className="font-bodySemibold text-[15px]" style={{ color: tones.ink }}>
              {r.title}
            </Text>
            <Text className="mt-0.5 font-body text-[12.5px]" style={{ color: tones.inkSoft }}>
              {r.sub}
            </Text>
          </View>
          <ChevronRight size={18} color={tones.inkSoft} />
        </Pressable>
      ))}

      <Pressable
        onPress={() => {
          haptics.tap();
          setBorn(true);
        }}
        accessibilityRole="button"
        className="mt-5 flex-row items-center rounded-2xl px-4"
        style={[
          { minHeight: 64 },
          bornSoon ? { backgroundColor: tones.blue.tintBg } : { borderWidth: 1, borderColor: tones.blue.tintBg },
        ]}
      >
        <View className="h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: bornSoon ? tones.blue.chip : tones.blue.tintBg }}>
          <Baby size={20} color={tones.blue.tint} strokeWidth={2} />
        </View>
        <View className="ml-3 flex-1 py-3">
          <Text className="font-bodySemibold text-[15px]" style={{ color: tones.ink }}>
            {t("preg_born_title")}
          </Text>
          <Text className="mt-0.5 font-body text-[12.5px]" style={{ color: tones.inkSoft }}>
            {t("preg_born_hint")}
          </Text>
        </View>
        <ChevronRight size={18} color={tones.blue.tint} />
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

/** Tremujorët si tri pjesë (javët 1–13, 14–27, 28–40); mbushet deri te java e sotme. */
const TRIMESTERS: { from: number; to: number }[] = [
  { from: 1, to: 13 },
  { from: 14, to: 27 },
  { from: 28, to: 40 },
];

/**
 * Karta e javës: gradient rozë → pjeshkë (në temën e errët, të njëjtat tone të errësuara), numri i madh i javës,
 * rrethi me ditët e mbetura, muaji i pritur, tremujorët dhe dy veprime: ndaj javën, lexo për javën te "Mëso".
 */
function WeekHero({
  week,
  daysLeft,
  dueMonthText,
  trimester,
  onShare,
  onLearn,
}: {
  week: number;
  daysLeft: number;
  dueMonthText: string | null;
  trimester: 1 | 2 | 3;
  onShare: () => void;
  onLearn: () => void;
}) {
  const { t } = useTranslation();
  const tones = useTones();
  const pink = tones.pink;
  const [box, setBox] = useState({ w: 0, h: 0 });

  return (
    <View
      className="mt-3 overflow-hidden rounded-[28px] p-5"
      style={[shadows.soft, { backgroundColor: pink.tintBg }]}
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {box.w > 0 ? (
        <Svg width={box.w} height={box.h} style={{ position: "absolute", left: 0, top: 0 }} pointerEvents="none">
          <Defs>
            <LinearGradient id="pregHero" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={pink.tintBg} />
              <Stop offset="1" stopColor={tones.amber.tintBg} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={box.w} height={box.h} fill="url(#pregHero)" />
          {/* dy rrathë të butë si dekor */}
          <Circle cx={box.w - 24} cy={18} r={78} fill={pink.tint} opacity={0.07} />
          <Circle cx={box.w - 90} cy={box.h + 10} r={64} fill={tones.amber.tint} opacity={0.08} />
        </Svg>
      ) : null}

      <View className="flex-row items-center">
        <View className="flex-1" accessible accessibilityLabel={t("preg_week", { n: week })}>
          <Text className="font-bodySemibold" style={{ fontSize: 11.5, letterSpacing: 2, color: pink.tint }} maxFontSizeMultiplier={1.4}>
            {t("preg_hero_label")}
          </Text>
          <View className="mt-0.5 flex-row items-end">
            <Text className="font-display" style={{ fontSize: 84, lineHeight: 90, color: pink.tint }} maxFontSizeMultiplier={1.1}>
              {week}
            </Text>
            {week <= 40 ? (
              <Text className="mb-3 ml-1.5 font-body text-[22px]" style={{ color: tones.inkSoft }} maxFontSizeMultiplier={1.3}>
                / 40
              </Text>
            ) : null}
          </View>
        </View>
        <DaysRing week={week} daysLeft={daysLeft} tone={pink} />
      </View>

      <Text className="mt-1 font-bodySemibold text-[16px]" style={{ color: tones.ink }}>
        {daysLeft > 0 ? t("preg_days_left", { n: daysLeft }) : t("preg_due_now")}
      </Text>
      {dueMonthText ? (
        <View className="mt-1 flex-row items-center" style={{ gap: 6 }}>
          <CalendarHeart size={15} color={pink.tint} strokeWidth={2} />
          <Text className="font-body text-[14px]" style={{ color: tones.inkSoft }}>
            {dueMonthText}
          </Text>
        </View>
      ) : null}

      {/* Tremujorët: tri pjesë, e sotmja me emër të theksuar. */}
      <View className="mt-4 flex-row" style={{ gap: 6 }}>
        {TRIMESTERS.map((tr, i) => {
          const len = tr.to - tr.from + 1;
          const fill = Math.min(1, Math.max(0, (week - tr.from + 1) / len));
          const current = i + 1 === trimester;
          return (
            <View key={tr.from} style={{ flex: len }}>
              <View className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: pink.chip }}>
                <View className="h-2 rounded-full" style={{ width: `${fill * 100}%`, backgroundColor: pink.tint }} />
              </View>
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
                className={`mt-1.5 text-[11.5px] ${current ? "font-bodySemibold" : "font-body"}`}
                style={{ color: current ? tones.ink : tones.inkSoft }}
              >
                {t(`preg_trimester_short_${i + 1}` as "preg_trimester_short_1")}
              </Text>
            </View>
          );
        })}
      </View>

      <View className="mt-4 flex-row flex-wrap" style={{ gap: 8 }}>
        <HeroChip icon={BookOpen} label={t("preg_learn_week")} tone={pink} onPress={onLearn} />
        <HeroChip icon={Share2} label={t("preg_share")} tone={pink} onPress={onShare} />
      </View>
    </View>
  );
}

/** Rrethi me ditët e mbetura: harku mbushet me javët (java/40). */
function DaysRing({ week, daysLeft, tone }: { week: number; daysLeft: number; tone: ThemedTone }) {
  const { t } = useTranslation();
  const size = 92;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  const f = Math.min(1, Math.max(0, week / 40));
  const days = Math.max(0, daysLeft);
  return (
    <View style={{ width: size, height: size }} className="items-center justify-center" accessible={false} importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle cx={c} cy={c} r={r} stroke={tone.chip} strokeWidth={stroke} fill="none" />
        <Circle
          cx={c}
          cy={c}
          r={r}
          stroke={tone.tint}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - f)}
          transform={`rotate(-90 ${c} ${c})`}
        />
      </Svg>
      <Text className="font-display text-[22px]" style={{ color: tone.ink, lineHeight: 26 }} maxFontSizeMultiplier={1.1}>
        {days}
      </Text>
      <Text className="font-body text-[11px]" style={{ color: tone.inkSoft }} maxFontSizeMultiplier={1.2}>
        {days === 1 ? t("preg_ring_day_one") : t("preg_ring_days")}
      </Text>
    </View>
  );
}

function HeroChip({ icon: IconC, label, tone, onPress }: { icon: IconCmp; label: string; tone: ThemedTone; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-row items-center rounded-full px-3.5 active:opacity-80"
      style={{ minHeight: 38, gap: 6, backgroundColor: tone.chip }}
    >
      <IconC size={15} color={tone.tint} strokeWidth={2.2} />
      <Text className="font-bodySemibold text-[13px]" style={{ color: tone.tint }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** "Sot për ty": një kartë e plotë me ngjyrën e mjetit (ngjyra e plotë e tonit, që teksti i bardhë të lexohet). */
function TodayCard({ toolKey, title, sub, onPress }: { toolKey: ToolKey; title: string; sub: string; onPress: () => void }) {
  const { t } = useTranslation();
  const tool = TOOL[toolKey];
  const IconC = tool.icon;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${t("preg_today")}: ${title}. ${sub}`}
      className="mt-4 flex-row items-center rounded-3xl px-4 active:opacity-90"
      style={[shadows.soft, { minHeight: 76, backgroundColor: TONES[tool.tone].tint }]}
    >
      <View className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.22)" }}>
        <IconC size={22} color="#FFFFFF" strokeWidth={2.2} />
      </View>
      <View className="ml-3 flex-1 py-3">
        <Text className="font-bodySemibold text-[11px]" style={{ color: "rgba(255,255,255,0.85)", letterSpacing: 1.5 }} maxFontSizeMultiplier={1.3}>
          {t("preg_today").toUpperCase()}
        </Text>
        <Text className="mt-0.5 font-bodySemibold text-[16px]" style={{ color: "#FFFFFF" }}>
          {title}
        </Text>
        <Text className="font-body text-[13px]" style={{ color: "rgba(255,255,255,0.9)" }}>
          {sub}
        </Text>
      </View>
      <ChevronRight size={20} color="#FFFFFF" />
    </Pressable>
  );
}

/** Një mjet me ngjyrën e vet dhe gjendjen e vërtetë; çanta ka edhe vijën e përparimit. */
function ToolTile({
  toolKey,
  title,
  status,
  progress,
  live,
  onPress,
}: {
  toolKey: ToolKey;
  title: string;
  status: string;
  progress: number | null;
  live: boolean;
  onPress: () => void;
}) {
  const tones = useTones();
  const tool = TOOL[toolKey];
  const tone = tones[tool.tone];
  const IconC = tool.icon;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${status}`}
      style={[shadows.soft, { width: "48.5%", minHeight: 132, backgroundColor: tone.tintBg }]}
      className="rounded-3xl p-4 active:opacity-80"
    >
      <View className="flex-row items-center justify-between">
        <View className="h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: tone.chip }}>
          <IconC size={20} color={tone.tint} strokeWidth={2.2} />
        </View>
        {live ? <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tone.tint }} /> : null}
      </View>
      <Text className="mt-3 font-bodySemibold text-[15px] leading-5" style={{ color: tones.ink }}>
        {title}
      </Text>
      <Text numberOfLines={2} className="mt-1 font-body text-[12.5px] leading-[17px]" style={{ color: tones.inkSoft }}>
        {status}
      </Text>
      {progress != null ? (
        <View className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: tone.chip }}>
          <View className="h-1.5 rounded-full" style={{ width: `${Math.round(progress * 100)}%`, backgroundColor: tone.tint }} />
        </View>
      ) : null}
    </Pressable>
  );
}
