import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { BackButton } from "@/components/ui/BackButton";
import { useStoryHeadline, useStoryStats } from "@/components/home/PregnancyStoryCard";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { TONES, useTones, type Tone } from "@/lib/theme/tone";
import { useAppState } from "@/lib/state/AppStateContext";
import { usePregnancyStory } from "@/lib/baby/usePregnancyStory";
import { useMomentUri } from "@/lib/baby/useMomentUri";
import { formatDate } from "@/lib/dateUtils";
import type { StoryEvent } from "@/lib/baby/pregnancyStory";
import type { Moment } from "@/lib/state/babyTypes";

const EVENT_TONE: Record<StoryEvent["kind"], Tone> = {
  bump: TONES.orange,
  kicks: TONES.pink,
  contractions: TONES.purple,
  birth: TONES.blue,
};

function BumpThumb({ moment, week }: { moment: Moment; week: number }) {
  const uri = useMomentUri(moment);
  return (
    <View style={{ width: 84, height: 105, borderRadius: 14, overflow: "hidden" }} className="bg-cream-soft">
      {uri ? <Image source={{ uri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" /> : null}
      <View style={{ position: "absolute", left: 5, bottom: 5, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 1, backgroundColor: "rgba(0,0,0,0.55)" }}>
        <Text className="font-bodySemibold text-[11px]" style={{ color: "#FFFFFF" }}>
          {week}
        </Text>
      </View>
    </View>
  );
}

/**
 * "Shtatzënia jote": historiku i gjithë shtatzënisë pas lindjes. Java kur lindi, numrat, fotot e barkut dhe çdo
 * ngjarje me radhë (foto, lëvizje, kontraksione, lindja). Asgjë s'fshihet nga lindja: gjithçka mbetet këtu.
 */
export default function PregnancyStoryScreen() {
  const { t, lang } = useTranslation();
  const tones = useTones();
  const { state } = useAppState();
  const story = usePregnancyStory();
  const headline = useStoryHeadline(story);
  const stats = useStoryStats(story);
  const moments = new Map(state.baby.moments.map((m) => [m.id, m]));
  const name = state.profile.nickname || state.profile.babyName;

  const eventText = (e: StoryEvent): string => {
    switch (e.kind) {
      case "bump":
        return t("story_ev_bump", { w: e.week });
      case "kicks":
        return t("story_ev_kicks", { n: e.count, m: e.minutes });
      case "contractions":
        return e.count === 1 ? t("story_ev_contr_one") : t("story_ev_contr", { n: e.count });
      case "birth":
        return name ? t("story_ev_birth_named", { name }) : t("story_ev_birth");
    }
  };
  const bumps = story.events.filter((e): e is Extract<StoryEvent, { kind: "bump" }> => e.kind === "bump");

  return (
    <SafeAreaView className="flex-1 bg-cream" edges={["top"]}>
      <View className="flex-row items-center gap-3 px-4 pb-3 pt-2">
        <BackButton fallback="/(main)/baby" />
        <Text accessibilityRole="header" className="font-display text-xl text-ink">
          {t("story_title")}
        </Text>
      </View>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <View className="rounded-3xl p-5" style={{ backgroundColor: tones.pink.tintBg }}>
          {headline ? (
            <Text className="font-display text-[20px] leading-7" style={{ color: tones.pink.tint }}>
              {headline}
            </Text>
          ) : null}
          {stats.length ? (
            <View className="mt-3 flex-row flex-wrap" style={{ gap: 8 }}>
              {stats.map((s) => (
                <View key={s} className="rounded-full px-3 py-1.5" style={{ backgroundColor: tones.pink.chip }}>
                  <Text className="font-bodyMedium text-[12.5px]" style={{ color: tones.ink }}>
                    {s}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {bumps.length ? (
          <>
            <Pressable
              onPress={() => router.push("/(main)/baby/bump")}
              accessibilityRole="button"
              className="mt-6 flex-row items-center justify-between"
              style={{ minHeight: 40 }}
            >
              <Text className="font-bodySemibold text-[15px] text-ink">{t("bump_title")}</Text>
              <ChevronRight size={18} color={tones.inkSoft} />
            </Pressable>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2" contentContainerStyle={{ gap: 8 }}>
              {bumps.map((b) => {
                const m = moments.get(b.momentId);
                return m ? <BumpThumb key={b.momentId} moment={m} week={b.week} /> : null;
              })}
            </ScrollView>
          </>
        ) : null}

        <Text accessibilityRole="header" className="mt-7 font-bodySemibold text-[15px] text-ink">
          {t("story_timeline")}
        </Text>
        <View className="mt-3">
          {story.events.map((e, i) => {
            const tone = EVENT_TONE[e.kind];
            const last = i === story.events.length - 1;
            return (
              <View key={`${e.kind}-${e.at}-${i}`} className="flex-row" style={{ minHeight: 56 }}>
                {/* Vija e kohës: pika me ngjyrën e ngjarjes, e lidhur me tjetrën. */}
                <View className="items-center" style={{ width: 22 }}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, marginTop: 4, backgroundColor: tone.tint }} />
                  {!last ? <View style={{ flex: 1, width: 2, marginTop: 2, backgroundColor: tones.pink.tintBg }} /> : null}
                </View>
                <View className="ml-2 flex-1 pb-4">
                  <Text className={`text-[15px] ${e.kind === "birth" ? "font-bodySemibold" : "font-bodyMedium"}`} style={{ color: tones.ink }}>
                    {eventText(e)}
                  </Text>
                  <Text className="mt-0.5 font-body text-[12.5px]" style={{ color: tones.inkSoft }}>
                    {formatDate(e.at, lang)}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
