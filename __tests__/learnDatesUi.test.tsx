/**
 * "Mëso", faza 6: "Kur pritet bebja?" (rrota dhe java), "A lindi bebja?" dhe dy rreshtat te Më Shumë.
 * Asnjë përmbajtje mjekësore: vetëm datat dhe tekstet e UI-së.
 */
import { fakeSupabase, renderScreen, visibleText, button, router } from "./helpers/screen";
import { act } from "react-test-renderer";
import { Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LearnHome, __resetBirthPromptForTests } from "@/components/learn/LearnHome";
import DueDateScreen from "@/app/(main)/more/due-date";
import MoreScreen from "@/app/(main)/more/index";
import { __resetChildrenStoreForTests, getChildrenState } from "@/lib/children/store";
import { __resetLearnMemoryForTests } from "@/lib/learn/useLearnData";
import { dueFromWeek, toYmd } from "@/lib/learn/dates";

const now = new Date();
const day = (n: number) => toYmd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n));
const USER = { id: "u1", app_metadata: { provider: "email" } };

async function setChild(c: { dueDate?: string | null; birthDate?: string | null } | null) {
  __resetChildrenStoreForTests();
  await AsyncStorage.setItem(
    "bebix_children_v1",
    JSON.stringify({
      activeChildId: c ? "c1" : null,
      children: c
        ? [{ id: "c1", ownerId: "u1", name: "Bebi", birthDate: c.birthDate ?? null, dueDate: c.dueDate ?? null, photoPath: null, isFree: true, isLocked: false, isActive: true, createdAt: "" }]
        : [],
      isPremium: false,
    }),
  );
  await AsyncStorage.setItem("bebix_app_state_v3", JSON.stringify({ profile: { babyName: c ? "Bebi" : "" } }));
}

