/**
 * Kujtesa e vaktit të radhës: 30 minuta para vakteve të planit, vetëm për 7 ditët e ardhshme dhe vetëm kur vakti ka
 * recetë. Njoftimi i prekur hap recetën.
 */
import { upcomingMealReminders, mealTime } from "@/lib/recipes/mealReminders";
import { routeForNotification } from "@/lib/notifications/routing";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));
jest.mock("@/lib/notifications", () => ({ setLocalReminder: jest.fn(async () => true) }));

const now = new Date(2026, 11, 7, 12, 10); // e hënë, 12:10

it("vaktet e plotësuara, 30 min para, nga më i afërti; ato që kaluan s'hyjnë", () => {
  const plan = {
    "2026-12-07:breakfast": "qull", // 7:30 ka kaluar
    "2026-12-07:lunch": "supe", // 12:00 ka kaluar (12:30 − 30)
    "2026-12-07:dinner": "pure",
    "2026-12-08:breakfast": "molle",
    "2026-12-08:lunch": null,
    "2026-12-20:lunch": "larg", // përtej 7 ditëve
  };
  const list = upcomingMealReminders(plan, now);
  expect(list.map((r) => `${r.day} ${r.meal} ${r.slug}`)).toEqual(["2026-12-07 dinner pure", "2026-12-08 breakfast molle"]);
  expect(list[0].at.getHours()).toBe(18);
  expect(list[0].at.getMinutes()).toBe(0);
  expect(list[1].at.getHours()).toBe(7);
  expect(list[1].at.getMinutes()).toBe(30);
});

it("orët e vakteve shkruhen si 8:00 dhe 12:30", () => {
  expect(mealTime("breakfast")).toBe("8:00");
  expect(mealTime("lunch")).toBe("12:30");
});

it("njoftimi i vaktit hap recetën", () => {
  expect(routeForNotification({ type: "meal", slug: "pure-karote" })).toBe("/(main)/recipes/pure-karote");
  expect(routeForNotification({ type: "meal", slug: "../x" })).toBeNull();
});
