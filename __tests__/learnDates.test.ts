/**
 * "Mëso", faza 2: datat (tabela e kërkesës), kufijtë e validimit, "A lindi bebja?", mesnata dhe ruajtja në telefon.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  daysUntil,
  dueFromWeek,
  learnMode,
  learnProgress,
  monthFromBirth,
  ringFraction,
  shouldShowBirthPrompt,
  trimester,
  validateBirth,
  validateDue,
  weekFromDue,
  weeksLeft,
  monthsLeft,
  ymdFromParts,
  toYmd,
} from "@/lib/learn/dates";
import { learnStorageKey, loadLearnLocal, normalizeDoctorPhone, saveLearnLocal } from "@/lib/learn/storage";
import { EMERGENCY_NUMBER } from "@/lib/learn/config";

// eslint-disable-next-line @typescript-eslint/no-require-imports -- fabrika e jest.mock ekzekutohet para importeve
jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const TODAY = new Date(2026, 10, 26, 12, 0); // 26 nëntor 2026, mesditë
const plusDays = (n: number, from: Date = TODAY) => toYmd(new Date(from.getFullYear(), from.getMonth(), from.getDate() + n));

describe("tabela e kërkesës (sot 2026-11-26)", () => {
  it("data e pritur 2027-03-14 → java 24, edhe 16 javë, tremujori i dytë", () => {
    expect(weekFromDue("2027-03-14", TODAY)).toBe(24);
    expect(weeksLeft(24)).toBe(16);
    expect(learnProgress({ dueDate: "2027-03-14" }, TODAY)).toEqual({
      mode: "pregnancy",
      week: 24,
      weeksLeft: 16,
      trimester: 2,
      fraction: 0.6,
      duePassed: false,
    });
  });

  it("data e pritur sot → java 40; nesër → 39; 2026-12-16 → 37", () => {
    expect(weekFromDue("2026-11-26", TODAY)).toBe(40);
    expect(weekFromDue("2026-11-27", TODAY)).toBe(39);
    expect(weekFromDue("2026-12-16", TODAY)).toBe(37);
  });

  it("2026-11-10 e ruajtur më parë (ka kaluar): java 40, del 'A lindi bebja?', pa validim", () => {
    const p = learnProgress({ dueDate: "2026-11-10" }, TODAY);
    expect(p).toMatchObject({ mode: "pregnancy", week: 40, weeksLeft: 0, fraction: 1, duePassed: true });
    expect(shouldShowBirthPrompt({ dueDate: "2026-11-10" }, null, TODAY)).toBe(true);
  });

  it("2027-10-01 si datë e re → gabim (shumë larg)", () => {
    expect(validateDue("2027-10-01", TODAY)).toBe("too_far");
  });

  it("datëlindja 2026-08-20 → muaji 3; 2026-11-20 → muaji 1; 2025-01-01 → muaji 12", () => {
    expect(monthFromBirth("2026-08-20", TODAY)).toBe(3);
    expect(monthFromBirth("2026-11-20", TODAY)).toBe(1);
    expect(monthFromBirth("2025-01-01", TODAY)).toBe(12);
    expect(learnProgress({ birthDate: "2026-08-20" }, TODAY)).toEqual({ mode: "postpartum", month: 3, monthsLeft: 9, fraction: 0.25 });
    expect(learnProgress({ birthDate: "2025-01-01" }, TODAY)).toMatchObject({ month: 12, monthsLeft: 0, fraction: 1 });
  });
});

describe("mënyra (s'ruhet, del nga datat)", () => {
  it("pa data → onboarding; data e pritur → javët; datëlindja → muajt (edhe kur ka të dyja)", () => {
    expect(learnMode(null, TODAY)).toBe("onboarding");
    expect(learnMode({}, TODAY)).toBe("onboarding");
    expect(learnMode({ dueDate: "2027-03-14" }, TODAY)).toBe("pregnancy");
    expect(learnMode({ birthDate: "2026-08-20" }, TODAY)).toBe("postpartum");
    expect(learnMode({ birthDate: "2026-08-20", dueDate: "2026-09-01" }, TODAY)).toBe("postpartum");
    expect(learnProgress(null, TODAY)).toEqual({ mode: "onboarding" });
  });

  it("datëlindja në të ardhmen është gabim shtypi, jo muaj pas lindjes", () => {
    expect(learnMode({ birthDate: "2027-01-01" }, TODAY)).toBe("onboarding");
    expect(learnMode({ birthDate: "2027-01-01", dueDate: "2027-03-14" }, TODAY)).toBe("pregnancy");
  });

  it("ISO e plotë nga profili lexohet si datë lokale", () => {
    expect(learnMode({ birthDate: new Date(2026, 7, 20).toISOString() }, TODAY)).toBe("postpartum");
  });
});

describe("validimi i datës së pritur të re: nga −14 deri +273 ditë", () => {
  it("kufijtë", () => {
    expect(validateDue(plusDays(-14), TODAY)).toBeNull();
    expect(validateDue(plusDays(-15), TODAY)).toBe("too_past");
    expect(validateDue(plusDays(273), TODAY)).toBeNull();
    expect(validateDue(plusDays(274), TODAY)).toBe("too_far");
    expect(validateDue(plusDays(0), TODAY)).toBeNull();
    expect(validateDue("jo-datë", TODAY)).toBe("invalid");
    expect(validateDue(null, TODAY)).toBe("invalid");
  });

  it("datëlindja: sot ose më parë, jo në të ardhmen", () => {
    expect(validateBirth(plusDays(0), TODAY)).toBeNull();
    expect(validateBirth("2026-08-20", TODAY)).toBeNull();
    expect(validateBirth(plusDays(1), TODAY)).toBe("future");
    expect(validateBirth("", TODAY)).toBe("invalid");
  });
});

describe("'Nuk e di datën': java → data e pritur", () => {
  it("data = sot + (40 − java) × 7 ditë, dhe kthehet te e njëjta javë", () => {
    expect(dueFromWeek(24, TODAY)).toBe(plusDays(112));
    expect(dueFromWeek(40, TODAY)).toBe(plusDays(0));
    for (let w = 1; w <= 40; w++) {
      const due = dueFromWeek(w, TODAY);
      expect(weekFromDue(due, TODAY)).toBe(w);
      expect(validateDue(due, TODAY)).toBeNull();
    }
  });

  it("java jashtë 1–40 kufizohet", () => {
    expect(dueFromWeek(0, TODAY)).toBe(dueFromWeek(1, TODAY));
    expect(dueFromWeek(45, TODAY)).toBe(dueFromWeek(40, TODAY));
  });
});

describe("'A lindi bebja?'", () => {
  const passed = { dueDate: "2026-11-10" };
  const ago = (days: number, hours = 0) => new Date(TODAY.getTime() - days * 86_400_000 - hours * 3_600_000).toISOString();

  it("vetëm pasi data e pritur ka kaluar (jo në ditën e saj)", () => {
    expect(shouldShowBirthPrompt({ dueDate: plusDays(0) }, null, TODAY)).toBe(false);
    expect(shouldShowBirthPrompt({ dueDate: plusDays(-1) }, null, TODAY)).toBe(true);
    expect(shouldShowBirthPrompt({}, null, TODAY)).toBe(false);
  });

  it("'Jo ende' e fsheh 3 ditë", () => {
    expect(shouldShowBirthPrompt(passed, ago(2, 23), TODAY)).toBe(false);
    expect(shouldShowBirthPrompt(passed, ago(3), TODAY)).toBe(true);
    expect(shouldShowBirthPrompt(passed, "s'është datë", TODAY)).toBe(true);
  });

  it("me datëlindje s'del më", () => {
    expect(shouldShowBirthPrompt({ ...passed, birthDate: plusDays(-2) }, null, TODAY)).toBe(false);
  });
});

describe("mesnata dhe ndërrimi i orës", () => {
  it("java ndërrohet në mesnatë, jo në mesditë", () => {
    const due = plusDays(113); // sot: 167 ditë = java 23
    expect(weekFromDue(due, new Date(2026, 10, 26, 23, 59))).toBe(23);
    expect(weekFromDue(due, new Date(2026, 10, 27, 0, 1))).toBe(24);
  });

  it("ditët numërohen saktë përtej ndërrimit të orës (mars dhe tetor)", () => {
    expect(daysUntil("2027-04-05", new Date(2027, 2, 20, 0, 30))).toBe(16);
    expect(daysUntil("2027-11-05", new Date(2027, 9, 20, 23, 30))).toBe(16);
  });
});

describe("të tjera", () => {
  it("tremujorët 1–13, 14–27, 28–40", () => {
    expect([1, 13, 14, 27, 28, 40].map(trimester)).toEqual([1, 1, 2, 2, 3, 3]);
  });

  it("rrethi: 0–1", () => {
    expect(ringFraction(24, 40)).toBe(0.6);
    expect(ringFraction(3, 12)).toBe(0.25);
    expect(ringFraction(50, 40)).toBe(1);
    expect(monthsLeft(12)).toBe(0);
  });

  it("rrota: data që s'ekzistojnë refuzohen", () => {
    expect(ymdFromParts(2027, 2, 31)).toBeNull();
    expect(ymdFromParts(2027, 2, 28)).toBe("2027-02-28");
    expect(ymdFromParts(2028, 2, 29)).toBe("2028-02-29");
    expect(ymdFromParts(2027, 3, 14)).toBe("2027-03-14");
  });

  it("numri i urgjencës: 112, i konfirmuar nga Meti (30 nëntor 2026)", () => {
    expect(EMERGENCY_NUMBER).toBe("112");
  });
});

describe("ruajtja në telefon (bebix_learn_v1, veç për çdo llogari)", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("bosh në fillim; ruan dhe lexon numrin e mjekut dhe 'Jo ende'", async () => {
    expect(await loadLearnLocal("u1")).toEqual({ birthPromptDismissedAt: null, doctorPhone: null });
    await saveLearnLocal("u1", { doctorPhone: "+38344123456" });
    await saveLearnLocal("u1", { birthPromptDismissedAt: "2026-11-26T10:00:00.000Z" });
    expect(await loadLearnLocal("u1")).toEqual({ birthPromptDismissedAt: "2026-11-26T10:00:00.000Z", doctorPhone: "+38344123456" });
  });

  it("një llogari tjetër në të njëjtin telefon s'e sheh numrin", async () => {
    await saveLearnLocal("u1", { doctorPhone: "044123456" });
    expect((await loadLearnLocal("u2")).doctorPhone).toBeNull();
    expect((await loadLearnLocal(null)).doctorPhone).toBeNull();
    expect(learnStorageKey(null)).toBe("bebix_learn_v1:guest");
  });

  it("të dhëna të prishura → bosh, pa u rrëzuar", async () => {
    await AsyncStorage.setItem(learnStorageKey("u1"), "{prishur");
    expect(await loadLearnLocal("u1")).toEqual({ birthPromptDismissedAt: null, doctorPhone: null });
    await AsyncStorage.setItem(learnStorageKey("u1"), JSON.stringify({ doctorPhone: 123, birthPromptDismissedAt: ["x"] }));
    expect(await loadLearnLocal("u1")).toEqual({ birthPromptDismissedAt: null, doctorPhone: null });
  });

  it("numri i telefonit pastrohet për 'thirr'", () => {
    expect(normalizeDoctorPhone("+383 44 123 456")).toBe("+38344123456");
    expect(normalizeDoctorPhone("044-123-456")).toBe("044123456");
    expect(normalizeDoctorPhone("(044) 123.456")).toBe("044123456");
    expect(normalizeDoctorPhone("abc")).toBeNull();
    expect(normalizeDoctorPhone("12")).toBeNull();
    expect(normalizeDoctorPhone("++38344123456")).toBeNull();
    expect(normalizeDoctorPhone("")).toBeNull();
  });
});
