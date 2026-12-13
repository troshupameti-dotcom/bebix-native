import type { TranslationKey } from "@/lib/i18n/translations";

/**
 * Tingujt e gjumit te Modaliteti i natës. Të gjithë janë krijuar nga scripts/generate-sleep-sounds.py (matematikë, jo
 * regjistrime të huaja): zhurmat e natyrës dhe të shtëpisë që i qetësojnë bebet, dhe muzikë e butë me ninulla, melodi
 * pa pronar prej shekujsh (Brahms, "Twinkle", "Frère Jacques"). Secili përsëritet pa ndërprerje.
 */
export type SleepSoundKind = "noise" | "music";
export type SleepGlyph =
  | "noise" | "rain" | "storm" | "flame" | "wave" | "stream" | "wind" | "heart" | "womb" | "shush" | "fan" | "dryer"
  | "car" | "night" | "note" | "box" | "piano" | "harp" | "lotus" | "bowl" | "star";

export type SleepSound = {
  id: string;
  kind: SleepSoundKind;
  nameKey: TranslationKey;
  glyph: SleepGlyph;
  source: number;
};

export const SLEEP_SOUNDS: SleepSound[] = [
  { id: "white-noise", kind: "noise", nameKey: "sound_white_noise", glyph: "noise", source: require("@/assets/sounds/white-noise.mp3") },
  { id: "pink-noise", kind: "noise", nameKey: "sound_pink_noise", glyph: "noise", source: require("@/assets/sounds/pink-noise.mp3") },
  { id: "brown-noise", kind: "noise", nameKey: "sound_brown_noise", glyph: "noise", source: require("@/assets/sounds/brown-noise.mp3") },
  { id: "womb", kind: "noise", nameKey: "sound_womb", glyph: "womb", source: require("@/assets/sounds/womb.mp3") },
  { id: "heartbeat", kind: "noise", nameKey: "sound_heartbeat", glyph: "heart", source: require("@/assets/sounds/heartbeat.mp3") },
  { id: "shush", kind: "noise", nameKey: "sound_shush", glyph: "shush", source: require("@/assets/sounds/shush.mp3") },
  { id: "rain", kind: "noise", nameKey: "sound_rain", glyph: "rain", source: require("@/assets/sounds/rain.mp3") },
  { id: "storm", kind: "noise", nameKey: "sound_storm", glyph: "storm", source: require("@/assets/sounds/storm.mp3") },
  { id: "fireplace", kind: "noise", nameKey: "sound_fireplace", glyph: "flame", source: require("@/assets/sounds/fireplace.mp3") },
  { id: "ocean", kind: "noise", nameKey: "sound_ocean", glyph: "wave", source: require("@/assets/sounds/ocean.mp3") },
  { id: "stream", kind: "noise", nameKey: "sound_stream", glyph: "stream", source: require("@/assets/sounds/stream.mp3") },
  { id: "wind", kind: "noise", nameKey: "sound_wind", glyph: "wind", source: require("@/assets/sounds/wind.mp3") },
  { id: "crickets", kind: "noise", nameKey: "sound_crickets", glyph: "night", source: require("@/assets/sounds/crickets.mp3") },
  { id: "fan", kind: "noise", nameKey: "sound_fan", glyph: "fan", source: require("@/assets/sounds/fan.mp3") },
  { id: "hair-dryer", kind: "noise", nameKey: "sound_hair_dryer", glyph: "dryer", source: require("@/assets/sounds/hair-dryer.mp3") },
  { id: "car-ride", kind: "noise", nameKey: "sound_car_ride", glyph: "car", source: require("@/assets/sounds/car-ride.mp3") },
  { id: "brahms", kind: "music", nameKey: "sound_brahms", glyph: "note", source: require("@/assets/sounds/brahms.mp3") },
  { id: "twinkle", kind: "music", nameKey: "sound_twinkle", glyph: "star", source: require("@/assets/sounds/twinkle.mp3") },
  { id: "frere-jacques", kind: "music", nameKey: "sound_frere_jacques", glyph: "harp", source: require("@/assets/sounds/frere-jacques.mp3") },
  { id: "music-box", kind: "music", nameKey: "sound_music_box", glyph: "box", source: require("@/assets/sounds/music-box.mp3") },
  { id: "piano", kind: "music", nameKey: "sound_piano", glyph: "piano", source: require("@/assets/sounds/piano.mp3") },
  { id: "harp", kind: "music", nameKey: "sound_harp", glyph: "harp", source: require("@/assets/sounds/harp.mp3") },
  { id: "meditation", kind: "music", nameKey: "sound_meditation", glyph: "lotus", source: require("@/assets/sounds/meditation.mp3") },
  { id: "bowls", kind: "music", nameKey: "sound_bowls", glyph: "bowl", source: require("@/assets/sounds/bowls.mp3") },
  { id: "stars", kind: "music", nameKey: "sound_stars", glyph: "star", source: require("@/assets/sounds/stars.mp3") },
  { id: "ocean-calm", kind: "music", nameKey: "sound_ocean_calm", glyph: "wave", source: require("@/assets/sounds/ocean-calm.mp3") },
  { id: "rain-piano", kind: "music", nameKey: "sound_rain_piano", glyph: "piano", source: require("@/assets/sounds/rain-piano.mp3") },
];

export function soundById(id: string | null | undefined): SleepSound | null {
  return SLEEP_SOUNDS.find((s) => s.id === id) ?? null;
}

/** Tingulli pas/para këtij, në rreth (pas të fundit vjen i pari). */
export function neighbourSound(id: string | null, step: 1 | -1): SleepSound {
  const i = SLEEP_SOUNDS.findIndex((s) => s.id === id);
  if (i < 0) return SLEEP_SOUNDS[0];
  const n = SLEEP_SOUNDS.length;
  return SLEEP_SOUNDS[(i + step + n) % n];
}

/** Kohëmatësi i gjumit: minutat që zgjedh prindi (null = pa ndalim). */
export const SLEEP_TIMERS: (number | null)[] = [null, 15, 30, 45, 60, 90];

/** "1:05", "12:40": koha si te luajtësit e muzikës. */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