const settle = async () => {
  for (let i = 0; i < 5; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
};
const press = async (root: Parameters<typeof button>[0], label: string) => {
  await act(async () => { await button(root, label).props.onPress(); });
  await settle();
};
/** Butoni kryesor me këtë emër është i fikur (s'mund të shtypet). */
const isDisabled = (root: Parameters<typeof button>[0], label: string) =>
  root.findAll((n) => n.props.accessibilityLabel === label && n.props.accessibilityState != null, { deep: false })[0]?.props.accessibilityState.disabled === true;
const home = () => <LearnHome onOpenArticle={jest.fn()} onOpenCategory={jest.fn()} onOpenRisk={jest.fn()} onSignIn={jest.fn()} />;
const rpcCall = (name: string) => fakeSupabase().calls.find((c) => c.kind === "rpc" && c.name === name);

beforeEach(() => {
  __resetLearnMemoryForTests();
  __resetBirthPromptForTests();
  fakeSupabase().session = { user: USER };
  fakeSupabase().tables.learn_content = [];
  fakeSupabase().tables.learn_risk_signs = [];
});

describe("Kur pritet bebja?", () => {
  it("pa data: rrota nis te java 20; 'Vazhdo' krijon fëmijën me datën e pritur dhe kreu kalon te rrethi", async () => {
    await setChild(null);
    fakeSupabase().rpc.add_child = () => "c1";
    const r = await renderScreen(home());
    await settle();
    let text = visibleText(r.root);
    for (const s of ["Kur pritet bebja?", "Kështu e dimë se ku je në udhëtim.", "20", "Tremujori i dytë · edhe 20 javë", "Mund ta ndryshosh më vonë te Më Shumë."]) {
      expect(text).toContain(s);
    }
    expect(text).toContain("Shenjat e rrezikut");

    const due = dueFromWeek(20, now);
    fakeSupabase().rpc.my_children = () => [
      { id: "c1", owner_id: "u1", name: "Bebi", birth_date: null, due_date: due, photo_path: null, is_free: true, is_locked: false, is_active: true, created_at: "" },
    ];
    fakeSupabase().rpc.my_plan = () => [{ is_premium: false }];
    await press(r.root, "Vazhdo");
    expect(rpcCall("add_child")?.args).toEqual({ p_name: null, p_birth_date: null, p_due_date: due });
    text = visibleText(r.root);
    expect(text).toContain("JAVA");
    expect(text).toContain("nga 40");
    expect(text).not.toContain("Kur pritet bebja?");
  });

  it("data shumë larg: gabimi dhe 'Vazhdo' s'punon", async () => {
    await setChild(null);
    const r = await renderScreen(home());
    await settle();
    const lastYear = String(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 273).getFullYear());
    await press(r.root, lastYear);
    await press(r.root, "Dhjetor");
    await press(r.root, "31");
    expect(visibleText(r.root)).toContain("Kjo datë është shumë larg. Shtatzënia zgjat rreth 40 javë.");
    expect(isDisabled(r.root, "Vazhdo")).toBe(true);
    expect(rpcCall("add_child")).toBeUndefined();
  });

  it("'S'e di datën? Shkruaj javën': java 21 → data = sot + 19 javë", async () => {
    await setChild(null);
    fakeSupabase().rpc.add_child = () => "c1";
    const r = await renderScreen(home());
    await settle();
    await press(r.root, "S'e di datën? Shkruaj javën");
    await press(r.root, "+");
    const due = dueFromWeek(21, now);
    const [y, m, d] = due.split("-").map(Number);
    const monthName = "janar,shkurt,mars,prill,maj,qershor,korrik,gusht,shtator,tetor,nëntor,dhjetor".split(",")[m - 1];
    const text = visibleText(r.root);
    expect(text).toContain("21");
    expect(text).toContain(`Data e pritur: ${d} ${monthName} ${y}`);
    await press(r.root, "Vazhdo");
    expect(rpcCall("add_child")?.args).toMatchObject({ p_due_date: due });
  });

  it("Më Shumë → 'Ndrysho datën e pritur': nis nga data e ruajtur; ruhet te fëmija; pa rrjet del gabimi", async () => {
    await setChild({ dueDate: day(112) });
    const r = await renderScreen(<DueDateScreen />);
    await settle();
    expect(visibleText(r.root)).toContain("Tremujori i dytë · edhe 16 javë");
    expect(visibleText(r.root)).not.toContain("Mund ta ndryshosh më vonë te Më Shumë.");

    await press(r.root, "Vazhdo");
    expect(visibleText(r.root)).toContain("S'u ruajt. Kontrollo internetin dhe provo prapë.");

    fakeSupabase().tables.children = [{ id: "c1" }];
    await press(r.root, "Vazhdo");
    expect(fakeSupabase().calls.some((c) => c.kind === "from" && c.name === "children")).toBe(true);
    expect(router().back.mock.calls.length + router().replace.mock.calls.length).toBeGreaterThan(0);
  });
});

describe("A lindi bebja?", () => {
  it("data ka kaluar: del; 'Jo ende' e ruan dhe s'del më në këtë hapje as për 3 ditë", async () => {
    await setChild({ dueDate: day(-3) });
    const r = await renderScreen(home());
    await settle();
    expect(visibleText(r.root)).toContain("A lindi bebja?");
    expect(visibleText(r.root)).toContain("Data e pritur ka kaluar.");
    await press(r.root, "Jo ende");
    expect(visibleText(r.root)).not.toContain("A lindi bebja?");
    const saved = JSON.parse((await AsyncStorage.getItem("bebix_learn_v1:u1")) ?? "{}");
    expect(typeof saved.birthPromptDismissedAt).toBe("string");

    // Hapje e re e app-it, por "Jo ende" u shtyp sot: s'del.
    __resetBirthPromptForTests();
    const again = await renderScreen(home());
    await settle();
    expect(visibleText(again.root)).not.toContain("A lindi bebja?");
  });

  it("'Po, lindi': data në të ardhmen s'pranohet; sot → Mëso kalon te muaji 1", async () => {
    await setChild({ dueDate: day(-3) });
    const r = await renderScreen(home());
    await settle();
    await press(r.root, "Po, lindi");
    expect(visibleText(r.root)).toContain("Kur lindi bebja?");
    if (!(now.getMonth() === 11 && now.getDate() === 31)) {
      await press(r.root, "Dhjetor");
      await press(r.root, "31");
      expect(visibleText(r.root)).toContain("Data s'mund të jetë në të ardhmen.");
      expect(isDisabled(r.root, "Ruaj")).toBe(true);
      const months = "Janar,Shkurt,Mars,Prill,Maj,Qershor,Korrik,Gusht,Shtator,Tetor,Nëntor,Dhjetor".split(",");
      await press(r.root, months[now.getMonth()]);
      await press(r.root, String(now.getDate()));
    }
    await press(r.root, "Ruaj");
    const text = visibleText(r.root);
    expect(text).not.toContain("A lindi bebja?");
    expect(text).toContain("MUAJI");
    expect(text).toContain("nga 12");
  });

  it("pa datë të kaluar: s'del", async () => {
    await setChild({ dueDate: day(10) });
    const r = await renderScreen(home());
    await settle();
    expect(visibleText(r.root)).not.toContain("A lindi bebja?");
  });
});

