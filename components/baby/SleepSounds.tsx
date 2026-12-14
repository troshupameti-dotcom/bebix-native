import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Modal, ScrollView, StatusBar, Text, View, useWindowDimensions } from "react-native";
import { Pressable } from "@/components/ui/Pressable";
import { SafeAreaView } from "react-native-safe-area-context";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Image } from "expo-image";
import { requireOptionalNativeModule } from "expo";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { haptics } from "@/lib/haptics";
import { NIGHT_COLORS, type NightPalette } from "@/components/baby/NightClock";
import { SLEEP_SOUNDS, SLEEP_TIMERS, formatClock, soundById, type SleepGlyph, type SleepSound } from "@/lib/sleepSounds/catalog";
import {
  commitSleepVolume, loadSleepPrefs, pauseSleepSound, playSleepSound, previewSleepVolume, seekSleepSound, setSleepTimer,
  setSleepTitleResolver, setSleepVolume, skipSleepSound, toggleSleepRepeat, toggleSleepShuffle, toggleSleepSound,
  useSleepPlayer, useSleepProgress,
} from "@/lib/sleepSounds/player";

/**
 * Tingujt e gjumit te Modaliteti i natës: një shirit i vogël poshtë butonave (Ushqim, Pelenë, Gjumë) dhe, kur
 * preket, luajtësi i plotë si te Apple Music / Spotify: kopertina, vija e kohës që tërhiqet me gisht (si te
 * YouTube), mbrapa / luaj / përpara, kohëmatësi i gjumit, zëri dhe lista e të gjithë tingujve.
 *
 * Shiriti te nata merr ngjyrat e natës që ka zgjedhur prindi; butoni luaj/ndalo është i bardhë. Luajtësi i plotë
 * është gri e errët mbi të zezë me tekst të bardhë, si shembulli i Metit (13 dhjetor): kartela në dy kolona, secila
 * me videon/foton e vet dhe një buton të bardhë luaj në mes.
 */

/** Ngjyrat e luajtësit të plotë: gri e errët si te iOS, tekst i bardhë. */
const SHEET: NightPalette = {
  ...NIGHT_COLORS,
  bg: "#000000",
  text: "#FFFFFF",
  soft: "#A1A1A6",
  faint: "#6E6E73",
  panel: "#1C1C1E",
  button: "#1C1C1E",
  buttonOn: "#2C2C2E",
  line: "#2C2C2E",
};

/**
 * `expo-video` kërkon modulin nativ: si te PostVideo, ngarkohet vetëm kur ekziston (në web dhe në build-et e
 * vjetra mbetet fotoja).
 */
type ExpoVideoModule = typeof import("expo-video");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ExpoVideo: ExpoVideoModule | null = requireOptionalNativeModule("ExpoVideo") != null ? require("expo-video") : null;

/** Videoja e tingullit: pa zë, përsëritet, s'ndërhyn te zëri i tingullit që luan. */
function LoopVideo({ module, source, size }: { module: ExpoVideoModule; source: number; size: { width: number; height: number } }) {
  const player = module.useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
    p.audioMixingMode = "mixWithOthers";
    p.play();
  });
  return (
    <module.VideoView
      player={player}
      style={{ position: "absolute", left: 0, top: 0, ...size }}
      contentFit="cover"
      nativeControls={false}
      allowsPictureInPicture={false}
    />
  );
}

// ── Ikonat (vija 24×24, si ikonat e tjera të app-it) ────────────────────────────

