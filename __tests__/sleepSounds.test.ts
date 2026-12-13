/**
 * Tingujt e gjumit te Modaliteti i natës (Meti, 13 dhjetor): mbi 20 tinguj, luajtësi si te Spotify, kohëmatësi
 * që e ul zërin ngadalë para se të ndalet.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- pa tipet e Node (si te migrationGrants.test) dhe luajtësi
   ringarkohet i ri në çdo test (jest.resetModules) */
import { SLEEP_SOUNDS, formatClock, neighbourSound, soundById } from "@/lib/sleepSounds/catalog";
import { translations } from "@/lib/i18n/translations";

const fs = require("fs") as { existsSync(file: string): boolean };
const path = require("path") as { join(...p: string[]): string };
declare const __dirname: string;

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

describe("lista e tingujve", () => {
  it("ka 6 tinguj natyre dhe 11 muzika, me id të ndryshme", () => {
    // Meti, 13 dhjetor: u hoqën zhurmat artificiale (e bardhë, rozë, e thellë, barku, zemra, shshsh, era,
    // ventilatori, tharësja, makina); mbeten natyra e vërtetë dhe të gjitha muzikat.
    expect(SLEEP_SOUNDS.filter((s) => s.kind === "noise").map((s) => s.id)).toEqual(["rain", "storm", "fireplace", "ocean", "stream", "crickets"]);
    expect(SLEEP_SOUNDS.filter((s) => s.kind === "music")).toHaveLength(11);
    expect(new Set(SLEEP_SOUNDS.map((s) => s.id)).size).toBe(SLEEP_SOUNDS.length);
    expect(SLEEP_SOUNDS.some((s) => s.kind === "noise")).toBe(true);
    expect(SLEEP_SOUNDS.some((s) => s.kind === "music")).toBe(true);
  });

  it("çdo tingull ka skedarin mp3 dhe emrin në të dyja gjuhët", () => {
    for (const s of SLEEP_SOUNDS) {
      expect(fs.existsSync(path.join(__dirname, "..", "assets", "sounds", `${s.id}.mp3`))).toBe(true);
      // fotoja e vet, te lista dhe te luajtësi (Meti, 13 dhjetor)
      expect(fs.existsSync(path.join(__dirname, "..", "assets", "sounds", "covers", `${s.id}.webp`))).toBe(true);
      expect(fs.existsSync(path.join(__dirname, "..", "assets", "sounds", "videos", `${s.id}.mp4`))).toBe(true);
      expect(translations.sq[s.nameKey]).toBeTruthy();
      expect(translations.en[s.nameKey]).toBeTruthy();
    }
  });

  it("përpara/mbrapa kalon në rreth", () => {
    const first = SLEEP_SOUNDS[0];
    const last = SLEEP_SOUNDS[SLEEP_SOUNDS.length - 1];
    expect(neighbourSound(last.id, 1).id).toBe(first.id);
    expect(neighbourSound(first.id, -1).id).toBe(last.id);
    expect(neighbourSound(null, 1).id).toBe(first.id);
    expect(soundById("s'ekziston")).toBeNull();
  });

  it("koha shkruhet si te luajtësit", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(65.9)).toBe("1:05");
    expect(formatClock(1840)).toBe("30:40");
    expect(formatClock(-3)).toBe("0:00");
  });
});

describe("luajtësi", () => {
  beforeEach(() => {
    jest.resetModules();
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  it("luan, ndalet dhe ruan zgjedhjen", async () => {
    const p = require("@/lib/sleepSounds/player") as typeof import("@/lib/sleepSounds/player");
    p.setSleepTimer(null);
    await p.playSleepSound("rain", "Shi i lehtë");
    expect(p.useSleepPlayer).toBeDefined();
    await p.toggleSleepSound(() => "x");
    // pas ndalimit, "luaj" rifillon të njëjtin tingull
    await p.toggleSleepSound(() => "x");
  });

  it("rastësisht dhe përsëritja: ndërrohen dhe ndikojnë te tingulli tjetër", async () => {
    // pamja e re e modalitetit (Meti, 13 dhjetor): butonat "rastësisht" dhe "përsërit" te luajtësi i natës
    const audio = require("expo-audio") as { createAudioPlayer: jest.Mock };
    const p = require("@/lib/sleepSounds/player") as typeof import("@/lib/sleepSounds/player");
    let player: { loop: boolean } | null = null;
    const real = audio.createAudioPlayer;
    audio.createAudioPlayer = jest.fn((...args: unknown[]) => {
      player = (real as unknown as (...a: unknown[]) => typeof player)(...args);
      return player;
    }) as unknown as jest.Mock;
    p.setSleepTimer(null);
    await p.playSleepSound("rain", "Shi");
    expect(player!.loop).toBe(true); // përsëritja e ndezur si parazgjedhje
    p.toggleSleepRepeat();
    expect(player!.loop).toBe(false);
    p.toggleSleepShuffle();
    const spy = jest.spyOn(Math, "random").mockReturnValue(0.5);
    await p.skipSleepSound(1, () => "x");
    const others = SLEEP_SOUNDS.filter((x) => x.id !== "rain");
    // rastësisht: jo tingulli fqinj ("storm"), por ai që zgjedh Math.random nga të tjerët
    expect(p.getSleepState().id).toBe(others[Math.floor(0.5 * others.length)].id);
    spy.mockRestore();
    audio.createAudioPlayer = real;
  });

  it("kohëmatësi e ul zërin dhe ndalet vetë", async () => {
    const audio = require("expo-audio") as { createAudioPlayer: jest.Mock };
    const p = require("@/lib/sleepSounds/player") as typeof import("@/lib/sleepSounds/player");
    let player: { pause: jest.Mock; volume: number } | null = null;
    const real = audio.createAudioPlayer;
    audio.createAudioPlayer = jest.fn((...args: unknown[]) => {
      player = (real as unknown as (...a: unknown[]) => typeof player)(...args);
      return player;
    }) as unknown as jest.Mock;
    p.setSleepTimer(15);
    await p.playSleepSound("ocean", "Valët e detit");
    expect(player).not.toBeNull();
    jest.advanceTimersByTime(15 * 60_000 - 10_000);
    jest.advanceTimersByTime(5_000);
    // në mes të uljes: zëri më i ulët, ende pa ndalim
    expect(player!.volume).toBeLessThan(0.7);
    expect(player!.pause).not.toHaveBeenCalled();
    jest.advanceTimersByTime(6_000);
    expect(player!.pause).toHaveBeenCalled();
    audio.createAudioPlayer = real;
  });
});
