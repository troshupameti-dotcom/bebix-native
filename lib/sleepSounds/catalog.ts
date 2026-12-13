import type { TranslationKey } from "@/lib/i18n/translations";

/**
 * Tingujt e gjumit te Modaliteti i natës (Meti, 13 dhjetor: vetëm natyra e vërtetë dhe muzika).
 * - Natyra: regjistrime të vërteta në terren (radio aporee, Public Domain), të përgatitura nga
 *   scripts/prepare-real-sleep-sounds.py.
 * - Muzika dhe ninullat: scripts/generate-sleep-sounds.py, melodi pa pronar prej shekujsh (Brahms, "Twinkle",
 *   "Frère Jacques").
 * Secili përsëritet pa ndërprerje dhe ka videon e vet (Pixabay) te assets/sounds/videos.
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
  /** Fotoja e tingullit (korniza e parë e videos), te lista dhe kur s'luan. */
  cover: number;
  /** Video katrore pa zë që përsëritet (11 s, 480 px), kur tingulli luan. */
  video: number;
};

export const SLEEP_SOUNDS: SleepSound[] = [
  { id: "rain", kind: "noise", nameKey: "sound_rain", glyph: "rain", source: require("@/assets/sounds/rain.mp3"), cover: require("@/assets/sounds/covers/rain.webp"), video: require("@/assets/sounds/videos/rain.mp4") },
  { id: "storm", kind: "noise", nameKey: "sound_storm", glyph: "storm", source: require("@/assets/sounds/storm.mp3"), cover: require("@/assets/sounds/covers/storm.webp"), video: require("@/assets/sounds/videos/storm.mp4") },
  { id: "fireplace", kind: "noise", nameKey: "sound_fireplace", glyph: "flame", source: require("@/assets/sounds/fireplace.mp3"), cover: require("@/assets/sounds/covers/fireplace.webp"), video: require("@/assets/sounds/videos/fireplace.mp4") },
  { id: "ocean", kind: "noise", nameKey: "sound_ocean", glyph: "wave", source: require("@/assets/sounds/ocean.mp3"), cover: require("@/assets/sounds/covers/ocean.webp"), video: require("@/assets/sounds/videos/ocean.mp4") },
  { id: "stream", kind: "noise", nameKey: "sound_stream", glyph: "stream", source: require("@/assets/sounds/stream.mp3"), cover: require("@/assets/sounds/covers/stream.webp"), video: require("@/assets/sounds/videos/stream.mp4") },
  { id: "crickets", kind: "noise", nameKey: "sound_crickets", glyph: "night", source: require("@/assets/sounds/crickets.mp3"), cover: require("@/assets/sounds/covers/crickets.webp"), video: require("@/assets/sounds/videos/crickets.mp4") },
  { id: "brahms", kind: "music", nameKey: "sound_brahms", glyph: "note", source: require("@/assets/sounds/brahms.mp3"), cover: require("@/assets/sounds/covers/brahms.webp"), video: require("@/assets/sounds/videos/brahms.mp4") },
  { id: "twinkle", kind: "music", nameKey: "sound_twinkle", glyph: "star", source: require("@/assets/sounds/twinkle.mp3"), cover: require("@/assets/sounds/covers/twinkle.webp"), video: require("@/assets/sounds/videos/twinkle.mp4") },
  { id: "frere-jacques", kind: "music", nameKey: "sound_frere_jacques", glyph: "harp", source: require("@/assets/sounds/frere-jacques.mp3"), cover: require("@/assets/sounds/covers/frere-jacques.webp"), video: require("@/assets/sounds/videos/frere-jacques.mp4") },
  { id: "music-box", kind: "music", nameKey: "sound_music_box", glyph: "box", source: require("@/assets/sounds/music-box.mp3"), cover: require("@/assets/sounds/covers/music-box.webp"), video: require("@/assets/sounds/videos/music-box.mp4") },
  { id: "piano", kind: "music", nameKey: "sound_piano", glyph: "piano", source: require("@/assets/sounds/piano.mp3"), cover: require("@/assets/sounds/covers/piano.webp"), video: require("@/assets/sounds/videos/piano.mp4") },
  { id: "harp", kind: "music", nameKey: "sound_harp", glyph: "harp", source: require("@/assets/sounds/harp.mp3"), cover: require("@/assets/sounds/covers/harp.webp"), video: require("@/assets/sounds/videos/harp.mp4") },
  { id: "meditation", kind: "music", nameKey: "sound_meditation", glyph: "lotus", source: require("@/assets/sounds/meditation.mp3"), cover: require("@/assets/sounds/covers/meditation.webp"), video: require("@/assets/sounds/videos/meditation.mp4") },
  { id: "bowls", kind: "music", nameKey: "sound_bowls", glyph: "bowl", source: require("@/assets/sounds/bowls.mp3"), cover: require("@/assets/sounds/covers/bowls.webp"), video: require("@/assets/sounds/videos/bowls.mp4") },
  { id: "stars", kind: "music", nameKey: "sound_stars", glyph: "star", source: require("@/assets/sounds/stars.mp3"), cover: require("@/assets/sounds/covers/stars.webp"), video: require("@/assets/sounds/videos/stars.mp4") },
  { id: "ocean-calm", kind: "music", nameKey: "sound_ocean_calm", glyph: "wave", source: require("@/assets/sounds/ocean-calm.mp3"), cover: require("@/assets/sounds/covers/ocean-calm.webp"), video: require("@/assets/sounds/videos/ocean-calm.mp4") },
  { id: "rain-piano", kind: "music", nameKey: "sound_rain_piano", glyph: "piano", source: require("@/assets/sounds/rain-piano.mp3"), cover: require("@/assets/sounds/covers/rain-piano.webp"), video: require("@/assets/sounds/videos/rain-piano.mp4") },
];

/**
 * Burimi i videove (licenca e Pixabay: falas, edhe për përdorim tregtar, pa detyrim për emrin e autorit). Fotot te
 * assets/sounds/covers janë një kornizë e videos.
 */
export const VIDEO_SOURCES: Record<string, string> = {
  "rain": "https://pixabay.com/videos/id-28236/",
  "storm": "https://pixabay.com/videos/id-283428/",
  "fireplace": "https://pixabay.com/videos/id-1971/",
  "ocean": "https://pixabay.com/videos/id-283533/",
  "stream": "https://pixabay.com/videos/id-228847/",
  "crickets": "https://pixabay.com/videos/id-31569/",
  "brahms": "https://pixabay.com/videos/id-170134/",
  "twinkle": "https://pixabay.com/videos/id-183279/",
  "frere-jacques": "https://pixabay.com/videos/id-133840/",
  "music-box": "https://pixabay.com/videos/id-11543/",
  "piano": "https://pixabay.com/videos/id-134486/",
  "harp": "https://pixabay.com/videos/id-53804/",
  "meditation": "https://pixabay.com/videos/id-141825/",
  "bowls": "https://pixabay.com/videos/id-104775/",
  "stars": "https://pixabay.com/videos/id-283431/",
  "ocean-calm": "https://pixabay.com/videos/id-365737/",
  "rain-piano": "https://pixabay.com/videos/id-205006/",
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
// Meti, 14 dhjetor: pa 15 min (shumë pak për gjumin e bebit).
export const SLEEP_TIMERS: (number | null)[] = [null, 30, 45, 60, 90];

/** "1:05", "12:40": koha si te luajtësit e muzikës. */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