const GLYPHS: Record<SleepGlyph, string> = {
  noise: "M2 12h2l2-5 3 10 3-12 3 14 3-9 2 4h2",
  rain: "M7 14a4 4 0 0 1 .4-8 5 5 0 0 1 9.7 1.6A3.3 3.3 0 0 1 17 14H7Z M8.5 17l-1 3 M12.5 17l-1 3 M16.5 17l-1 3",
  storm: "M7 13a4 4 0 0 1 .4-8 5 5 0 0 1 9.7 1.6A3.3 3.3 0 0 1 17 13H7Z M12.5 14l-2.5 4h3.5l-2.5 4",
  flame: "M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 1.5 1 2.5 2 3 0-3 0-5.5.5-8Z",
  wave: "M2 9c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2 M2 14c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2 M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2",
  stream: "M4 5c3 1 3 4 6 5s5-1 8 0 M3 11c3 1 4 4 7 5s6-1 10 0 M6 18c2 .8 4 2 6 2.2",
  wind: "M3 8h11a3 3 0 1 0-3-3 M3 12h15a3 3 0 1 1-3 3 M3 16h7",
  heart: "M12 20.5S3.5 15 3.5 9a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2c0 6-8.5 11.5-8.5 11.5Z",
  womb: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M10.5 8.5a2.2 2.2 0 1 0 0 .01 M8.5 12.5c.5 3 3.5 4.5 6.5 3 1.2-1.5.5-3.5-1.5-4",
  shush: "M5 12h.01 M9 9c1.5 2 1.5 4 0 6 M13 7c2.5 3 2.5 7 0 10 M17 5c3.5 4 3.5 10 0 14",
  fan: "M12 10.5C11 6 13 3 15 4s0 5-3 6.5Z M13.3 12.8c3.4 3 3.2 6.6 1 7s-3-4.3-1-7Z M10.7 12.7c-4.4 1-7.1-1.4-6.2-3.5s4.7-1 6.2 3.5Z M12 12h.01",
  dryer: "M4 8a4 4 0 0 1 4-4h7a3 3 0 0 1 0 6h-3l-1 9H8l1-7H8a4 4 0 0 1-4-4Z M19.5 6h2 M19.5 8.5h1.5",
  car: "M3 15l2-6h14l2 6v3H3v-3Z M7 18v2 M17 18v2 M3 15h18 M7.5 12.5h.01 M16.5 12.5h.01",
  night: "M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5Z M18 3l.5 1.5L20 5l-1.5.5L18 7l-.5-1.5L16 5l1.5-.5Z",
  note: "M9 18V5l11-2v13 M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z M20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z",
  box: "M4 10h16v9H4z M4 10l2-4h12l2 4 M12 13v3 M15 3.5l1.5 1.5",
  piano: "M3 5h18v14H3z M8 5v14 M12 5v14 M16 5v14 M6.5 5v8 M10.5 5v8 M14.5 5v8 M18.5 5v8",
  harp: "M6 21V4c6 0 10 5 12 13 M6 4l12 13H6 M9 8.5V17 M12 11.5V17 M15 14.5V17",
  lotus: "M12 20c-4 0-8-2-9-6 3 0 6 1 9 6Zm0 0c4 0 8-2 9-6-3 0-6 1-9 6Zm0 0c-2.5-3-2.5-9 0-13 2.5 4 2.5 10 0 13Z",
  bowl: "M3 12h18a9 9 0 0 1-18 0Z M8 21h8 M15.5 4l-4 6",
  star: "M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z",
};

