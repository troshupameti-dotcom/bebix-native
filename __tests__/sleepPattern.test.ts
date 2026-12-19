/** Orari i gjumit nga shënimet e prindit: kur pyet "A fjeti?", kur "A u zgjua?", dhe kur hesht. */
import { lateWake, missedSleep, nextUsualSleep, sleepHabits, sleepReminders } from "@/lib/baby/sleepPattern";
import { routeForNotification } from "@/lib/notifications/routing";
import type { SleepEntry } from "@/lib/state/babyTypes";

let n = 0;
const at = (d: number, h: number, m = 0) => new Date(2026, 9, d, h, m);
const sleep = (start: Date, end: Date | null): SleepEntry => ({
  id: `s${n++}`, startAt: start.toISOString(), endAt: end?.toISOString() ?? null, pausedIntervalsMin: 0, pausedAt: null,
  isNap: true, quality: null, note: "", createdAt: "", updatedAt: "", editCount: 0, deletedAt: null, archivedAt: null,
});
const quiet = { quietFrom: 22, quietTo: 7 };
/** 5–9 tetor: gjumë rreth 13:00 (1.5 orë) dhe nata rreth 20:30 deri 07:00. */
const jitter = [0, 10, -5, 5, -10];
const week = () =>
  [5, 6, 7, 8, 9].flatMap((d, i) => [
    sleep(at(d, 13, jitter[i]), at(d, 14, 30 + jitter[i])),
    sleep(at(d, 20, 30 + jitter[i]), at(d + 1, 7)),
  ]);
const hm = (d: Date) => `${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;

it("mëson orët e zakonshme nga 3 ditë e sipër", () => {
  expect(sleepHabits(week(), at(10, 9)).map((h) => h.minute)).toEqual([13 * 60, 20 * 60 + 30]);
  expect(sleepHabits(week().slice(0, 4), at(7, 9))).toEqual([]);
  expect(sleepHabits(week().slice(0, 6), at(8, 9))).toHaveLength(2);
});

it("harroi butonin: pyet pas orës së zakonshme, jo para saj", () => {
  expect(missedSleep(week(), at(10, 13, 5))).toBeNull();
  expect(hm(missedSleep(week(), at(10, 13, 40))!.usual)).toBe("10 13:00");
  expect(missedSleep(week(), at(10, 17, 30))).toBeNull();
});

it("s'pyet kur u shënua, kur sapo u zgjua, kur po fle, ose kur prindi tha jo", () => {
  expect(missedSleep([...week(), sleep(at(10, 12, 20), at(10, 13, 20))], at(10, 14))).toBeNull();
  expect(missedSleep([...week(), sleep(at(10, 11), at(10, 12, 30))], at(10, 14))).toBeNull();
  expect(missedSleep([...week(), sleep(at(10, 10), null)], at(10, 14))).toBeNull();
  expect(missedSleep(week(), at(10, 14), [at(10, 13).getTime()])).toBeNull();
});

it("gjumi i fshirë dhe zgjimet e natës s'janë orar", () => {
  expect(sleepHabits(week().map((s) => ({ ...s, deletedAt: "x" })), at(10, 9))).toEqual([]);
  expect(sleepHabits([5, 6, 7, 8].map((d) => sleep(at(d, 3), at(d, 6))), at(9, 9))).toEqual([]);
});

it("gjumi rreth mesnatës mbetet një orar i vetëm", () => {
  const log = [sleep(at(5, 23, 50), at(6, 7)), sleep(at(7, 0, 5), at(7, 7)), sleep(at(7, 23, 45), at(8, 7))];
  expect(sleepHabits(log, at(8, 9)).map((h) => h.minute)).toEqual([23 * 60 + 50]);
});

it("gjumi i radhës", () => {
  expect(hm(nextUsualSleep(week(), at(10, 9))!)).toBe("10 13:00");
  expect(hm(nextUsualSleep(week(), at(10, 15))!)).toBe("10 20:30");
});

it("njoftime çdo ditë, për 3 ditë, të paktën 15 minuta pas orës", () => {
  const list = sleepReminders(week(), at(10, 9), quiet);
  expect(list.map((r) => hm(r.usual))).toEqual(["10 13:00", "10 20:30", "11 13:00", "11 20:30", "12 13:00", "12 20:30"]);
  expect(list[0].at.getTime() - list[0].usual.getTime()).toBeGreaterThanOrEqual(15 * 60_000);
  expect(new Set(list.map((r) => r.id)).size).toBe(6);
});

it("kur gjumi u shënua, njoftimi i sotëm hiqet dhe ai i nesërm mbetet", () => {
  const list = sleepReminders([...week(), sleep(at(10, 12, 50), at(10, 14))], at(10, 14, 5), quiet);
  expect(list.map((r) => hm(r.usual))).toEqual(["10 20:30", "11 13:00", "11 20:30", "12 13:00", "12 20:30"]);
});

it("orët e qeta: asnjë njoftim për gjumin e natës", () => {
  const list = sleepReminders(week(), at(10, 9), { quietFrom: 20, quietTo: 7 });
  expect(list.map((r) => r.usual.getHours())).toEqual([13, 13, 13]);
});

it("gjumë i hapur: pyet për zgjimin dhe s'kujton gjumin që po fle", () => {
  const log = [...week(), sleep(at(10, 13), null)];
  const list = sleepReminders(log, at(10, 13, 10), quiet);
  expect(list[0].kind).toBe("wake");
  expect(hm(list[0].at)).toBe("10 14:50");
  expect(hm(list[1].usual)).toBe("10 20:30");
  expect(lateWake(log, at(10, 14, 40))).toBeNull();
  expect(hm(lateWake(log, at(10, 16))!.usual)).toBe("10 14:30");
  expect(lateWake(log, at(10, 16), at(10, 16, 30).getTime())).toBeNull();
});

it("nata: zgjimi sipas orës së mëngjesit", () => {
  const log = [...week(), sleep(at(10, 20, 30), null)];
  expect(lateWake(log, at(11, 3))).toBeNull();
  expect(hm(lateWake(log, at(11, 8))!.usual)).toBe("11 7:00");
});

it("njoftimi hap kreun e bebit", () => {
  expect(routeForNotification({ type: "sleep_check" })).toBe("/(main)/baby");
});