describe("Më Shumë", () => {
  it("gjatë shtatzënisë: 'Ndrysho datën e pritur' dhe 'Bebja lindi'", async () => {
    await setChild({ dueDate: day(112) });
    const r = await renderScreen(<MoreScreen />);
    await settle();
    await press(r.root, "Ndrysho datën e pritur");
    expect(router().push).toHaveBeenCalledWith("/more/due-date");
    await press(r.root, "Bebja lindi");
    expect(router().push).toHaveBeenCalledWith("/more/baby-born");
  });

  it("pas lindjes: asnjëri rresht", async () => {
    await setChild({ birthDate: day(-60) });
    const r = await renderScreen(<MoreScreen />);
    await settle();
    expect(visibleText(r.root)).not.toContain("Ndrysho datën e pritur");
    expect(visibleText(r.root)).not.toContain("Bebja lindi");
  });

  it("lindje e re pas shtatzënisë: 'Kthehu te shtatzënia' heq datëlindjen dhe të çon te kreu", async () => {
    await setChild({ dueDate: day(10), birthDate: day(-3) });
    const alert = jest.spyOn(Alert, "alert").mockImplementation((_t, _b, buttons) => {
      buttons?.find((b) => b.style !== "cancel")?.onPress?.();
    });
    const r = await renderScreen(<MoreScreen />);
    await settle();
    await press(r.root, "Kthehu te shtatzënia");
    expect(alert).toHaveBeenCalled();
    expect(router().navigate).toHaveBeenCalledWith("/(main)/baby");
    expect(getChildrenState().children[0].birthDate).toBeNull();
    expect(getChildrenState().children[0].dueDate).toBe(day(10));
    alert.mockRestore();
  });

  it("pa datë të pritur ose me lindje të vjetër: s'ka 'Kthehu te shtatzënia'", async () => {
    await setChild({ birthDate: day(-3) });
    let r = await renderScreen(<MoreScreen />);
    await settle();
    expect(visibleText(r.root)).not.toContain("Kthehu te shtatzënia");
    await setChild({ dueDate: day(-90), birthDate: day(-90) });
    r = await renderScreen(<MoreScreen />);
    await settle();
    expect(visibleText(r.root)).not.toContain("Kthehu te shtatzënia");
  });

  it("gjyshërit (vetëm shikim): asnjëri rresht", async () => {
    await setChild({ dueDate: day(112) });
    fakeSupabase().session = { user: { id: "u2", app_metadata: { provider: "email" } } };
    fakeSupabase().rpc.my_household_role = () => "viewer";
    const r = await renderScreen(<MoreScreen />);
    await settle();
    expect(visibleText(r.root)).not.toContain("Ndrysho datën e pritur");
    expect(visibleText(r.root)).not.toContain("Bebja lindi");
  });
});
