import { activityDay, activityLog, isMilestoneEvent, lastSevenDays } from "@/lib/baby/activities";
import { parseTimer, timerMinutes } from "@/lib/baby/activityTimer";
import { BABY_NAMES, filterNames } from "@/lib/parent/babyNames";
import { hasRegionNames, usedInRegion } from "@/lib/parent/regionNames";
import { regionsFor } from "@/lib/region/region";
import { EMPTY_VISIT, addQuestion, reminderTimes, removeQuestion, toggleQuestion } from "@/lib/parent/doctorVisit";
import { csvEscape } from "@/lib/csv";
import { translations } from "@/lib/i18n/translations";
import type { TimelineEvent } from "@/lib/state/babyTypes";

jest.mock("@react-native-async-storage/async-storage", () => ({ getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() }));

const event = (over: Partial<TimelineEvent>): TimelineEvent =>
  ({ id: "a", title: "x", date: new Date(2026, 11, 19, 10, 0).toISOString(), deletedAt: null, archivedAt: null, ...over }) as TimelineEvent;

describe("aktivitetet", () => {
  const day = new Date(2026, 11, 19, 18, 0);
  const list = [
    event({ id: "1", activity: { kind: "pump", durationMin: 15, amountMl: 80 } }),
    event({ id: "2", activity: { kind: "pump", durationMin: null, amountMl: 60 } }),
    event({ id: "3", date: new Date(2026, 11, 18, 23, 50).toISOString(), activity: { kind: "pump", durationMin: 10, amountMl: 40 } }),
    event({ id: "4", deletedAt: "2026-12-19T09:00:00Z", activity: { kind: "pump", durationMin: 5, amountMl: 500 } }),
    event({ id: "5" }),
  ];

  it("mbledh vetëm ditën, pa të fshirat dhe pa ngjarjet e tjera", () => {
    const d = activityDay(activityLog(list), "pump", day);
    expect(d).toMatchObject({ ml: 140, minutes: 15, count: 2 });
  });

  it("aktiviteti s'është moment kyç; ngjarja e zakonshme po", () => {
    expect(isMilestoneEvent(list[0])).toBe(false);
    expect(isMilestoneEvent(list[4])).toBe(true);
  });

  it("shtatë ditë, nga më e vjetra te sot", () => {
    const days = lastSevenDays(day);
    expect(days).toHaveLength(7);
    expect(days[6].getDate()).toBe(19);
    expect(days[0].getDate()).toBe(13);
  });

  it("kronometri i harruar ndalet te 360 minuta; teksti i prishur s'e rrëzon", () => {
    const t = { kind: "walk" as const, startedAt: new Date(2026, 11, 17, 8, 0).toISOString(), childId: null };
    expect(timerMinutes(t, day)).toBe(360);
    expect(parseTimer("{prishur")).toBeNull();
    expect(parseTimer(JSON.stringify({ kind: "fluturim", startedAt: t.startedAt }))).toBeNull();
  });
});

describe("emrat", () => {
  it("pa dyfishime, me kuptim në të dyja gjuhët dhe me përkthim të prejardhjes", () => {
    const keys = BABY_NAMES.map((n) => n.name);
    expect(new Set(keys).size).toBe(keys.length);
    for (const n of BABY_NAMES) {
      expect(n.sq.trim()).not.toBe("");
      expect(n.en.trim()).not.toBe("");
      if (n.origin !== "sq") expect(translations.sq).toHaveProperty(`names_origin_${n.origin}`);
    }
  });

  it("kërkon pa theksa, sipas gjinisë dhe te të ruajturit", () => {
    const base = { gender: "all" as const, query: "", albanianOnly: false, region: null, saved: null };
    expect(filterNames({ ...base, gender: "f" }, "sq").every((n) => n.gender === "f")).toBe(true);
    const first = BABY_NAMES[0];
    expect(filterNames({ ...base, query: first.name.toUpperCase() }, "sq")).toContain(first);
    expect(filterNames({ ...base, saved: new Set([first.name]) }, "sq").every((n) => n.name === first.name)).toBe(true);
    expect(filterNames({ ...base, query: "zzzz" }, "sq")).toEqual([]);
    expect(filterNames({ ...base, query: "lukasz" }, "sq")[0].name).toBe("Łukasz");
  });

  it("çdo vend i listës ka mjaft emra për vajza dhe djem; grupet janë të njohura", () => {
    const codes = regionsFor("sq").map((r) => r.code).filter((c) => c !== "ZZ");
    for (const c of codes) {
      expect(hasRegionNames(c)).toBe(true);
      for (const g of ["f", "m"]) expect([c, g, BABY_NAMES.filter((n) => n.gender === g && usedInRegion(n, c)).length >= 25]).toEqual([c, g, true]);
    }
    for (const n of BABY_NAMES) expect([n.name, codes.some((c) => usedInRegion(n, c))]).toEqual([n.name, true]);
    expect(hasRegionNames("ZZ")).toBe(false);
    expect(hasRegionNames(null)).toBe(false);
  });

  it("vendi ngushton listën, por kërkimi dhe të ruajturit gjejnë çdo emër", () => {
    const de = { gender: "all" as const, query: "", albanianOnly: false, region: "DE", saved: null };
    const names = filterNames(de, "sq").map((n) => n.name);
    expect(names).toContain("Lukas");
    expect(names).not.toContain("Agim");
    expect(filterNames({ ...de, query: "agim" }, "sq").map((n) => n.name)).toContain("Agim");
    expect(filterNames({ ...de, query: "luka" }, "sq")[0].name).toBe("Lukas");
    expect(filterNames({ ...de, saved: new Set(["Agim"]) }, "sq").map((n) => n.name)).toEqual(["Agim"]);
  });
});

describe("vizita te mjeku", () => {
  it("pyetja shtohet, shënohet dhe hiqet; bosh s'ndryshon asgjë", () => {
    expect(addQuestion(EMPTY_VISIT, "   ")).toBe(EMPTY_VISIT);
    const one = addQuestion(EMPTY_VISIT, " Sa duhet të flejë? ");
    expect(one.questions[0]).toMatchObject({ text: "Sa duhet të flejë?", done: false });
    const id = one.questions[0].id;
    expect(toggleQuestion(one, id).questions[0].done).toBe(true);
    expect(removeQuestion(one, id).questions).toEqual([]);
  });

  it("kujtesat: një ditë para në 18:00 dhe 2 orë para; koha e kaluar s'jep kujtesë", () => {
    const now = new Date(2026, 11, 19, 9, 0);
    const r = reminderTimes(new Date(2026, 11, 22, 10, 30).toISOString(), now);
    expect(r.dayBefore).toEqual(new Date(2026, 11, 21, 18, 0));
    expect(r.hoursBefore).toEqual(new Date(2026, 11, 22, 8, 30));
    expect(reminderTimes(new Date(2026, 11, 19, 10, 0).toISOString(), now)).toEqual({ dayBefore: null, hoursBefore: null });
    expect(reminderTimes(null, now)).toEqual({ dayBefore: null, hoursBefore: null });
  });
});

it("CSV: thonjëzat dyfishohen dhe formulat s'ekzekutohen", () => {
  expect(csvEscape('tha "po"')).toBe('"tha ""po"""');
  expect(csvEscape("=1+1")).not.toMatch(/^"?=/);
});
