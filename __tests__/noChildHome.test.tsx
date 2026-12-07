/**
 * "S'kam ende fëmijë" (Meti, 7 dhjetor): s'ka faqe "Bebi" (kush vjen aty kalon te Dyqani), Cilësimet fshehin rreshtat
 * e bebit, dhe "Gjendja ime" e shton shtatzëninë ose bebin kurdo; pastaj faqja "Bebi" del dhe hapet.
 */
import { fakeSupabase, renderScreen, router, visibleText } from "./helpers/screen";
import { act, type ReactTestInstance } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BabyHome from "@/app/(main)/baby/index";
import MoreScreen from "@/app/(main)/more/index";
import StatusScreen from "@/app/(main)/more/status";
import { __resetChildrenStoreForTests, setChildrenState } from "@/lib/children/store";

const USER = { id: "u1", app_metadata: { provider: "email" } };

const settle = async () => {
  for (let i = 0; i < 5; i++) await act(async () => { await new Promise((r) => setTimeout(r, 15)); });
};
const press = (root: ReactTestInstance, label: string) =>
  act(async () => {
    const hits = root.findAll((n) => typeof n.props.onPress === "function" && visibleText(n).includes(label));
    hits[hits.length - 1].props.onPress();
  });

async function noChildren() {
  await AsyncStorage.setItem("bebix_children_v1", JSON.stringify({ activeChildId: null, children: [], isPremium: false }));
  await AsyncStorage.setItem("bebix_app_state_v3", JSON.stringify({ profile: { parentName: "Gjyshja Ana", babyName: null } }));
  // Serveri u përgjigj: familja s'ka asnjë fëmijë.
  setChildrenState({ mode: "legacy", children: [], activeChildId: null });
}

beforeEach(async () => {
  __resetChildrenStoreForTests();
  fakeSupabase().tables.children = [];
  fakeSupabase().session = { user: USER };
});

it("pa fëmijë: s'ka faqe 'Bebi', kalon te Dyqani", async () => {
  await noChildren();
  const r = await renderScreen(<BabyHome />);
  await settle();
  expect(router().navigate).toHaveBeenCalledWith("/(main)/shop");
  const text = visibleText(r.root);
  for (const baby of ["Ushqyerje", "Gjumë", "Pelenë", "Dhëmbët", "Vaksinat"]) expect(text).not.toContain(baby);
});

it("me bebe (emri në profil): kreu i zakonshëm, pa kalim te Dyqani", async () => {
  (router().navigate as jest.Mock).mockClear();
  setChildrenState({ mode: "legacy", children: [], activeChildId: null });
  await AsyncStorage.setItem("bebix_app_state_v3", JSON.stringify({ profile: { parentName: "Mami", babyName: "Ana" } }));
  await renderScreen(<BabyHome />);
  await settle();
  expect(router().navigate).not.toHaveBeenCalledWith("/(main)/shop");
});

it("Cilësimet pa fëmijë: 'Gjendja ime' po, rreshtat e bebit jo", async () => {
  await noChildren();
  const r = await renderScreen(<MoreScreen />);
  await settle();
  const text = visibleText(r.root);
  expect(text).toEqual(expect.arrayContaining(["Gjendja ime", "S'kam ende fëmijë", "Familja"]));
  for (const row of ["Fëmijët", "Përralla", "Ndrysho datën e pritur"]) expect(text).not.toContain(row);
  await press(r.root, "Gjendja ime");
  expect(router().push).toHaveBeenCalledWith("/more/status");
});

it("Gjendja ime: 'Pres bebe' hap fëmijën e ri te 'Pritet'", async () => {
  await noChildren();
  const r = await renderScreen(<StatusScreen />);
  await settle();
  const text = visibleText(r.root);
  expect(text).toEqual(expect.arrayContaining(["Pres bebe", "Kam bebe", "S'kam ende fëmijë", "Tani", "Shto shtatzëninë →", "Shto bebin →"]));
  await press(r.root, "Pres bebe");
  await settle();
  const expecting = r.root.findAll((n) => n.props.accessibilityRole === "tab" && n.props.accessibilityState?.selected === true && typeof n.props.onPress === "function");
  expect(expecting.map((n) => visibleText(n).join(" "))).toContain("Pritet");
});

it("Gjendja ime gjatë shtatzënisë: 'Kam bebe' çon te 'Bebja lindi'", async () => {
  await AsyncStorage.setItem(
    "bebix_children_v1",
    JSON.stringify({
      activeChildId: "c1",
      children: [{ id: "c1", ownerId: "u1", name: "Bebi", birthDate: null, dueDate: "2027-04-15", photoPath: null, isFree: true, isLocked: false, isActive: true, createdAt: "" }],
      isPremium: false,
    }),
  );
  const r = await renderScreen(<StatusScreen />);
  await settle();
  expect(visibleText(r.root)).toEqual(expect.arrayContaining(["Bebja lindi →", "Ndrysho datën e pritur →"]));
  await press(r.root, "Kam bebe");
  expect(router().push).toHaveBeenCalledWith("/more/baby-born");
});
