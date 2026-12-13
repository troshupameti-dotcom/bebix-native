import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from "expo-audio";
import { SLEEP_SOUNDS, SLEEP_TIMERS, neighbourSound, soundById, type SleepSound } from "@/lib/sleepSounds/catalog";
import { logWarn } from "@/lib/log";

/**
 * Luajtësi i vetëm i tingujve të gjumit, jashtë çdo ekrani: muzika vazhdon kur prindi mbyll Modalitetin e natës,
 * kalon te një skedë tjetër ose fik ekranin (luajtja në sfond, me kontrollet në ekranin e kyçur).
 *
 * Kohëmatësi i gjumit: kur mbaron, zëri ulet ngadalë për 10 sekonda dhe pastaj ndalet, që bebi të mos zgjohet nga
 * një heshtje e papritur.
 */

export type SleepPlayerState = {
  id: string | null;
  playing: boolean;
  /** Kur ndalet vetë (ms), ose null pa kohëmatës. */
  timerEnd: number | null;
  /** Minutat e zgjedhura për kohëmatësin, ose null. */
  timerMin: number | null;
  volume: number;
  /** Tingulli tjetër zgjidhet rastësisht (përpara/mbrapa dhe kur mbaron një pa përsëritje). */
  shuffle: boolean;
  /** Tingulli përsëritet pa fund (parazgjedhja); i fikur, kur mbaron kalon te tjetri. */
  repeat: boolean;
};

export type SleepProgress = { currentTime: number; duration: number };

const STORAGE_KEY = "troa_sleep_sounds_v1";
const FADE_MS = 10_000;

let player: AudioPlayer | null = null;
let modeReady = false;
let state: SleepPlayerState = { id: null, playing: false, timerEnd: null, timerMin: 30, volume: 0.7, shuffle: false, repeat: true };
let progress: SleepProgress = { currentTime: 0, duration: 0 };
let timer: ReturnType<typeof setTimeout> | null = null;
let fade: ReturnType<typeof setInterval> | null = null;
let lockTitle = "";
/** Emri i tingullit në gjuhën e app-it (për ekranin e kyçur kur kalon vetë te tjetri). */
let titleOf: (id: string) => string = () => "";

export function setSleepTitleResolver(fn: (id: string) => string) {
  titleOf = fn;
}
let loaded = false;

const listeners = new Set<() => void>();
const progressListeners = new Set<() => void>();

function emit(patch: Partial<SleepPlayerState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function persist() {
  void AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ id: state.id, timerMin: state.timerMin, volume: state.volume, shuffle: state.shuffle, repeat: state.repeat })
  ).catch(() => {});
}

/** Sa hapet app-i: kujton tingullin, kohëmatësin dhe zërin e fundit (pa nisur luajtjen). */
export async function loadSleepPrefs(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const v = JSON.parse(raw) as Partial<SleepPlayerState>;
    emit({
      id: soundById(v.id ?? null)?.id ?? null,
      // vetëm një nga zgjedhjet e tanishme (15 min u hoq më 14 dhjetor)
      timerMin: SLEEP_TIMERS.includes(v.timerMin ?? null) ? (v.timerMin ?? null) : state.timerMin,
      volume: typeof v.volume === "number" ? Math.min(1, Math.max(0, v.volume)) : state.volume,
      shuffle: v.shuffle === true,
      repeat: v.repeat !== false,
    });
  } catch {
    // ruajtja s'u lexua: mbeten parazgjedhjet
  }
}

function onStatus(s: AudioStatus) {
  progress = { currentTime: s.currentTime ?? 0, duration: s.duration ?? 0 };
  progressListeners.forEach((l) => l());
  if (s.didJustFinish && !state.repeat) {
    // Pa përsëritje: kalon te tingulli tjetër (ose një i rastësishëm).
    const next = nextSound(1);
    void playSleepSound(next.id, titleOf(next.id));
    return;
  }
  if (s.playing !== state.playing && !fade) emit({ playing: s.playing });
}

/** Tingulli tjetër/i mëparshëm; me "rastësisht", një tjetër i çfarëdoshëm (jo ai që luan). */
function nextSound(step: 1 | -1): SleepSound {
  if (!state.shuffle) return neighbourSound(state.id, step);
  const others = SLEEP_SOUNDS.filter((x) => x.id !== state.id);
  return others[Math.floor(Math.random() * others.length)] ?? SLEEP_SOUNDS[0];
}

export function toggleSleepShuffle() {
  emit({ shuffle: !state.shuffle });
  persist();
}

export function toggleSleepRepeat() {
  emit({ repeat: !state.repeat });
  if (player) player.loop = state.repeat;
  persist();
}

function ensurePlayer(): AudioPlayer {
  if (player) return player;
  player = createAudioPlayer(null, { updateInterval: 500 });
  player.loop = state.repeat;
  player.addListener("playbackStatusUpdate", onStatus);
  return player;
}

