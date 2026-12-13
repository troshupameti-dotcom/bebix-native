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
  /** Fotoja e tingullit (Pixabay, katror), te lista dhe te luajtësi. */
  cover: number;
};

export const SLEEP_SOUNDS: SleepSound[] = [
  { id: "white-noise", kind: "noise", nameKey: "sound_white_noise", glyph: "noise", source: require("@/assets/sounds/white-noise.mp3"), cover: require("@/assets/sounds/covers/white-noise.webp") },
  { id: "pink-noise", kind: "noise", nameKey: "sound_pink_noise", glyph: "noise", source: require("@/assets/sounds/pink-noise.mp3"), cover: require("@/assets/sounds/covers/pink-noise.webp") },
  { id: "brown-noise", kind: "noise", nameKey: "sound_brown_noise", glyph: "noise", source: require("@/assets/sounds/brown-noise.mp3"), cover: require("@/assets/sounds/covers/brown-noise.webp") },
  { id: "womb", kind: "noise", nameKey: "sound_womb", glyph: "womb", source: require("@/assets/sounds/womb.mp3"), cover: require("@/assets/sounds/covers/womb.webp") },
  { id: "heartbeat", kind: "noise", nameKey: "sound_heartbeat", glyph: "heart", source: require("@/assets/sounds/heartbeat.mp3"), cover: require("@/assets/sounds/covers/heartbeat.webp") },
  { id: "shush", kind: "noise", nameKey: "sound_shush", glyph: "shush", source: require("@/assets/sounds/shush.mp3"), cover: require("@/assets/sounds/covers/shush.webp") },
  { id: "rain", kind: "noise", nameKey: "sound_rain", glyph: "rain", source: require("@/assets/sounds/rain.mp3"), cover: require("@/assets/sounds/covers/rain.webp") },
  { id: "storm", kind: "noise", nameKey: "sound_storm", glyph: "storm", source: require("@/assets/sounds/storm.mp3"), cover: require("@/assets/sounds/covers/storm.webp") },
  { id: "fireplace", kind: "noise", nameKey: "sound_fireplace", glyph: "flame", source: require("@/assets/sounds/fireplace.mp3"), cover: require("@/assets/sounds/covers/fireplace.webp") },
  { id: "ocean", kind: "noise", nameKey: "sound_ocean", glyph: "wave", source: require("@/assets/sounds/ocean.mp3"), cover: require("@/assets/sounds/covers/ocean.webp") },
  { id: "stream", kind: "noise", nameKey: "sound_stream", glyph: "stream", source: require("@/assets/sounds/stream.mp3"), cover: require("@/assets/sounds/covers/stream.webp") },
  { id: "wind", kind: "noise", nameKey: "sound_wind", glyph: "wind", source: require("@/assets/sounds/wind.mp3"), cover: require("@/assets/sounds/covers/wind.webp") },
  { id: "crickets", kind: "noise", nameKey: "sound_crickets", glyph: "night", source: require("@/assets/sounds/crickets.mp3"), cover: require("@/assets/sounds/covers/crickets.webp") },
  { id: "fan", kind: "noise", nameKey: "sound_fan", glyph: "fan", source: require("@/assets/sounds/fan.mp3"), cover: require("@/assets/sounds/covers/fan.webp") },
  { id: "hair-dryer", kind: "noise", nameKey: "sound_hair_dryer", glyph: "dryer", source: require("@/assets/sounds/hair-dryer.mp3"), cover: require("@/assets/sounds/covers/hair-dryer.webp") },
  { id: "car-ride", kind: "noise", nameKey: "sound_car_ride", glyph: "car", source: require("@/assets/sounds/car-ride.mp3"), cover: require("@/assets/sounds/covers/car-ride.webp") },
  { id: "brahms", kind: "music", nameKey: "sound_brahms", glyph: "note", source: require("@/assets/sounds/brahms.mp3"), cover: require("@/assets/sounds/covers/brahms.webp") },
  { id: "twinkle", kind: "music", nameKey: "sound_twinkle", glyph: "star", source: require("@/assets/sounds/twinkle.mp3"), cover: require("@/assets/sounds/covers/twinkle.webp") },
  { id: "frere-jacques", kind: "music", nameKey: "sound_frere_jacques", glyph: "harp", source: require("@/assets/sounds/frere-jacques.mp3"), cover: require("@/assets/sounds/covers/frere-jacques.webp") },
  { id: "music-box", kind: "music", nameKey: "sound_music_box", glyph: "box", source: require("@/assets/sounds/music-box.mp3"), cover: require("@/assets/sounds/covers/music-box.webp") },
  { id: "piano", kind: "music", nameKey: "sound_piano", glyph: "piano", source: require("@/assets/sounds/piano.mp3"), cover: require("@/assets/sounds/covers/piano.webp") },
  { id: "harp", kind: "music", nameKey: "sound_harp", glyph: "harp", source: require("@/assets/sounds/harp.mp3"), cover: require("@/assets/sounds/covers/harp.webp") },
  { id: "meditation", kind: "music", nameKey: "sound_meditation", glyph: "lotus", source: require("@/assets/sounds/meditation.mp3"), cover: require("@/assets/sounds/covers/meditation.webp") },
  { id: "bowls", kind: "music", nameKey: "sound_bowls", glyph: "bowl", source: require("@/assets/sounds/bowls.mp3"), cover: require("@/assets/sounds/covers/bowls.webp") },
  { id: "stars", kind: "music", nameKey: "sound_stars", glyph: "star", source: require("@/assets/sounds/stars.mp3"), cover: require("@/assets/sounds/covers/stars.webp") },
  { id: "ocean-calm", kind: "music", nameKey: "sound_ocean_calm", glyph: "wave", source: require("@/assets/sounds/ocean-calm.mp3"), cover: require("@/assets/sounds/covers/ocean-calm.webp") },
  { id: "rain-piano", kind: "music", nameKey: "sound_rain_piano", glyph: "piano", source: require("@/assets/sounds/rain-piano.mp3"), cover: require("@/assets/sounds/covers/rain-piano.webp") },
];

