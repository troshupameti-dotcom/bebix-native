/**
 * Shtatzënia (faza 5): java dhe ditët deri në lindje, kreu pa trackers, "Bebi lindi" e kalon fëmijën te foshnja,
 * dhe onboarding-u me "Pres bebe".
 */
import { fakeSupabase, renderScreen, visibleText } from "./helpers/screen";
import { TextInput } from "react-native";
import { act, type ReactTestInstance } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BabyHome from "@/app/(main)/baby/index";
import CreateProfile from "@/app/(auth)/create-profile";
import { NowCard } from "@/components/baby/NowCard";
import { PregnancyHome } from "@/components/home/PregnancyHome";
import { pregnancyProgress } from "@/lib/age/engine";
import { dueFromLmpInput, dueFromMonth, dueMonthOptions, getPendingProfile, parseDueInput } from "@/lib/babyProfile";
import { __resetChildrenStoreForTests } from "@/lib/children/store";
import * as night from "@/lib/baby/nightMode";
import { __resetBirthConfirmForTests } from "@/lib/baby/birthConfirm";

const NOW = new Date(2026, 9, 14, 12, 0);
const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const inDays = (n: number) => new Date(2026, 9, 14 + n);
const press = (root: ReactTestInstance, label: string) =>
  act(async () => {
    const hits = root.findAll((n) => typeof n.props.onPress === "function" && visibleText(n).includes(label));
    hits[hits.length - 1].props.onPress();
  });
const settle = async () => {
  for (let i = 0; i < 5; i++) await act(async () => { await new Promise((r) => setTimeout(r, 15)); });
};

describe("java e shtatzënisë", () => {
  it("280 ditë: 140 ditë para = java 20; data e pritur = java 40, 0 ditë", () => {
    expect(pregnancyProgress(ymd(inDays(140)), NOW)).toEqual({ week: 20, daysLeft: 140 });
    expect(pregnancyProgress(ymd(inDays(279)), NOW)).toEqual({ week: 1, daysLeft: 279 });
    expect(pregnancyProgress(ymd(inDays(0)), NOW)).toEqual({ week: 40, daysLeft: 0 });
    expect(pregnancyProgress(ymd(inDays(-30)), NOW)).toEqual({ week: 42, daysLeft: 0 });
    expect(pregnancyProgress(null, NOW)).toBeNull();
  });

  it("javë të plota, si te mjeku: 24 javë e 4 ditë = java 24 (jo 25)", () => {
    expect(pregnancyProgress(ymd(inDays(108)), NOW)).toEqual({ week: 24, daysLeft: 108 });
    expect(pregnancyProgress(ymd(inDays(1)), NOW)).toEqual({ week: 39, daysLeft: 1 });
    expect(pregnancyProgress(ymd(inDays(274)), NOW)).toEqual({ week: 1, daysLeft: 274 });
  });

  it("data e pritur: nga 2 javë më parë deri 10 muaj përpara", () => {
    expect(parseDueInput("01.03.2027", NOW)).toBe("2027-03-01");
    expect(parseDueInput("01.10.2026", NOW)).toBe("2026-10-01");
    expect(parseDueInput("01.09.2026", NOW)).toBeNull();
    expect(parseDueInput("01.12.2027", NOW)).toBeNull();
    expect(parseDueInput("31.02.2027", NOW)).toBeNull();
  });

  it("nga menstruacionet e fundit: +280 ditë, me të njëjtët kufij", () => {
    expect(dueFromLmpInput("14.10.2026", NOW)).toBe("2027-07-21");
    expect(dueFromLmpInput("01.01.2026", NOW)).toBe("2026-10-08");
    // Data e dalë do të ishte më shumë se 2 javë e kaluar.
    expect(dueFromLmpInput("20.12.2025", NOW)).toBeNull();
    expect(dueFromLmpInput("15.10.2026", NOW)).toBeNull();
    expect(dueFromLmpInput("31.02.2026", NOW)).toBeNull();
  });

  it("vetëm muaji: 10 muaj nga ky; data = mesi i muajit, ose sot kur mesi ka kaluar", () => {
    const opts = dueMonthOptions(NOW);
    expect(opts).toHaveLength(10);
    expect(opts[0]).toEqual({ year: 2026, month: 9 });
    expect(opts[9]).toEqual({ year: 2027, month: 6 });
    expect(dueFromMonth({ year: 2027, month: 2 }, NOW)).toBe("2027-03-15");
    expect(dueFromMonth({ year: 2026, month: 9 }, NOW)).toBe("2026-10-15");
    expect(dueFromMonth({ year: 2026, month: 9 }, new Date(2026, 9, 20))).toBe("2026-10-20");
    for (const m of opts) expect(dueFromMonth(m, NOW)).not.toBeNull();
    expect(dueFromMonth({ year: 2027, month: 9 }, NOW)).toBeNull();
  });
});

