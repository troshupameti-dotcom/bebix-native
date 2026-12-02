import { birthdayDiscountAmount, fetchBirthdayOffer, type BirthdayOffer } from "@/lib/shop/birthdayDiscount";

const mockRpc = jest.fn();
jest.mock("@/lib/supabase/client", () => ({ supabase: { rpc: (...a: unknown[]) => mockRpc(...a) } }));

const OFFER: BirthdayOffer = { percent: 20, minSubtotal: 20, childName: "Ana", endsOn: "2026-12-08" };

describe("birthdayDiscountAmount (si place_order_core: mbi 20 €, 20%, në cent)", () => {
  it("s'ka zbritje pa ofertë ose deri te pragu", () => {
    expect(birthdayDiscountAmount(50, null)).toBe(0);
    expect(birthdayDiscountAmount(20, OFFER)).toBe(0);
    expect(birthdayDiscountAmount(19.99, OFFER)).toBe(0);
  });

  it("20% mbi pragun, e rrumbullakosur në cent", () => {
    expect(birthdayDiscountAmount(20.01, OFFER)).toBe(4);
    expect(birthdayDiscountAmount(25.99, OFFER)).toBe(5.2);
    expect(birthdayDiscountAmount(100, OFFER)).toBe(20);
  });
});

describe("fetchBirthdayOffer", () => {
  beforeEach(() => mockRpc.mockReset());

  it("kthen ofertën kur serveri thotë eligible", async () => {
    mockRpc.mockResolvedValue({ data: { eligible: true, percent: 20, min_subtotal: 20, child_name: " Ana ", ends_on: "2026-12-08" }, error: null });
    await expect(fetchBirthdayOffer()).resolves.toEqual(OFFER);
    expect(mockRpc).toHaveBeenCalledWith("my_birthday_discount");
  });

  it("null kur s'ka ofertë, kur funksioni mungon (para migrimit) ose kur përqindja s'ka kuptim", async () => {
    mockRpc.mockResolvedValueOnce({ data: { eligible: false }, error: null });
    await expect(fetchBirthdayOffer()).resolves.toBeNull();
    mockRpc.mockResolvedValueOnce({ data: null, error: { code: "PGRST202", message: "not found" } });
    await expect(fetchBirthdayOffer()).resolves.toBeNull();
    mockRpc.mockResolvedValueOnce({ data: { eligible: true, percent: 90, min_subtotal: 20 }, error: null });
    await expect(fetchBirthdayOffer()).resolves.toBeNull();
    mockRpc.mockRejectedValueOnce(new Error("offline"));
    await expect(fetchBirthdayOffer()).resolves.toBeNull();
  });
});
