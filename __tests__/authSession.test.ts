import { Linking } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { LATE_REDIRECT_MS, openAuthSession } from "@/lib/auth/authSession";

jest.mock("expo-web-browser", () => ({ openAuthSessionAsync: jest.fn() }));

const RETURN = "bebix://auth/callback";
const open = WebBrowser.openAuthSessionAsync as jest.Mock;
let emit: (url: string) => void = () => {};
const remove = jest.fn();

beforeEach(() => {
  jest.useFakeTimers();
  remove.mockClear();
  jest.spyOn(Linking, "addEventListener").mockImplementation(((_: string, cb: (e: { url: string }) => void) => {
    emit = (url) => cb({ url });
    return { remove };
  }) as never);
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("openAuthSession", () => {
  it("kthen adresën kur shfletuesi e jep vetë", async () => {
    open.mockResolvedValue({ type: "success", url: `${RETURN}#a=1` });
    await expect(openAuthSession("https://x", RETURN)).resolves.toBe(`${RETURN}#a=1`);
    expect(remove).toHaveBeenCalled();
  });

  it("Android: adresa që vjen pas 'dismiss' s'humbet", async () => {
    open.mockResolvedValue({ type: "dismiss" });
    const result = openAuthSession("https://x", RETURN);
    await jest.advanceTimersByTimeAsync(300);
    emit("bebix://tjeter");
    emit(`${RETURN}#a=2`);
    await expect(result).resolves.toBe(`${RETURN}#a=2`);
  });

  it("Android: adresa që vjen para 'dismiss' s'humbet", async () => {
    open.mockImplementation(async () => {
      emit(`${RETURN}#a=3`);
      return { type: "dismiss" };
    });
    await expect(openAuthSession("https://x", RETURN)).resolves.toBe(`${RETURN}#a=3`);
  });

  it("mbyllja nga përdoruesi kthen null", async () => {
    open.mockResolvedValue({ type: "cancel" });
    const result = openAuthSession("https://x", RETURN);
    await jest.advanceTimersByTimeAsync(LATE_REDIRECT_MS);
    await expect(result).resolves.toBeNull();
    expect(remove).toHaveBeenCalled();
  });
});