describe("kreu gjatë shtatzënisë", () => {
  beforeEach(async () => {
    jest.useFakeTimers({
      now: NOW,
      doNotFake: ["hrtime", "nextTick", "performance", "queueMicrotask", "requestAnimationFrame", "cancelAnimationFrame",
        "requestIdleCallback", "cancelIdleCallback", "setImmediate", "clearImmediate", "setInterval", "clearInterval", "setTimeout", "clearTimeout"],
    });
    __resetChildrenStoreForTests();
    __resetBirthConfirmForTests();
    await AsyncStorage.setItem("bebix_children_v1", JSON.stringify({
      activeChildId: "p",
      children: [{ id: "p", ownerId: "o", name: "Bebi", birthDate: null, dueDate: ymd(inDays(140)), photoPath: null, isFree: true, isLocked: false, isActive: true, createdAt: "" }],
      isPremium: false,
    }));
    await AsyncStorage.setItem("bebix_app_state_v3", JSON.stringify({ profile: { babyName: "Bebi" } }));
    fakeSupabase().tables.children = [];
  });
  afterEach(() => jest.useRealTimers());

  it("java dhe ditët, pa trackers; përmbajtja mungon pa zhurmë", async () => {
    const r = await renderScreen(<BabyHome />);
    await settle();
    const text = visibleText(r.root);
    // Numri i madh i javës; lexuesi i ekranit e dëgjon si fjali.
    expect(text).toContain("JAVA E SHTATZËNISË");
    expect(text).toContain("20");
    expect(r.root.findAll((n) => n.props.accessibilityLabel === "Java 20 e shtatzënisë", { deep: false })).toHaveLength(1);
    expect(text).toContain("Rreth 140 ditë deri në lindje");
    expect(text).toContain("Tremujori 2");
    // Pa vendin bosh për foton e bebit dhe pa kartën "Mjekësore 0" para lindjes.
    expect(text).not.toContain("Shto një foto");
    expect(text).not.toContain("Mjekësore");
    expect(r.root.findAll((n) => n.type === NowCard)).toHaveLength(0);
    expect(text).not.toContain("Ditari");
  });

  it("modaliteti i natës s'ka kuptim gjatë shtatzënisë: pa butonin e hënës, dhe kreu s'kalon te nata", async () => {
    const r = await renderScreen(<BabyHome />);
    await settle();
    await act(async () => night.setNightOverride("on"));
    await settle();
    expect(r.root.findAll((n) => n.props.accessibilityLabel === "Ndiz modalitetin e natës", { deep: false })).toHaveLength(0);
    expect(r.root.findAll((n) => n.type === PregnancyHome)).toHaveLength(1);
    await act(async () => night.setNightOverride("off"));
  });

  it("“Bebi lindi”: me datëlindjen kreu kalon te foshnja", async () => {
    const r = await renderScreen(<BabyHome />);
    await settle();
    await press(r.root, "Bebi lindi");
    const inputs = r.root.findByType(PregnancyHome).findAllByType(TextInput);
    await act(async () => {
      inputs[0].props.onChangeText("Ana");
      inputs[1].props.onChangeText("10102026");
    });
    await press(r.root, "Ruaj");
    await settle();
    expect(r.root.findAll((n) => n.type === PregnancyHome)).toHaveLength(0);
    expect(r.root.findAll((n) => n.type === NowCard).length).toBeGreaterThan(0);
    expect(visibleText(r.root)).toContain("Ana");
    // Konfirmimi: "Po, lindi" e mbyll kartën dhe kreu mbetet te bebi.
    expect(visibleText(r.root)).toContain("A lindi vërtet Ana?");
    await press(r.root, "Po, lindi");
    await settle();
    expect(visibleText(r.root)).not.toContain("A lindi vërtet Ana?");
    expect(r.root.findAll((n) => n.type === NowCard).length).toBeGreaterThan(0);
  });

  it("“Bebi lindi” gabim: “Kthehu te shtatzënia” e kthen kreun te java, pa humbur datën e pritur", async () => {
    const r = await renderScreen(<BabyHome />);
    await settle();
    await press(r.root, "Bebi lindi");
    const inputs = r.root.findByType(PregnancyHome).findAllByType(TextInput);
    await act(async () => {
      inputs[0].props.onChangeText("Ana");
      inputs[1].props.onChangeText("10102026");
    });
    await press(r.root, "Ruaj");
    await settle();
    expect(visibleText(r.root)).toContain("A lindi vërtet Ana?");
    await press(r.root, "Kthehu te shtatzënia");
    await settle();
    expect(r.root.findAll((n) => n.type === PregnancyHome)).toHaveLength(1);
    expect(visibleText(r.root)).toContain("Rreth 140 ditë deri në lindje");
  });
});

