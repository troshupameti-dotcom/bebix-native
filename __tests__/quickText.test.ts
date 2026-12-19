import { parseQuickText, type QuickEntry } from "@/lib/baby/quickText";
import { csvEscape } from "@/lib/csv";

const NOW = new Date(2026, 11, 19, 15, 0);
const hm = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
/** Shkurt, që pritja të lexohet: lloji, vlerat, ora. */
function brief(e: QuickEntry): string {
  switch (e.kind) {
    case "feeding": return [e.type, e.amountMl, e.durationMin, e.side, hm(e.at)].map((x) => x ?? "-").join(" ");
    case "diaper": return `${e.type} ${hm(e.at)}`;
    case "sleep": return `gjumë ${hm(e.startAt)} → ${hm(e.endAt)}`;
    case "activity": return [e.activity, e.durationMin, e.amountMl, hm(e.at)].map((x) => x ?? "-").join(" ");
    case "growth": return [e.weightKg, e.heightCm, hm(e.at)].map((x) => x ?? "-").join(" ");
    case "temperature": return `${e.celsius}° ${hm(e.at)}`;
  }
}
const read = (s: string, now = NOW) => parseQuickText(s, now).entries.map(brief);

describe("shënimi me fjalë", () => {
  it.each([
    ["120 ml", ["bottle 120 - - 19 15:00"]],
    ["hëngri 120ml në 14:30", ["bottle 120 - - 19 14:30"]],
    ["formulë 90 ml para 20 min", ["formula 90 - - 19 14:40"]],
    ["ujë 30 ml ora 13", ["water 30 - - 19 13:00"]],
    ["gji 15 min majtas", ["breast - 15 left 19 15:00"]],
    ["gji majtas dhe djathtas 20 minuta", ["breast - 20 both 19 15:00"]],
    ["pelenë e lagur", ["wet 19 15:00"]],
    ["pelenë me kaka para 2 orësh", ["dirty 19 13:00"]],
    ["pelenë e lagur dhe kaka", ["both 19 15:00"]],
    ["fjeti 40 min", ["gjumë 19 14:20 → 19 15:00"]],
    ["fjeti nga 13 deri 14:30", ["gjumë 19 13:00 → 19 14:30"]],
    ["gjumë 13:00-14:10", ["gjumë 19 13:00 → 19 14:10"]],
    ["fjeti 1 orë e gjysmë", ["gjumë 19 13:30 → 19 15:00"]],
    ["fjeti nga 22 deri 6", ["gjumë 18 22:00 → 19 06:00"]],
    ["nxora 80 ml qumësht", ["pump - 80 19 15:00"]],
    ["koha në bark 10 min", ["tummy 10 - 19 15:00"]],
    ["banjë në 14", ["bath - - 19 14:00"]],
    ["shëtitje gjysmë ore", ["walk 30 - 19 15:00"]],
    ["pesha 6,4 kg dhe 62 cm", ["6.4 - 19 15:00", "- 62 19 15:00"]],
    ["temperatura 37,8", ["37.8° 19 15:00"]],
    ["120 ml në 14:30 dhe pelenë e lagur", ["bottle 120 - - 19 14:30", "wet 19 14:30"]],
    ["120 ml, pelenë me kaka, fjeti 30 min", ["bottle 120 - - 19 15:00", "dirty 19 15:00", "gjumë 19 14:30 → 19 15:00"]],
  ])("shqip: %s", (text, expected) => expect(read(text)).toEqual(expected));

  it.each([
    ["bottle 120 ml at 2:30 pm", ["bottle 120 - - 19 14:30"]],
    ["wet diaper 10 min ago", ["wet 19 14:50"]],
    ["slept 40 min", ["gjumë 19 14:20 → 19 15:00"]],
    ["pumped 80 ml", ["pump - 80 19 15:00"]],
    ["tummy time 5 min and wet diaper", ["tummy 5 - 19 15:00", "wet 19 15:00"]],
  ])("anglisht: %s", (text, expected) => expect(read(text)).toEqual(expected));

  it("ora që ende s'ka ardhur është e djeshmja", () => {
    expect(read("120 ml në 23:00", new Date(2026, 11, 19, 2, 0))).toEqual(["bottle 120 - - 18 23:00"]);
    expect(read("dje në 10:00 120 ml")).toEqual(["bottle 120 - - 18 10:00"]);
  });

  it("kur s'është e qartë, s'hamendëson", () => {
    for (const s of ["pelenë", "fjeti", "përshëndetje", "5000 ml", "pesha 640 kg", "dje 120 ml", "120 ml në 27:00", "koka 40 cm", "temperatura"]) {
      expect(parseQuickText(s, NOW).entries).toEqual([]);
    }
    expect(parseQuickText("120 ml dhe diçka tjetër", NOW)).toMatchObject({ entries: [{ kind: "feeding" }], missed: ["diçka tjetër"] });
    expect(parseQuickText("", NOW)).toEqual({ entries: [], missed: [] });
  });

  it("CSV: thonjëzat dhe formulat s'e prishin skedarin", () => {
    expect(csvEscape('Tha "mama", sot')).toBe('"Tha ""mama"", sot"');
    expect(csvEscape("=1+1")).toBe("'=1+1");
    expect(csvEscape("Banjë")).toBe("Banjë");
  });
});