/**
 * Burimi i fotove (licenca e Pixabay: falas, edhe për përdorim tregtar, pa detyrim për emrin e autorit), si te
 * content/recipes/photos.ts. Të prera katror dhe ruajtura si WebP te assets/sounds/covers.
 */
export const COVER_SOURCES: Record<string, string> = {
  "white-noise": "https://pixabay.com/photos/clouds-sky-bright-daylight-light-1282314/",
  "pink-noise": "https://pixabay.com/photos/sunset-sky-clouds-dusk-nature-4086848/",
  "brown-noise": "https://pixabay.com/photos/desert-morocco-dunes-sand-2435404/",
  "womb": "https://pixabay.com/photos/pregnant-maternity-mother-6189040/",
  "heartbeat": "https://pixabay.com/photos/hand-woman-hands-young-human-4746595/",
  "shush": "https://pixabay.com/photos/baby-newborn-child-parenting-4100420/",
  "rain": "https://pixabay.com/photos/drops-rain-wet-water-water-drop-1436231/",
  "storm": "https://pixabay.com/photos/thunder-flash-storm-sky-night-4963719/",
  "fireplace": "https://pixabay.com/photos/fire-flame-heat-fireplace-hot-3792951/",
  "ocean": "https://pixabay.com/photos/beach-sea-sunset-sun-sunlight-1751455/",
  "stream": "https://pixabay.com/photos/river-bach-long-exposure-2951997/",
  "wind": "https://pixabay.com/photos/field-agriculture-wheat-field-6503202/",
  "crickets": "https://pixabay.com/photos/starry-sky-flower-meadow-night-5410078/",
  "fan": "https://pixabay.com/photos/black-fan-air-926117/",
  "hair-dryer": "https://pixabay.com/photos/hairdryer-hair-dryer-equipment-295616/",
  "car-ride": "https://pixabay.com/photos/road-night-long-exposure-car-10399093/",
  "brahms": "https://pixabay.com/photos/baby-child-sleeping-asleep-napping-21998/",
  "twinkle": "https://pixabay.com/photos/starry-sky-stars-night-sky-nature-10222199/",
  "frere-jacques": "https://pixabay.com/photos/church-church-tower-dusk-bell-tower-8615302/",
  "music-box": "https://pixabay.com/photos/music-box-music-box-sound-audio-4909171/",
  "piano": "https://pixabay.com/photos/piano-piano-keys-musical-instrument-7622920/",
  "harp": "https://pixabay.com/photos/harp-music-stringed-instrument-4865391/",
  "meditation": "https://pixabay.com/photos/tea-light-light-worships-2692556/",
  "bowls": "https://pixabay.com/photos/shaman-symbol-to-heal-vibration-4758414/",
  "stars": "https://pixabay.com/photos/constellations-galaxy-stars-sky-2609647/",
  "ocean-calm": "https://pixabay.com/photos/sunset-sea-horizon-dawn-sky-6911736/",
  "rain-piano": "https://pixabay.com/photos/bokeh-lights-wet-gutter-2592859/",
};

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
