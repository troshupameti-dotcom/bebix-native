/** "Shtatzënia jote": java kur lindi, ngjarjet me radhë dhe kontraksionet sipas ditës. */
import { buildPregnancyStory } from "@/lib/baby/pregnancyStory";

// eslint-disable-next-line @typescript-eslint/no-require-imports
jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const base = { bumps: [], kicks: [], contractions: [], dueDate: null, birthDate: null };

describe("historiku i shtatzënisë", () => {
  it("3 ditë para datës së pritur = java 39; në datë = java 40; 5 ditë pas = java 40", () => {
    expect(buildPregnancyStory({ ...base, dueDate: "2026-12-10", birthDate: "2026-12-07" })).toMatchObject({ weeksAtBirth: 39, daysEarly: 3 });
    expect(buildPregnancyStory({ ...base, dueDate: "2026-12-10", birthDate: "2026-12-10" })).toMatchObject({ weeksAtBirth: 40, daysEarly: 0 });
    expect(buildPregnancyStory({ ...base, dueDate: "2026-12-10", birthDate: "2026-12-15" })).toMatchObject({ weeksAtBirth: 40, daysEarly: -5 });
    // Datëlindja si ISO e plotë (profili në telefon) lexohet njësoj.
    expect(buildPregnancyStory({ ...base, dueDate: "2026-12-10", birthDate: new Date(2026, 11, 7).toISOString() }).weeksAtBirth).toBe(39);
  });

  it("kontraksionet bashkohen sipas ditës; ngjarjet dalin me radhë; lindja në fund", () => {
    const s = buildPregnancyStory({
      ...base,
      dueDate: "2026-12-10",
      birthDate: "2026-12-08",
      bumps: [{ momentId: "m1", week: 20, date: "2026-07-23T10:00:00.000Z" }],
      kicks: [{ startedAt: "2026-11-01T18:00:00.000Z", kicks: Array.from({ length: 10 }, (_, i) => `2026-11-01T18:${String(i * 2).padStart(2, "0")}:00.000Z`), endedAt: "2026-11-01T18:18:00.000Z" }],
      contractions: [
        { startAt: "2026-12-07T20:00:00.000Z", endAt: "2026-12-07T20:01:00.000Z" },
        { startAt: "2026-12-07T20:06:00.000Z", endAt: "2026-12-07T20:07:00.000Z" },
        { startAt: "2026-12-07T20:12:00.000Z", endAt: null },
      ],
    });
    expect(s.events.map((e) => e.kind)).toEqual(["bump", "kicks", "contractions", "birth"]);
    expect(s.contractionCount).toBe(2);
    expect(s.events.find((e) => e.kind === "kicks")).toMatchObject({ count: 10, minutes: 18 });
    expect(s.hasStory).toBe(true);
  });

  it("pa datë të pritur dhe pa shënime: s'ka histori (karta s'del)", () => {
    expect(buildPregnancyStory({ ...base, birthDate: "2026-05-01" }).hasStory).toBe(false);
  });
});