async function ensureMode() {
  if (modeReady) return;
  modeReady = true;
  try {
    // "doNotMix": kërkohet për kontrollet në ekranin e kyçur; pa to Android-i e ndal pas ~3 minutash në sfond.
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: "doNotMix" });
  } catch (e) {
    modeReady = false;
    logWarn("Mënyra e zërit s'u vendos:", e);
  }
}

function clearTimers() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (fade) clearInterval(fade);
  fade = null;
}

function armTimer() {
  clearTimers();
  if (state.timerMin == null || !state.playing) {
    if (state.timerEnd !== null) emit({ timerEnd: null });
    return;
  }
  const end = Date.now() + state.timerMin * 60_000;
  emit({ timerEnd: end });
  timer = setTimeout(fadeOutAndStop, Math.max(0, end - Date.now() - FADE_MS));
}

function fadeOutAndStop() {
  const p = player;
  if (!p) return;
  const from = state.volume;
  const started = Date.now();
  fade = setInterval(() => {
    const k = Math.min(1, (Date.now() - started) / FADE_MS);
    p.volume = from * (1 - k);
    if (k >= 1) {
      clearTimers();
      p.pause();
      p.volume = state.volume;
      emit({ playing: false, timerEnd: null });
    }
  }, 250);
}

function setLockScreen(active: boolean) {
  try {
    player?.setActiveForLockScreen(active, active ? { title: lockTitle, artist: "TROA" } : undefined, {
      showSeekBackward: false,
      showSeekForward: false,
    });
  } catch {
    // ekrani i kyçur s'është kritik
  }
}

/** Luan tingullin `id` (nga fillimi, nëse është tjetër nga ai që luan). `title` shfaqet në ekranin e kyçur. */
export async function playSleepSound(id: string, title: string): Promise<void> {
  const sound = soundById(id);
  if (!sound) return;
  await ensureMode();
  const p = ensurePlayer();
  lockTitle = title;
  if (state.id !== id || !p.isLoaded) {
    p.replace(sound.source);
    p.loop = state.repeat;
    progress = { currentTime: 0, duration: 0 };
    progressListeners.forEach((l) => l());
  }
  clearTimers();
  p.volume = state.volume;
  p.play();
  emit({ id, playing: true });
  persist();
  armTimer();
  setLockScreen(true);
}

export function pauseSleepSound() {
  clearTimers();
  if (player) {
    player.pause();
    player.volume = state.volume;
  }
  emit({ playing: false, timerEnd: null });
}

export async function toggleSleepSound(title: (id: string) => string): Promise<void> {
  if (state.playing) return pauseSleepSound();
  const id = state.id ?? neighbourSound(null, 1).id;
  await playSleepSound(id, title(id));
}

export async function skipSleepSound(step: 1 | -1, title: (id: string) => string): Promise<void> {
  const next = nextSound(step);
  if (state.playing) await playSleepSound(next.id, title(next.id));
  else {
    // Pa luajtur: vetëm zgjidhet, si te Spotify kur je në pauzë.
    emit({ id: next.id });
    persist();
    if (player) {
      player.replace(next.source);
      player.loop = state.repeat;
    }
  }
}

export function seekSleepSound(seconds: number) {
  if (!player) return;
  void player.seekTo(Math.max(0, seconds));
  progress = { ...progress, currentTime: Math.max(0, seconds) };
  progressListeners.forEach((l) => l());
}

export function setSleepTimer(min: number | null) {
  emit({ timerMin: min });
  persist();
  armTimer();
}

export function setSleepVolume(v: number) {
  const volume = Math.min(1, Math.max(0, v));
  emit({ volume });
  if (player && !fade) player.volume = volume;
}

/**
 * Gjatë tërheqjes së zërit: ndryshon vetëm zërin e luajtësit, pa njoftuar ekranet (pa rindërtim në çdo lëvizje).
 * Gjendja përditësohet me `setSleepVolume` kur lëshohet gishti.
 */
export function previewSleepVolume(v: number) {
  if (player && !fade) player.volume = Math.min(1, Math.max(0, v));
}

/** Ruhet vetëm kur prindi e lëshon rrëshqitësin (jo 60 herë në sekondë). */
export function commitSleepVolume() {
  persist();
}

/** Gjendja e tanishme (për testet dhe kodin jashtë React-it). */
export function getSleepState(): SleepPlayerState {
  return state;
}

export function useSleepPlayer(): SleepPlayerState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state
  );
}

export function useSleepProgress(): SleepProgress {
  return useSyncExternalStore(
    (l) => {
      progressListeners.add(l);
      return () => progressListeners.delete(l);
    },
    () => progress,
    () => progress
  );
}
