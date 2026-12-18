/**
 * Pamja e panelit të adminit: ngjyra e butonave, sfondi dhe kartelat (xham ose të plota).
 *
 * I NJËJTI SKEDAR te web-i (bebix-web/lib/admin/theme.ts) dhe te app-i (lib/admin/theme.ts): ndryshoji bashkë.
 * Zgjedhja ruhet te llogaria (`user_metadata.admin_theme`), ndaj web-i dhe app-i tregojnë të njëjtën pamje. Prek
 * vetëm panelin e adminit; dyqani dhe app-i i klientëve s'ndryshojnë.
 */

export type AdminTheme = { accent: string; bg: string; finish: "glass" | "solid" };
export type Tone = "light" | "dark";
/** Njollë ngjyre: qendra, rrezja (në % të ekranit) dhe ngjyra. E njëjta vizatohet me CSS dhe me SVG. */
export type Blob = { x: number; y: number; rx: number; ry: number; color: string };
export type Background = {
  key: string;
  label: string;
  group: "ngjyra" | "natyra" | "thjeshte";
  tone: Tone;
  base: string;
  blobs?: Blob[];
  /** Foto te /admin-bg/{key}.webp (dhe -p portret, -t e vogël). */
  photo?: boolean;
  /** Sa e mbulon fotoja velin e errët ose të çelët, që teksti të lexohet. */
  veil?: number;
};

export const ACCENTS: { key: string; label: string; hex: string }[] = [
  { key: "troa", label: "E gjelbra e TROA-s", hex: "#1F3D38" },
  { key: "smerald", label: "Smerald", hex: "#0B7A55" },
  { key: "blu", label: "Blu", hex: "#0A64E0" },
  { key: "deti", label: "Blu deti", hex: "#0E7490" },
  { key: "indigo", label: "Indigo", hex: "#4F46E5" },
  { key: "vjollce", label: "Vjollcë", hex: "#8535D6" },
  { key: "roze", label: "Rozë", hex: "#CF2E6E" },
  { key: "kuqe", label: "E kuqe", hex: "#CC2936" },
  { key: "portokalli", label: "Portokalli", hex: "#C2410C" },
  { key: "ari", label: "Ar", hex: "#E9B949" },
  { key: "grafit", label: "Grafit", hex: "#2B2D33" },
  { key: "perle", label: "Perlë", hex: "#F2F2F7" },
];

const b = (x: number, y: number, rx: number, ry: number, color: string): Blob => ({ x, y, rx, ry, color });

/** Fotot e natyrës: liqeni dhe parku janë tonat, të tjerat CC0 ose Public Domain (shih public/admin-bg/BURIMI.md te web-i). */
const photo = (key: string, label: string, base: string): Background => ({ key, label, group: "natyra", tone: "dark", base, photo: true, veil: 0.34 });

export const BACKGROUNDS: Background[] = [
  { key: "mengjes", label: "Mëngjes", group: "ngjyra", tone: "light", base: "#F8EDE6", blobs: [b(8, 6, 60, 62, "#FFC3A0"), b(96, 12, 58, 60, "#FFB0C8"), b(88, 98, 66, 62, "#A9DED2"), b(6, 96, 52, 52, "#FFE1A8")] },
  { key: "akuarel", label: "Akuarel", group: "ngjyra", tone: "light", base: "#EAF0FF", blobs: [b(6, 8, 62, 60, "#A8C8FF"), b(96, 4, 56, 62, "#D3B8FF"), b(80, 100, 64, 58, "#9FE6E4"), b(10, 100, 50, 46, "#FFC9E4")] },
  { key: "muzg", label: "Muzg", group: "ngjyra", tone: "dark", base: "#1A1038", blobs: [b(4, 100, 70, 62, "#9A2F55"), b(96, 4, 64, 62, "#4A2AA0"), b(62, 104, 52, 42, "#8A3A17"), b(10, 0, 52, 50, "#1E3F8F")] },
  { key: "aurora", label: "Aurora", group: "ngjyra", tone: "dark", base: "#07131F", blobs: [b(18, 4, 66, 58, "#0C6A55"), b(90, 14, 54, 62, "#3C2E96"), b(70, 100, 64, 52, "#0C5A78"), b(4, 98, 46, 46, "#5A2280")] },
  { key: "oqean", label: "Oqean", group: "ngjyra", tone: "dark", base: "#04182B", blobs: [b(90, 2, 66, 64, "#0A5F9E"), b(6, 60, 56, 60, "#0B6B74"), b(84, 104, 58, 46, "#1B3C9C")] },
  { key: "smerald", label: "Smerald", group: "ngjyra", tone: "dark", base: "#04201A", blobs: [b(6, 4, 62, 62, "#0E6E4E"), b(98, 60, 56, 66, "#0B5C5A"), b(40, 106, 60, 44, "#4C6A16")] },
  { key: "rubin", label: "Rubin", group: "ngjyra", tone: "dark", base: "#220812", blobs: [b(94, 4, 64, 62, "#8C1C3C"), b(4, 98, 62, 60, "#7A3212"), b(10, 4, 48, 48, "#5B1A66")] },
  photo("liqen", "Liqeni", "#222415"),
  photo("male", "Malet", "#131C27"),
  photo("aurora-polare", "Aurora polare", "#0D1822"),
  photo("lumi", "Lumi në muzg", "#1B140F"),
  photo("perendim", "Perëndimi", "#1B0702"),
  photo("agim", "Agimi", "#0A0714"),
  photo("qielli", "Qielli mbi det", "#13191C"),
  photo("livadh", "Livadhi", "#14171A"),
  photo("park", "Parku", "#282919"),
  photo("duna", "Dunat", "#14171A"),
  { key: "bardhe", label: "E bardhë", group: "thjeshte", tone: "light", base: "#F5F5F7" },
  { key: "zeze", label: "E zezë", group: "thjeshte", tone: "dark", base: "#0A0A0C" },
];