describe("onboarding-u", () => {
  it("“Pres bebe”: pyet vetëm muajin e pritur dhe e ruan për krijimin e fëmijës", async () => {
    const r = await renderScreen(<CreateProfile />);
    const type = async (v: string) => act(async () => { r.root.findByType(TextInput).props.onChangeText(v); });
    await press(r.root, "Pres bebe");
    // Emri s'kërkohet pa pyetur: shumë prindër s'e kanë vendosur ende.
    expect(visibleText(r.root)).toContain("A e ke vendosur emrin e bebes?");
    expect(r.root.findAllByType(TextInput)).toHaveLength(0);
    await press(r.root, "Vazhdo");
    expect(visibleText(r.root)).toContain("Zgjidh njërën për të vazhduar.");
    await press(r.root, "Po, e kemi vendosur");
    await type("Bebi");
    await press(r.root, "Vazhdo");
    await type("Mami");
    await press(r.root, "Vazhdo");
    expect(visibleText(r.root)).toContain("Në cilin muaj pritet bebi?");
    expect(r.root.findAllByType(TextInput)).toHaveLength(0);
    // Pa muaj s'kalohet.
    await press(r.root, "Vazhdo");
    expect(visibleText(r.root)).toContain("Zgjidh muajin për të vazhduar.");
    const m = dueMonthOptions()[3];
    const months = "Janar,Shkurt,Mars,Prill,Maj,Qershor,Korrik,Gusht,Shtator,Tetor,Nëntor,Dhjetor".split(",");
    await act(async () => {
      r.root.find((n) => n.props.accessibilityLabel === `${months[m.month]} ${m.year}` && typeof n.props.onPress === "function").props.onPress();
    });
    await press(r.root, "Vazhdo");
    await press(r.root, "Krijo llogarinë");
    const pending = await getPendingProfile();
    expect(pending).toMatchObject({ babyName: "Bebi", babyDob: null, babyDueDate: `${m.year}-${pad(m.month + 1)}-15` });
  });

  it("“Pres bebe” → “Jo ende”: pa emër bebeje, kalon te prindi", async () => {
    const r = await renderScreen(<CreateProfile />);
    await press(r.root, "Pres bebe");
    await press(r.root, "Jo ende");
    expect(r.root.findAllByType(TextInput)).toHaveLength(0);
    await press(r.root, "Vazhdo");
    expect(visibleText(r.root)).toContain("Si quhesh?");
    await act(async () => { r.root.findByType(TextInput).props.onChangeText("Mami"); });
    await press(r.root, "Vazhdo");
    const m = dueMonthOptions()[2];
    const months = "Janar,Shkurt,Mars,Prill,Maj,Qershor,Korrik,Gusht,Shtator,Tetor,Nëntor,Dhjetor".split(",");
    await act(async () => {
      r.root.find((n) => n.props.accessibilityLabel === `${months[m.month]} ${m.year}` && typeof n.props.onPress === "function").props.onPress();
    });
    await press(r.root, "Vazhdo");
    await press(r.root, "Krijo llogarinë");
    expect(await getPendingProfile()).toMatchObject({ parentName: "Mami", babyName: "", babyDob: null });
  });

  it("“S'kam ende fëmijë”: vetëm emri i prindit, pa bebe dhe pa data", async () => {
    const r = await renderScreen(<CreateProfile />);
    expect(visibleText(r.root)).toEqual(expect.arrayContaining(["Kam bebe ose fëmijë", "Pres bebe", "S'kam ende fëmijë"]));
    await press(r.root, "S'kam ende fëmijë");
    expect(visibleText(r.root)).toContain("Si quhesh?");
    await act(async () => { r.root.findByType(TextInput).props.onChangeText("Gjyshja"); });
    await press(r.root, "Vazhdo");
    await press(r.root, "Krijo llogarinë");
    const pending = await getPendingProfile();
    expect(pending).toEqual({ parentName: "Gjyshja", babyName: "", babyDob: null, babyDueDate: null });
  });
});
