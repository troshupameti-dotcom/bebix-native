/** Karta "A fjeti?" / "A u zgjua?": çfarë ruhet kur prindi prek, dhe që njoftimet s'planifikohen dy herë. */
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { Text } from "react-native";
import { SleepCheckCard } from "@/components/baby/SleepCheckCard";
import { syncSleepReminders } from "@/lib/baby/sleepCheck";
import { setLocalReminder } from "@/lib/notifications";
import type { SleepEntry } from "@/lib/state/babyTypes";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));
jest.mock("@/lib/notifications", () => ({ setLocalReminder: jest.fn(async () => true) }));
jest.mock("expo-router", () => ({ useFocusEffect: (f: () => void) => jest.requireActual("react").useEffect(f, [f]) }));
jest.mock("@/lib/analytics/babyEvents", () => ({ trackRecordLogged: jest.fn() }));
jest.mock("@/lib/haptics", () => ({ haptics: { success: jest.fn(), tap: jest.fn(), select: jest.fn() } }));
jest.mock("@/lib/toast/ToastContext", () => ({ useToast: () => ({ showToast: jest.fn() }) }));
jest.mock("@/lib/hooks/useHouseholdRole", () => ({ useHouseholdRole: () => "parent" }));
jest.mock("@/lib/age/useActiveChild", () => ({ useActiveChild: () => ({ childId: "c1", stage: "infant" }) }));
jest.mock("@/lib/theme/useThemeColors", () => ({ ...jest.requireActual("@/lib/theme/useThemeColors"), useThemeColors: () => ({ olive: "#6E7452" }) }));
jest.mock("@/lib/i18n/LanguageContext", () => ({
  useTranslation: () => ({ t: (k: string, p?: Record<string, string>) => (p?.time ? `${k} ${p.time}` : k), lang: "sq" }),
}));
const mockBaby = { startSleep: jest.fn(), endSleep: jest.fn(), deleteSleepEntry: jest.fn(), updateSleepEntry: jest.fn() };
let mockLog: SleepEntry[] = [];
jest.mock("@/lib/state/AppStateContext", () => ({
  useAppState: () => ({ state: { baby: { sleepLog: mockLog }, profile: { babyName: "Ema" } }, baby: mockBaby, hydrated: true }),
}));

const at = (d: number, h: number, m = 0) => new Date(2026, 9, d, h, m);
const sleep = (id: string, start: Date, end: Date | null): SleepEntry => ({
  id, startAt: start.toISOString(), endAt: end?.toISOString() ?? null, pausedIntervalsMin: 0, pausedAt: null,
  isNap: true, quality: null, note: "", createdAt: "", updatedAt: "", editCount: 0, deletedAt: null, archivedAt: null,
});
const naps = () => [5, 6, 7, 8, 9].map((d) => sleep(`n${d}`, at(d, 13), at(d, 14, 30)));

let tree: ReactTestRenderer;
const render = async () => {
  await act(async () => {
    tree = create(<SleepCheckCard />);
  });
};
const press = (label: string) => {
  const hit = tree.root.findAll(
    (x) => typeof x.props.onPress === "function" && (x.props.accessibilityLabel === label || x.findAllByType(Text).some((y) => y.props.children === label))
  );
  expect(hit.length).toBeGreaterThan(0);
  act(() => hit[hit.length - 1].props.onPress());
};

beforeEach(() => {
  jest.useFakeTimers({ now: at(10, 13, 45) });
  jest.clearAllMocks();
});
afterEach(() => {
  act(() => tree?.unmount());
  jest.useRealTimers();
});

it("harroi butonin: 'Po' e shënon në orën e zakonshme, e rregulluar me −10", async () => {
  mockLog = naps();
  await render();
  press("sleep_check_missed_title 13:00. edit_action");
  press("sleep_check_earlier");
  press("sleep_check_missed_yes 12:50");
  expect(mockBaby.startSleep).toHaveBeenCalledWith(true, expect.objectContaining({ at: at(10, 12, 50).toISOString() }));
});

it("gjumi i hapur: 'Po, u zgjua' e mbyll në orën e zakonshme", async () => {
  jest.setSystemTime(at(10, 16));
  mockLog = [...naps(), sleep("open", at(10, 13), null)];
  await render();
  press("sleep_check_wake_yes 14:30");
  expect(mockBaby.endSleep).toHaveBeenCalledWith("open", at(10, 14, 30).toISOString());
});

it("pa orar s'shfaqet; 'Jo' e mbyll për sot", async () => {
  mockLog = naps().slice(0, 2);
  await render();
  expect(tree.toJSON()).toBeNull();
  act(() => tree.unmount());
  mockLog = naps();
  await render();
  expect(tree.toJSON()).not.toBeNull();
  press("sleep_check_missed_no");
  expect(tree.toJSON()).toBeNull();
});

it("ikën vetë 10 minuta pasi u pa, dhe s'kthehet kur hapet sërish faqja", async () => {
  jest.setSystemTime(at(11, 13, 45));
  mockLog = naps();
  await render();
  expect(tree.toJSON()).not.toBeNull();
  await act(async () => {
    jest.advanceTimersByTime(11 * 60_000);
  });
  expect(tree.toJSON()).toBeNull();
  act(() => tree.unmount());
  await render();
  expect(tree.toJSON()).toBeNull();
});

it("njoftimet: e njëjta listë s'planifikohet dy herë, lista bosh i heq", async () => {
  const r = { id: "bebix-sleep-0-780", kind: "missed" as const, at: at(10, 20), usual: at(10, 19, 45), title: "a", body: "b" };
  await syncSleepReminders([r]);
  await syncSleepReminders([r]);
  expect(setLocalReminder).toHaveBeenCalledTimes(1);
  expect(setLocalReminder).toHaveBeenCalledWith(r.id, expect.objectContaining({ date: r.at, ask: false }));
  await syncSleepReminders([]);
  expect(setLocalReminder).toHaveBeenLastCalledWith(r.id, null);
});
