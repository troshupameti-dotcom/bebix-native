import { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StatusBar, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { haptics } from "@/lib/haptics";
import type { NightPalette } from "@/components/baby/NightClock";
import { SLEEP_SOUNDS, SLEEP_TIMERS, formatClock, soundById, type SleepGlyph, type SleepSound } from "@/lib/sleepSounds/catalog";
import {
  commitSleepVolume, loadSleepPrefs, playSleepSound, seekSleepSound, setSleepTimer, setSleepVolume,
  skipSleepSound, toggleSleepSound, useSleepPlayer, useSleepProgress,
} from "@/lib/sleepSounds/player";

/**
 * Tingujt e gjumit te Modaliteti i natës: një shirit i vogël poshtë butonave (Ushqim, Pelenë, Gjumë) dhe, kur
 * preket, luajtësi i plotë si te Apple Music / Spotify: kopertina, vija e kohës që tërhiqet me gisht (si te
 * YouTube), mbrapa / luaj / përpara, kohëmatësi i gjumit, zëri dhe lista e të gjithë tingujve.
 *
 * Gjithçka merr ngjyrat e natës që ka zgjedhur prindi (e kuqja si parazgjedhje): asnjë ngjyrë e ndritshme a e
 * kaltër s'del mbi të zezën, ndaj butonat s'bien ndesh me sfondin dhe s'e zgjojnë syrin.
 */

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

/** Kopertina: katror i rrumbullakosur me një shkëlqim të butë nga lart, dhe ikona e tingullit në mes. */
export function SoundCover({ sound, size, colors: C }: { sound: SleepSound; size: number; colors: NightPalette }) {
  const r = Math.round(size * 0.18);
  const gid = `cover-${sound.id}-${size}`;
  return (
    <View style={{ width: size, height: size, borderRadius: r, overflow: "hidden", borderWidth: 1, borderColor: C.line }}>
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Defs>
          <LinearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={C.buttonOn} />
            <Stop offset="1" stopColor={C.panel} />
          </LinearGradient>
        </Defs>
        <Rect width={size} height={size} fill={`url(#${gid})`} />
        <Circle cx={size * 0.82} cy={size * 0.18} r={size * 0.5} fill={C.text} opacity={0.05} />
      </Svg>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Glyph glyph={sound.glyph} size={Math.round(size * 0.46)} color={C.text} />
      </View>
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

/**
 * Vija që tërhiqet me gisht (koha e tingullit ose zëri). Si te YouTube-i: prekja kudo në vijë të çon aty, dhe
 * gjatë tërheqjes rrethi zmadhohet dhe koha ndiqet me gisht; vlera dërgohet kur lëshohet gishti.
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
  const [w, setW] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const shown = drag ?? value;
  const frac = max > 0 ? Math.min(1, Math.max(0, shown / max)) : 0;
  const toVal = (x: number) => (w > 0 ? Math.min(max, Math.max(0, (x / w) * max)) : 0);

  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .hitSlop({ top: 14, bottom: 14 })
    .onBegin((e) => {
      const v = toVal(e.x);
      setDrag(v);
      onChange?.(v);
    })
    .onUpdate((e) => {
      const v = toVal(e.x);
      setDrag(v);
      onChange?.(v);
    })
    .onEnd((e) => onCommit(toVal(e.x)))
    .onFinalize(() => setDrag(null));

  const dragging = drag !== null;
  const thumb = dragging ? 18 : 12;
  return (
    <GestureDetector gesture={pan}>
      <View
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        style={{ height: 28, justifyContent: "center" }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: Math.round(max), now: Math.round(value) }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => onCommit(Math.min(max, Math.max(0, value + (e.nativeEvent.actionName === "increment" ? step : -step))))}
      >
        <View style={{ height: dragging ? 6 : 4, borderRadius: 3, backgroundColor: C.line, overflow: "hidden" }}>
          <View style={{ width: `${frac * 100}%`, height: "100%", backgroundColor: C.text }} />
        </View>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: Math.max(0, frac * w - thumb / 2),
            width: thumb,
            height: thumb,
            borderRadius: thumb / 2,
            backgroundColor: C.text,
          }}
        />
      </View>
    </GestureDetector>
  );
}

function useNameOf() {
  const { t } = useTranslation();
  return (id: string) => {
    const s = soundById(id);
    return s ? t(s.nameKey) : "";
  };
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

// ── Shiriti i vogël ──────────────────────────────────────────────────────────

/** Shiriti poshtë butonave të natës: kopertina, emri, koha që mbetet dhe butoni luaj/ndalo. Prekja hap luajtësin. */
export function SleepMiniPlayer({ colors: C }: { colors: NightPalette }) {
  const { t } = useTranslation();
  const nameOf = useNameOf();
  const s = useSleepPlayer();
  const [open, setOpen] = useState(false);
  const left = useTimerLeft(s.timerEnd);
  const sound = soundById(s.id);

  useEffect(() => {
    void loadSleepPrefs();
  }, []);

  const subtitle = !sound
    ? t("sounds_pick")
    : left != null
      ? t("sounds_stops_in", { t: formatClock(left) })
      : s.playing
        ? t("sounds_playing")
        : t("sounds_title");

  return (
    <>
      <Pressable
        onPress={() => {
          haptics.tap();
          setOpen(true);
        }}
        accessibilityRole="button"
        accessibilityLabel={sound ? `${t("sounds_title")}: ${nameOf(sound.id)}` : t("sounds_pick")}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          marginHorizontal: 16,
          marginBottom: 12,
          padding: 8,
          paddingRight: 6,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: C.line,
          backgroundColor: pressed ? C.buttonOn : C.button,
        })}
      >
        {sound ? (
          <SoundCover sound={sound} size={44} colors={C} />
        ) : (
          <View style={{ width: 44, height: 44, borderRadius: 10, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center" }}>
            <Glyph glyph="note" size={22} color={C.text} />
          </View>
        )}
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ color: C.text, fontSize: 15, fontFamily: "Inter_600SemiBold" }} numberOfLines={1}>
            {sound ? nameOf(sound.id) : t("sounds_title")}
          </Text>
          <Text style={{ color: C.soft, fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 2 }} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            haptics.tap();
            if (!sound) return setOpen(true);
            void toggleSleepSound(nameOf);
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={s.playing ? t("sounds_pause") : t("sounds_play")}
          style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.6 : 1 })}
        >
          <PlayGlyph playing={s.playing} size={26} color={C.text} />
        </Pressable>
      </Pressable>
      <SleepPlayerSheet visible={open} onClose={() => setOpen(false)} colors={C} />
    </>
  );
}