function Glyph({ glyph, size, color }: { glyph: SleepGlyph; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={GLYPHS[glyph]} stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/**
 * Kopertina: fotoja e tingullit (korniza e parë e videos) në kënde të rrumbullakosura. Kur `live`, mbi të luan
 * videoja e tingullit (fotoja mbetet poshtë derisa të nisë videoja).
 */
export function SoundCover({
  sound, size, height, colors: C, radius, live = false,
}: {
  sound: SleepSound;
  size: number;
  height?: number;
  colors: NightPalette;
  radius?: number;
  live?: boolean;
}) {
  const h = height ?? size;
  const r = radius ?? Math.round(size * 0.14);
  return (
    <View style={{ width: size, height: h, borderRadius: r, overflow: "hidden", borderWidth: 1, borderColor: C.line, backgroundColor: C.panel }}>
      <Image source={sound.cover} style={{ width: size, height: h }} contentFit="cover" transition={120} accessibilityIgnoresInvertColors />
      {live && ExpoVideo ? <LoopVideo key={sound.id} module={ExpoVideo} source={sound.video} size={{ width: size, height: h }} /> : null}
    </View>
  );
}

// ── Butonat e luajtësit ──────────────────────────────────────────────────────

function PlayGlyph({ playing, size, color }: { playing: boolean; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {playing ? (
        <Path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill={color} />
      ) : (
        <Path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2Z" fill={color} />
      )}
    </Svg>
  );
}

function SkipGlyph({ dir, size, color }: { dir: 1 | -1; size: number; color: string }) {
  const d = dir === 1 ? "M5 5.5v13l9-6.5-9-6.5Z M17 5v14" : "M19 5.5v13l-9-6.5 9-6.5Z M7 5v14";
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={d} fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
    </Svg>
  );
}

function TimerGlyph({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z M12 9v4l2.5 2 M10 2.5h4" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function VolumeGlyph({ size, color, loud }: { size: number; color: string; loud: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4v-5Z" fill={color} />
      {loud ? <Path d="M15.5 9a4 4 0 0 1 0 6 M18 6.5a7.5 7.5 0 0 1 0 11" stroke={color} strokeWidth={1.7} strokeLinecap="round" /> : null}
    </Svg>
  );
}

/** Ngjyra e vijës së kohës te luajtësi i natës (rozë e ngrohtë, si te shembulli i Metit). */
const ACCENT = "#E5677A";
const SHUFFLE_D = "M16 4h4v4 M4 19L20 4 M20 16v4h-4 M14.5 14.5L20 20 M4 5l5 5";
const REPEAT_D = "M17 2l3 3-3 3 M4 11V9a4 4 0 0 1 4-4h12 M7 22l-3-3 3-3 M20 13v2a4 4 0 0 1-4 4H4";

function LineGlyph({ d, size, color }: { d: string; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={d} stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/**
 * Vija që tërhiqet me gisht (koha e tingullit ose zëri). Si te YouTube-i: prekja kudo në vijë të çon aty, dhe
 * gjatë tërheqjes rrethi zmadhohet. E gjithë lëvizja ndodh te thread-i i ndërfaqes (Reanimated), ndaj ndjek gishtin
 * pa vonesë edhe kur JavaScript-i është i zënë; JavaScript-i merr vlerën vetëm kur ndryshon dukshëm (`onChange`) dhe
 * kur lëshohet gishti (`onCommit`). Më parë çdo lëvizje rindërtonte gjithë luajtësin dhe vija ngecte (Meti, 13 dhjetor).
 */
function Scrubber({
  value, max, onCommit, onChange, colors: C, label, step,
}: {
  value: number;
  max: number;
  onCommit: (v: number) => void;
  onChange?: (v: number) => void;
  colors: NightPalette;
  label: string;
  step: number;
}) {
  const frac = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const width = useSharedValue(0);
  const external = useSharedValue(frac);
  const drag = useSharedValue(0);
  const dragging = useSharedValue(false);
  const sent = useSharedValue(-1);

  useEffect(() => {
    external.set(frac);
  }, [frac, external]);

  const live = !!onChange;
  const pan = Gesture.Pan()
    .minDistance(0)
    .hitSlop({ top: 14, bottom: 14 })
    .onBegin((e) => {
      const w = width.get();
      const f = w > 0 ? Math.min(1, Math.max(0, e.x / w)) : 0;
      dragging.set(true);
      drag.set(f);
      if (live) {
        sent.set(f);
        runOnJS(emitChange)(f);
      }
    })
    .onUpdate((e) => {
      const w = width.get();
      const f = w > 0 ? Math.min(1, Math.max(0, e.x / w)) : 0;
      drag.set(f);
      // Zëri: JavaScript-i njoftohet vetëm kur vlera lëviz 1.5%, jo në çdo kornizë.
      if (live && Math.abs(f - sent.get()) > 0.015) {
        sent.set(f);
        runOnJS(emitChange)(f);
      }
    })
    .onEnd(() => {
      // Vlera e re mbetet në ekran derisa ta konfirmojë luajtësi (pa kërcim mbrapsht).
      external.set(drag.get());
      runOnJS(emitCommit)(drag.get());
    })
    .onFinalize(() => {
      dragging.set(false);
    });

  function emitChange(f: number) {
    onChange?.(f * max);
  }
  function emitCommit(f: number) {
    onCommit(f * max);
  }

  const fillStyle = useAnimatedStyle(() => {
    const f = dragging.get() ? drag.get() : external.get();
    return { width: f * width.get(), height: withTiming(dragging.get() ? 6 : 4, { duration: 120 }) };
  });
  const trackStyle = useAnimatedStyle(() => ({ height: withTiming(dragging.get() ? 6 : 4, { duration: 120 }) }));
  const thumbStyle = useAnimatedStyle(() => {
    const f = dragging.get() ? drag.get() : external.get();
    return {
      transform: [{ translateX: f * width.get() - 9 }, { scale: withTiming(dragging.get() ? 1 : 0.67, { duration: 120 }) }],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <View
        onLayout={(e) => width.set(e.nativeEvent.layout.width)}
        style={{ height: 32, justifyContent: "center" }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: Math.round(max), now: Math.round(value) }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => onCommit(Math.min(max, Math.max(0, value + (e.nativeEvent.actionName === "increment" ? step : -step))))}
      >
        <Animated.View style={[{ borderRadius: 3, backgroundColor: C.line, overflow: "hidden" }, trackStyle]}>
          <Animated.View style={[{ position: "absolute", left: 0, top: 0, backgroundColor: C.text }, fillStyle]} />
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={[{ position: "absolute", left: 0, width: 18, height: 18, borderRadius: 9, backgroundColor: C.text }, thumbStyle]}
        />
      </View>
    </GestureDetector>
  );
}

function useNameOf() {
  const { t } = useTranslation();
  return useCallback(
    (id: string) => {
      const s = soundById(id);
      return s ? t(s.nameKey) : "";
    },
    [t]
  );
}

/** Sekondat që mbeten te kohëmatësi, rifreskuar çdo sekondë (vetëm kur ka kohëmatës). */
function useTimerLeft(timerEnd: number | null): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (timerEnd == null) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [timerEnd]);
  return timerEnd == null ? null : Math.max(0, (timerEnd - now) / 1000);
}

// ── Luajtësi te nata ─────────────────────────────────────────────────────────

/**
 * Luajtësi poshtë te Modaliteti i natës, i madh dhe horizontal (Meti, 13 dhjetor: "tri herë më i madh"): majtas
 * fotoja e tingullit, djathtas emri, vija e kohës dhe mbrapa / luaj-ndalo / përpara. Prekja e fotos ose e emrit
 * hap luajtësin e plotë me listën.
 */
export function SleepMiniPlayer({ colors: C }: { colors: NightPalette }) {
  const { t } = useTranslation();
  const nameOf = useNameOf();
  const s = useSleepPlayer();
  const progress = useSleepProgress();
  const [open, setOpen] = useState(false);
  const left = useTimerLeft(s.timerEnd);
  const sound = soundById(s.id);
  const { width } = useWindowDimensions();
  // Fotoja sa më e madhe, por që pesë butonat djathtas të nxënë edhe në ekran 320 px.
  const cover = Math.round(Math.max(76, Math.min(124, width - 32 - 24 - 14 - 176)));

  useEffect(() => {
    void loadSleepPrefs();
  }, []);
  useEffect(() => {
    setSleepTitleResolver(nameOf);
  }, [nameOf]);

  const subtitle = !sound
    ? t("sounds_pick")
    : left != null
      ? t("sounds_stops_in", { t: formatClock(left) })
      : s.playing
        ? t("sounds_playing")
        : t("sounds_title");
  const frac = sound && progress.duration > 0 ? Math.min(1, progress.currentTime / progress.duration) : 0;

  const openSheet = () => {
    haptics.tap();
    setOpen(true);
  };
  const small = (pressed: boolean) => ({ width: 30, height: 44, alignItems: "center" as const, justifyContent: "center" as const, opacity: pressed ? 0.55 : 1 });

  return (
    <>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          marginHorizontal: 16,
          marginBottom: 12,
          padding: 12,
          borderRadius: 26,
          borderWidth: 1,
          borderColor: C.line,
          backgroundColor: C.button,
        }}
      >
        <Pressable onPress={openSheet} accessibilityRole="button" accessibilityLabel={t("sounds_title")} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
          {sound ? (
            <SoundCover sound={sound} size={cover} colors={C} radius={16} live={s.playing} />
          ) : (
            <View style={{ width: cover, height: cover, borderRadius: 16, borderWidth: 1, borderColor: C.line, backgroundColor: C.panel, alignItems: "center", justifyContent: "center" }}>
              <Glyph glyph="note" size={Math.round(cover * 0.36)} color={C.text} />
            </View>
          )}
        </Pressable>
        <View style={{ flex: 1, minWidth: 0, alignSelf: "stretch", justifyContent: "space-between" }}>
          <Pressable onPress={openSheet} accessibilityRole="button" accessibilityLabel={sound ? `${t("sounds_title")}: ${nameOf(sound.id)}` : t("sounds_pick")}>
            <Text style={{ color: C.text, fontSize: 19, fontFamily: "Inter_700Bold" }} numberOfLines={1}>
              {sound ? nameOf(sound.id) : t("sounds_title")}
            </Text>
            <Text style={{ color: C.soft, fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 2 }} numberOfLines={1}>
              {subtitle}
            </Text>
          </Pressable>
          {/* Vija e kohës me ngjyrë (si te shembulli) dhe kohët poshtë saj */}
          <View style={{ marginTop: 8 }}>
            <View style={{ height: 3, borderRadius: 2, backgroundColor: C.line, overflow: "hidden" }}>
              <View style={{ width: `${frac * 100}%`, height: "100%", backgroundColor: ACCENT }} />
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 3 }}>
              <Text style={{ color: C.soft, fontSize: 11, fontFamily: "Inter_500Medium", fontVariant: ["tabular-nums"] }}>{formatClock(sound ? progress.currentTime : 0)}</Text>
              <Text style={{ color: C.soft, fontSize: 11, fontFamily: "Inter_500Medium", fontVariant: ["tabular-nums"] }}>
                -{formatClock(sound ? Math.max(0, progress.duration - progress.currentTime) : 0)}
              </Text>
            </View>
          </View>
          {/* Rastësisht · Mbrapa · Luaj/Ndalo · Përpara · Përsërit */}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
            <Pressable
              onPress={() => { haptics.tap(); toggleSleepShuffle(); }}
              hitSlop={6}
              accessibilityRole="switch"
              accessibilityState={{ checked: s.shuffle }}
              accessibilityLabel={t("sounds_shuffle")}
              style={({ pressed }) => small(pressed)}
            >
              <LineGlyph d={SHUFFLE_D} size={20} color={s.shuffle ? C.text : C.faint} />
            </Pressable>
            <Pressable onPress={() => { haptics.tap(); void skipSleepSound(-1, nameOf); }} hitSlop={4} accessibilityRole="button" accessibilityLabel={t("sounds_prev")} style={({ pressed }) => small(pressed)}>
              <SkipGlyph dir={-1} size={22} color={C.text} />
            </Pressable>
            <Pressable
              onPress={() => {
                haptics.success();
                if (!sound) return setOpen(true);
                void toggleSleepSound(nameOf);
              }}
              accessibilityRole="button"
              accessibilityLabel={s.playing ? t("sounds_pause") : t("sounds_play")}
              style={({ pressed }) => ({ width: 50, height: 50, borderRadius: 25, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", opacity: pressed ? 0.75 : 1 })}
            >
              <PlayGlyph playing={s.playing} size={24} color="#000000" />
            </Pressable>
            <Pressable onPress={() => { haptics.tap(); void skipSleepSound(1, nameOf); }} hitSlop={4} accessibilityRole="button" accessibilityLabel={t("sounds_next")} style={({ pressed }) => small(pressed)}>
              <SkipGlyph dir={1} size={22} color={C.text} />
            </Pressable>
            <Pressable
              onPress={() => { haptics.tap(); toggleSleepRepeat(); }}
              hitSlop={6}
              accessibilityRole="switch"
              accessibilityState={{ checked: s.repeat }}
              accessibilityLabel={t("sounds_repeat")}
              style={({ pressed }) => small(pressed)}
            >
              <LineGlyph d={REPEAT_D} size={20} color={s.repeat ? C.text : C.faint} />
            </Pressable>
          </View>
        </View>
      </View>
      <SleepPlayerSheet visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

// ── Luajtësi i plotë ─────────────────────────────────────────────────────────

/**
 * Kartela e një tingulli, në rresht horizontal (si te Apple Music): fotoja/videoja zë gjithë kartelën, butoni i
 * bardhë luaj në mes dhe emri poshtë brenda kartelës, mbi një hije që e bën të lexueshëm. Ajo që luan ka kornizë të
 * bardhë, videon që lëviz dhe butonin "ndalo".
 */
const SoundCard = memo(function SoundCard({
  sound, width, active, playing, onPress, name, playLabel, pauseLabel,
}: {
  sound: SleepSound;
  width: number;
  active: boolean;
  playing: boolean;
  onPress: (id: string) => void;
  name: string;
  playLabel: string;
  pauseLabel: string;
}) {
  const on = active && playing;
  const height = Math.round(width * 1.12);
  const gid = `card-shade-${sound.id}`;
  return (
    <Pressable
      onPress={() => onPress(sound.id)}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${name}, ${on ? pauseLabel : playLabel}`}
      style={({ pressed }) => ({ width, height, borderRadius: 20, opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] })}
    >
      <SoundCover sound={sound} size={width} height={height} colors={{ ...SHEET, line: active ? "#FFFFFF" : "transparent" }} radius={20} live={on} />
      <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, borderRadius: 20, overflow: "hidden" }}>
        {/* Hija poshtë: emri lexohet mbi çdo foto */}
        <Svg width={width} height={height} style={{ position: "absolute" }}>
          <Defs>
            <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.45" stopColor="#000000" stopOpacity={0} />
              <Stop offset="1" stopColor="#000000" stopOpacity={0.75} />
            </LinearGradient>
          </Defs>
          <Rect width={width} height={height} fill={`url(#${gid})`} />
        </Svg>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
            <PlayGlyph playing={on} size={20} color="#000000" />
          </View>
        </View>
        <Text style={{ position: "absolute", left: 12, right: 12, bottom: 12, color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_600SemiBold" }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {name}
        </Text>
      </View>
    </Pressable>
  );
});

export function SleepPlayerSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const C = SHEET;
  const { t } = useTranslation();
  const nameOf = useNameOf();
  const s = useSleepPlayer();
  const progress = useSleepProgress();
  const left = useTimerLeft(s.timerEnd);
  const { width, height } = useWindowDimensions();
  const sound = soundById(s.id) ?? SLEEP_SOUNDS[0];
  const cover = Math.round(Math.min(width - 40, height * 0.36, 340));
  // Dy kartela dhe pak nga e treta: duket që rreshti rrëshqet anash.
  const card = Math.floor((width - 20 - 24) / 2.25);

  const groups = useMemo(
    () => [
      { key: "noise", title: t("sounds_group_noise"), list: SLEEP_SOUNDS.filter((x) => x.kind === "noise") },
      { key: "music", title: t("sounds_group_music"), list: SLEEP_SOUNDS.filter((x) => x.kind === "music") },
    ],
    [t]
  );

  // Prekja e tingullit që po luan e ndal; çdo tjetër nis atë.
  const playing = s.playing;
  const currentId = s.id;
  const play = useCallback(
    (id: string) => {
      haptics.tap();
      if (id === currentId && playing) return pauseSleepSound();
      void playSleepSound(id, nameOf(id));
    },
    [currentId, playing, nameOf]
  );

  const ctrl = (pressed: boolean) => ({ width: 56, height: 56, borderRadius: 28, alignItems: "center" as const, justifyContent: "center" as const, opacity: pressed ? 0.55 : 1 });

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: C.bg }}>
        <StatusBar barStyle="light-content" />
        {/* Sfondi: fotoja e tingullit e turbulluar, që ekrani merr ngjyrën e saj (si te Apple Music), dhe errësohet poshtë */}
        <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}>
          <Image source={sound.cover} style={{ position: "absolute", left: -40, right: -40, top: -40, height: height * 0.75 }} contentFit="cover" blurRadius={70} transition={300} />
          <Svg width={width} height={height} style={{ position: "absolute" }}>
            <Defs>
              <LinearGradient id="sheet-bg" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#000000" stopOpacity={0.35} />
                <Stop offset="0.45" stopColor="#000000" stopOpacity={0.7} />
                <Stop offset="0.75" stopColor="#000000" stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect width={width} height={height} fill="url(#sheet-bg)" />
          </Svg>
        </View>
        <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
          {/* Koka: shigjeta mbrapa, titulli i madh në mes dhe numri i tingujve */}
          <View style={{ paddingHorizontal: 12, paddingTop: 6 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" accessibilityLabel={t("close_action")} style={({ pressed }) => ({ width: 48, height: 48, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.6 : 1 })}>
                <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
                  <Path d="M19 12H5 M11 6l-6 6 6 6" stroke={C.text} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
              </Pressable>
              <Text style={{ color: C.text, fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: 0.8, textTransform: "uppercase" }} numberOfLines={1}>
                {t("sounds_title")}
              </Text>
              <View style={{ width: 48 }} />
            </View>
            <Text style={{ color: C.soft, fontSize: 14, fontFamily: "Inter_500Medium", textAlign: "center", marginTop: 2 }}>
              {t("sounds_count", { n: SLEEP_SOUNDS.length })} · {t("sounds_subtitle")}
            </Text>
          </View>

          <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
            <View style={{ paddingHorizontal: 20 }}>
              {/* Kopertina me hije të thellë */}
              <View
                style={{
                  alignSelf: "center",
                  marginTop: 20,
                  borderRadius: 20,
                  backgroundColor: "#000000",
                  shadowColor: "#000000",
                  shadowOpacity: 0.6,
                  shadowRadius: 28,
                  shadowOffset: { width: 0, height: 18 },
                  elevation: 18,
                }}
              >
                <SoundCover sound={sound} size={cover} colors={{ ...C, line: "transparent" }} radius={20} live={s.playing && s.id === sound.id} />
              </View>

              <Text style={{ color: C.text, fontSize: 26, fontFamily: "Inter_700Bold", marginTop: 26 }} numberOfLines={1}>
                {nameOf(sound.id)}
              </Text>
              <Text style={{ color: "#8E8E93", fontSize: 15, fontFamily: "Inter_500Medium", marginTop: 4 }} numberOfLines={1}>
                {sound.kind === "music" ? t("sounds_group_music") : t("sounds_group_noise")} · {t("sounds_loops")}
              </Text>

              {/* Vija e kohës: tërhiqet me gisht */}
              <View style={{ marginTop: 16 }}>
                <Scrubber
                  value={s.id === sound.id ? progress.currentTime : 0}
                  max={Math.max(1, progress.duration)}
                  onCommit={(v) => seekSleepSound(v)}
                  colors={C}
                  label={t("sounds_seek")}
                  step={5}
                />
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 2 }}>
                  <Text style={{ color: C.soft, fontSize: 12, fontFamily: "Inter_500Medium", fontVariant: ["tabular-nums"] }}>{formatClock(progress.currentTime)}</Text>
                  <Text style={{ color: C.soft, fontSize: 12, fontFamily: "Inter_500Medium", fontVariant: ["tabular-nums"] }}>
                    -{formatClock(Math.max(0, progress.duration - progress.currentTime))}
                  </Text>
                </View>
              </View>

              {/* Mbrapa · Luaj/Ndalo (i bardhë) · Përpara */}
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 28, marginTop: 12 }}>
                <Pressable onPress={() => { haptics.tap(); void skipSleepSound(-1, nameOf); }} accessibilityRole="button" accessibilityLabel={t("sounds_prev")} style={({ pressed }) => ctrl(pressed)}>
                  <SkipGlyph dir={-1} size={30} color={C.text} />
                </Pressable>
                <Pressable
                  onPress={() => {
                    haptics.success();
                    if (!s.id) return play(sound.id);
                    void toggleSleepSound(nameOf);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={s.playing ? t("sounds_pause") : t("sounds_play")}
                  style={({ pressed }) => ({ width: 76, height: 76, borderRadius: 38, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", opacity: pressed ? 0.75 : 1 })}
                >
                  <PlayGlyph playing={s.playing} size={34} color="#000000" />
                </Pressable>
                <Pressable onPress={() => { haptics.tap(); void skipSleepSound(1, nameOf); }} accessibilityRole="button" accessibilityLabel={t("sounds_next")} style={({ pressed }) => ctrl(pressed)}>
                  <SkipGlyph dir={1} size={30} color={C.text} />
                </Pressable>
              </View>

              {/* Zëri */}
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 16 }}>
                <VolumeGlyph size={20} color={C.soft} loud={false} />
                <View style={{ flex: 1 }}>
                  <Scrubber
                    value={s.volume}
                    max={1}
                    onChange={previewSleepVolume}
                    onCommit={(v) => {
                      setSleepVolume(v);
                      commitSleepVolume();
                    }}
                    colors={C}
                    label={t("sounds_volume")}
                    step={0.1}
                  />
                </View>
                <VolumeGlyph size={20} color={C.soft} loud />
              </View>

              {/* Kohëmatësi i gjumit */}
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 22 }}>
                <TimerGlyph size={18} color={C.text} />
                <Text style={{ color: C.text, fontSize: 15, fontFamily: "Inter_600SemiBold" }}>
                  {left != null ? t("sounds_stops_in", { t: formatClock(left) }) : t("sounds_timer")}
                </Text>
              </View>
              {/* Pilulat e kohëmatësit: një rresht që rrëshqet anash */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -20, marginTop: 12 }}
                contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
              >
                {SLEEP_TIMERS.map((m) => {
                  const on = s.timerMin === m;
                  return (
                    <Pressable
                      key={String(m)}
                      onPress={() => {
                        haptics.tap();
                        setSleepTimer(m);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      style={({ pressed }) => ({
                        minHeight: 44,
                        paddingHorizontal: 18,
                        borderRadius: 22,
                        justifyContent: "center",
                        backgroundColor: on ? "#FFFFFF" : pressed ? "#3A3A3C" : "#2C2C2E",
                      })}
                    >
                      <Text style={{ color: on ? "#000000" : "#FFFFFF", fontSize: 15, fontFamily: "Inter_600SemiBold" }}>
                        {m == null ? t("sounds_timer_off") : t("sounds_minutes", { n: m })}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Kartelat: një rresht horizontal për çdo grup, si te Apple Music */}
            {groups.map((g) => (
              <View key={g.key} style={{ marginTop: 32 }}>
                <Text style={{ color: C.text, fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 12, marginLeft: 20 }}>{g.title}</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  decelerationRate="fast"
                  snapToInterval={card + 12}
                  contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
                >
                  {g.list.map((x) => (
                    <SoundCard
                      key={x.id}
                      sound={x}
                      width={card}
                      active={x.id === s.id}
                      playing={s.playing}
                      onPress={play}
                      name={nameOf(x.id)}
                      playLabel={t("sounds_play")}
                      pauseLabel={t("sounds_pause")}
                    />
                  ))}
                </ScrollView>
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </GestureHandlerRootView>
    </Modal>
  );
}
