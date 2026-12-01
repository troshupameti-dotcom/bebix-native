import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Hëna e kësaj ore, nga NASA ("Dial-a-Moon", Scientific Visualization Studio): pamja e vërtetë me fazën, anën e
 * ndriçuar dhe lëkundjen e saj, për çdo orë të vitit. Domen publik; kredia: NASA's Scientific Visualization Studio
 * (svs.gsfc.nasa.gov). Merret një herë në orë dhe ruhet në telefon; pa rrjet, modaliteti i natës përdor Hënën e
 * vizatuar që vjen me app-in.
 */
const API = "https://svs.gsfc.nasa.gov/api/dialamoon/";
const STORAGE_KEY = "bebix_live_moon_v1";
const REFRESH_MS = 30 * 60_000;
const TIMEOUT_MS = 8000;

export type LiveMoon = {
  /** Ora UTC e pamjes: "YYYY-MM-DDTHH:00". */
  hour: string;
  uri: string;
  /** Sa për qind e ndriçuar (0–100). */
  phase: number | null;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Ora UTC më e afërt (API-ja ka një pamje për çdo orë të plotë). */
export function moonHour(now: Date): string {
  const d = new Date(Math.round(now.getTime() / 3_600_000) * 3_600_000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:00`;
}

/** Vetëm një foto e NASA-s (https; Android s'lejon http). Çdo gjë tjetër refuzohet. */
export function parseDialAMoon(json: unknown, hour: string): LiveMoon | null {
  const o = json as { image?: { url?: unknown }; phase?: unknown } | null;
  const raw = typeof o?.image?.url === "string" ? o.image.url : null;
  if (!raw) return null;
  const uri = raw.replace(/^http:\/\//i, "https://");
  if (!/^https:\/\/svs\.gsfc\.nasa\.gov\/[\w./-]+\.(jpg|jpeg|png)$/i.test(uri)) return null;
  const phase = typeof o?.phase === "number" && Number.isFinite(o.phase) ? Math.round(o.phase) : null;
  return { hour, uri, phase };
}

async function readSaved(): Promise<LiveMoon | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const v = raw ? (JSON.parse(raw) as LiveMoon) : null;
    return v && typeof v.uri === "string" && typeof v.hour === "string" ? v : null;
  } catch {
    return null;
  }
}

/** Hëna e kësaj ore: nga telefoni kur është e së njëjtës orë, përndryshe nga NASA; pa rrjet, e fundit e ruajtur. */
export async function loadLiveMoon(now: Date = new Date()): Promise<LiveMoon | null> {
  const hour = moonHour(now);
  const saved = await readSaved();
  if (saved?.hour === hour) return saved;
  if (typeof fetch !== "function") return saved;
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), TIMEOUT_MS) : null;
  try {
    const res = await fetch(`${API}${hour}`, controller ? { signal: controller.signal } : undefined);
    if (!res.ok) return saved;
    const moon = parseDialAMoon(await res.json(), hour);
    if (!moon) return saved;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(moon)).catch(() => {});
    return moon;
  } catch {
    return saved;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Për qiellin e natës: Hëna e kësaj ore (rifreskohet çdo 30 minuta); null deri sa të vijë ose pa rrjet. */
export function useLiveMoon(): LiveMoon | null {
  const [moon, setMoon] = useState<LiveMoon | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => {
      void loadLiveMoon().then((m) => {
        if (alive && m) setMoon((prev) => (prev?.uri === m.uri ? prev : m));
      });
    };
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  return moon;
}
