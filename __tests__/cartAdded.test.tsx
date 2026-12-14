/**
 * Shtimi në shportë: çdo `addToCart` (produkti, kartat te Bebi) e lajmëron
 * dhe `CartAddedHost` hap karrocën që tërheq shportën anësore deri në 80% të ekranit. Disa produkte njëherësh = një animacion.
 */
import { useEffect } from "react";
import { act } from "react-test-renderer";
import { renderScreen, router, visibleText } from "./helpers/screen";
import { CartAddedHost } from "@/components/shop/CartAddedHost";
import { announceCartAdded, onCartAdded } from "@/lib/shop/cartAdded";
import { useAppState } from "@/lib/state/AppStateContext";

const LABEL = "U shtua në shportë";
const count = (texts: string[]) => texts.filter((x) => x === LABEL).length;

describe("shtimi në shportë", () => {
  it("addToCart e lajmëron animacionin, një herë për çdo shtim", async () => {
    const heard = jest.fn();
    const off = onCartAdded(heard);
    let add!: ReturnType<typeof useAppState>["addToCart"];
    function Grab() {
      const { addToCart } = useAppState();
      useEffect(() => {
        add = addToCart;
      });
      return null;
    }
    await renderScreen(<Grab />);
    await act(async () => add({ id: "p1", name: "Pelena", price: 10, imageUrl: null, icon: "cube" }, 2));
    expect(heard).toHaveBeenCalledTimes(1);
    off();
  });

  it("disa shtime njëherësh hapin shportën një herë", async () => {
    const r = await renderScreen(<CartAddedHost />);
    expect(count(visibleText(r.root))).toBe(0);
    await act(async () => {
      announceCartAdded();
      announceCartAdded();
      announceCartAdded();
    });
    expect(count(visibleText(r.root))).toBe(1);
  });

  it("shporta tregon produktin dhe totalin; \"Vazhdo me Porosinë\" çon te arkëtimi", async () => {
    let add!: ReturnType<typeof useAppState>["addToCart"];
    function Grab() {
      const { addToCart } = useAppState();
      useEffect(() => {
        add = addToCart;
      });
      return null;
    }
    const r = await renderScreen(
      <>
        <Grab />
        <CartAddedHost />
      </>
    );
    await act(async () => add({ id: "p9", name: "Shishe qumështi", price: 7.5, imageUrl: null, icon: "bottle" }, 2));
    const texts = visibleText(r.root);
    expect(texts).toContain("Shishe qumështi");
    expect(texts).toContain("€15.00");
    await act(async () => r.root.findByProps({ accessibilityLabel: "Vazhdo me Porosinë" }).props.onPress());
    expect(router().push).toHaveBeenCalledWith("/shop/checkout");
    await act(async () => {
      await new Promise((ok) => setTimeout(ok, 400));
    });
    expect(count(visibleText(r.root))).toBe(0);
  });

  it("\"Bli tani\" dhe \"Porosit përsëri\" (quiet) s'e hapin shportën anësore", async () => {
    const heard = jest.fn();
    const off = onCartAdded(heard);
    let add!: ReturnType<typeof useAppState>["addToCart"];
    function Grab() {
      const { addToCart } = useAppState();
      useEffect(() => {
        add = addToCart;
      });
      return null;
    }
    await renderScreen(<Grab />);
    await act(async () => add({ id: "p2", name: "Pelena", price: 10, imageUrl: null, icon: "cube" }, 1, { quiet: true }));
    expect(heard).not.toHaveBeenCalled();
    off();
  });

  it("X e mbyll shportën", async () => {
    const r = await renderScreen(<CartAddedHost />);
    await act(async () => announceCartAdded());
    expect(count(visibleText(r.root))).toBe(1);
    await act(async () => r.root.findByProps({ accessibilityLabel: "Mbyll" }).props.onPress());
    await act(async () => {
      await new Promise((ok) => setTimeout(ok, 400));
    });
    expect(count(visibleText(r.root))).toBe(0);
  });
});