export const BG_GROUPS: { key: Background["group"]; label: string }[] = [
  { key: "ngjyra", label: "Ngjyra të pasura" },
  { key: "natyra", label: "Natyra" },
  { key: "thjeshte", label: "Të thjeshta" },
];

export const DEFAULT_THEME: AdminTheme = { accent: "troa", bg: "mengjes", finish: "glass" };

const HEX = /^#[0-9a-f]{6}$/i;

/** Çdo vlerë e panjohur (e vjetër, e prishur) kthehet te parazgjedhja: nga llogaria s'hyn dot CSS i huaj. */
export function readTheme(value: unknown): AdminTheme {
  const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const accent = typeof v.accent === "string" && (ACCENTS.some((a) => a.key === v.accent) || HEX.test(v.accent)) ? v.accent : DEFAULT_THEME.accent;
  const bg = BACKGROUNDS.some((x) => x.key === v.bg) ? (v.bg as string) : DEFAULT_THEME.bg;
  return { accent, bg, finish: v.finish === "solid" ? "solid" : "glass" };
}

export const sameTheme = (a: AdminTheme, c: AdminTheme) => a.accent === c.accent && a.bg === c.bg && a.finish === c.finish;
export const backgroundOf = (t: AdminTheme): Background => BACKGROUNDS.find((x) => x.key === t.bg) ?? BACKGROUNDS[0];
export const accentHex = (t: AdminTheme): string => (HEX.test(t.accent) ? t.accent : (ACCENTS.find((a) => a.key === t.accent) ?? ACCENTS[0]).hex);

// ---- ngjyrat ----

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
/** `amount` = sa pjesë merr ngjyra e dytë (0 deri 1). */
export const mix = (a: string, c: string, amount: number) => toHex(rgb(a).map((v, i) => v + (rgb(c)[i] - v) * amount));
export const alpha = (hex: string, a: number) => `rgba(${rgb(hex).join(", ")}, ${a})`;

function luminance(hex: string): number {
  const [r, g, bl] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}
export function contrast(a: string, c: string): number {
  const [hi, lo] = [luminance(a), luminance(c)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const TONES = {
  light: { page: "#F5F5F7", soft: "#ECECF0", line: "#D2D2D8", surface: "#FFFFFF", surfaceAlt: "#F3F4F6", ink: "#17181C", inkSoft: "#3C3F47", inkFaint: "#565A64", orange: "#8A3F12", orangeBg: "#F8E3D3", good: "#1E6B2C", bad: "#B3261E" },
  dark: { page: "#16181D", soft: "#2A2D35", line: "#454953", surface: "#23262D", surfaceAlt: "#2B2E36", ink: "#F7F7FA", inkSoft: "#DADCE3", inkFaint: "#BCC0CA", orange: "#FFB98A", orangeBg: "#4A2C18", good: "#7FDB94", bad: "#FF9C94" },
} as const;

export type AdminColors = { -readonly [K in keyof (typeof TONES)["light"]]: string } & {
  tone: Tone;
  /** Mbushja e butonave, teksti mbi të, e njëjta ngjyrë si tekst mbi kartelë, dhe pllaka e zbehtë. */
  accent: string;
  onAccent: string;
  accentText: string;
  accentBg: string;
};

/** Ngjyrat e gatshme për ekran: teksti mbi butona dhe theksi mbi kartela dalin gjithmonë të lexueshëm (≥ 4.5:1). */
export function adminColors(theme: AdminTheme): AdminColors {
  const { tone } = backgroundOf(theme);
  const t = TONES[tone];
  const accent = accentHex(theme);
  const accentBg = mix(t.surface, accent, tone === "dark" ? 0.34 : 0.14);
  const toward = tone === "dark" ? "#FFFFFF" : "#000000";
  let accentText = accent;
  for (let i = 1; i <= 20 && Math.min(contrast(accentText, t.surface), contrast(accentText, accentBg), contrast(accentText, t.soft)) < 4.5; i++) {
    accentText = mix(accent, toward, i / 20);
  }
  return { ...t, tone, accent, onAccent: contrast("#FFFFFF", accent) >= 4.5 ? "#FFFFFF" : "#000000", accentText, accentBg };
}