// ── Luajtësi i plotë ─────────────────────────────────────────────────────────

function Row({ sound, active, playing, onPress, colors: C, name }: { sound: SleepSound; active: boolean; playing: boolean; onPress: () => void; colors: NightPalette; name: string }) {
  const { t } = useTranslation();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={name}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 8,
        paddingHorizontal: 8,
        borderRadius: 14,
        backgroundColor: pressed || active ? C.button : "transparent",
      })}
    >
      <SoundCover sound={sound} size={48} colors={C} />
      <Text style={{ flex: 1, color: active ? C.text : C.soft, fontSize: 16, fontFamily: active ? "Inter_600SemiBold" : "Inter_500Medium" }} numberOfLines={1}>
        {name}
      </Text>
      {active && playing ? (
        <Text style={{ color: C.text, fontSize: 12, fontFamily: "Inter_600SemiBold" }}>{t("sounds_playing")}</Text>
      ) : null}
    </Pressable>
  );
}

export function SleepPlayerSheet({ visible, onClose, colors: C }: { visible: boolean; onClose: () => void; colors: NightPalette }) {
  const { t } = useTranslation();
  const nameOf = useNameOf();
  const s = useSleepPlayer();
  const progress = useSleepProgress();
  const left = useTimerLeft(s.timerEnd);
  const { width, height } = useWindowDimensions();
  const sound = soundById(s.id) ?? SLEEP_SOUNDS[0];
  const cover = Math.min(width - 96, height * 0.32, 300);
  const [volDrag, setVolDrag] = useState<number | null>(null);

  const groups = useMemo(
    () => [
      { key: "noise", title: t("sounds_group_noise"), list: SLEEP_SOUNDS.filter((x) => x.kind === "noise") },
      { key: "music", title: t("sounds_group_music"), list: SLEEP_SOUNDS.filter((x) => x.kind === "music") },
    ],
    [t]
  );

  const play = (id: string) => {
    haptics.tap();
    if (id === s.id && s.playing) return;
    void playSleepSound(id, nameOf(id));
  };

  const ctrl = (pressed: boolean) => ({ width: 56, height: 56, borderRadius: 28, alignItems: "center" as const, justifyContent: "center" as const, opacity: pressed ? 0.55 : 1 });

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: C.bg }}>
        <StatusBar barStyle="light-content" />
        <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
          {/* Koka: shigjeta poshtë (si te Apple Music) dhe titulli */}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingTop: 4 }}>
            <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" accessibilityLabel={t("close_action")} style={({ pressed }) => ({ width: 48, height: 48, alignItems: "center", justifyContent: "center", opacity: pressed ? 0.6 : 1 })}>
              <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
                <Path d="M6 9l6 6 6-6" stroke={C.text} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </Pressable>
            <Text style={{ color: C.soft, fontSize: 13, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, textTransform: "uppercase" }}>{t("sounds_title")}</Text>
            <View style={{ width: 48 }} />
          </View>

          <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
            <View style={{ alignItems: "center", marginTop: 12 }}>
              <SoundCover sound={sound} size={cover} colors={C} />
            </View>

            <Text style={{ color: C.text, fontSize: 24, fontFamily: "Inter_700Bold", marginTop: 24 }} numberOfLines={1}>
              {nameOf(sound.id)}
            </Text>
            <Text style={{ color: C.soft, fontSize: 15, fontFamily: "Inter_500Medium", marginTop: 4 }} numberOfLines={1}>
              {sound.kind === "music" ? t("sounds_group_music") : t("sounds_group_noise")} · {t("sounds_loops")}
            </Text>

            {/* Vija e kohës: tërhiqet me gisht */}
            <View style={{ marginTop: 18 }}>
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

            {/* Mbrapa · Luaj/Ndalo · Përpara */}
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 28, marginTop: 14 }}>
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
                style={({ pressed }) => ({ width: 76, height: 76, borderRadius: 38, alignItems: "center", justifyContent: "center", backgroundColor: C.text, opacity: pressed ? 0.75 : 1 })}
              >
                <PlayGlyph playing={s.playing} size={34} color={C.bg} />
              </Pressable>
              <Pressable onPress={() => { haptics.tap(); void skipSleepSound(1, nameOf); }} accessibilityRole="button" accessibilityLabel={t("sounds_next")} style={({ pressed }) => ctrl(pressed)}>
                <SkipGlyph dir={1} size={30} color={C.text} />
              </Pressable>
            </View>

            {/* Zëri */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 18 }}>
              <VolumeGlyph size={20} color={C.soft} loud={false} />
              <View style={{ flex: 1 }}>
                <Scrubber
                  value={volDrag ?? s.volume}
                  max={1}
                  onChange={(v) => {
                    setVolDrag(v);
                    setSleepVolume(v);
                  }}
                  onCommit={(v) => {
                    setSleepVolume(v);
                    setVolDrag(null);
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
              <TimerGlyph size={18} color={C.soft} />
              <Text style={{ color: C.soft, fontSize: 14, fontFamily: "Inter_600SemiBold" }}>
                {left != null ? t("sounds_stops_in", { t: formatClock(left) }) : t("sounds_timer")}
              </Text>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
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
                      minHeight: 40,
                      paddingHorizontal: 14,
                      borderRadius: 20,
                      justifyContent: "center",
                      borderWidth: 1,
                      borderColor: on ? C.soft : C.line,
                      backgroundColor: on || pressed ? C.buttonOn : C.button,
                    })}
                  >
                    <Text style={{ color: on ? C.text : C.soft, fontSize: 14, fontFamily: "Inter_600SemiBold" }}>
                      {m == null ? t("sounds_timer_off") : t("sounds_minutes", { n: m })}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Lista */}
            {groups.map((g) => (
              <View key={g.key} style={{ marginTop: 28 }}>
                <Text style={{ color: C.text, fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 8 }}>{g.title}</Text>
                {g.list.map((x) => (
                  <Row key={x.id} sound={x} active={x.id === s.id} playing={s.playing} onPress={() => play(x.id)} colors={C} name={nameOf(x.id)} />
                ))}
              </View>
            ))}

            <Text style={{ color: C.faint, fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 24, lineHeight: 19 }}>{t("sounds_tip")}</Text>
          </ScrollView>
        </SafeAreaView>
      </GestureHandlerRootView>
    </Modal>
  );
}

