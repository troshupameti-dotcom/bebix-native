/**
 * Hëna e kësaj ore nga NASA (Dial-a-Moon) te qielli i natës: ora e saktë, vetëm foto https e NASA-s, kopja në
 * telefon për të njëjtën orë, dhe pa rrjet e fundit e ruajtur.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadLiveMoon, moonHour, parseDialAMoon } from "@/lib/baby/liveMoon";

// eslint-disable-next-line @typescript-eslint/no-require-imports
jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const NASA = { image: { url: "http://svs.gsfc.nasa.gov/vis/a000000/a005500/a005587/frames/730x730_1x1_30p/moon.8015.jpg" }, phase: 53.84 };
const okJson = (body: unknown) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) } as Response);

let fetchMock: jest.Mock;
beforeEach(async () => {
  await AsyncStorage.clear();
  fetchMock = jest.fn(() => okJson(NASA));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe("Hëna nga NASA", () => {
  it("ora UTC më e afërt, në formatin e API-së", () => {
    expect(moonHour(new Date(Date.UTC(2026, 10, 30, 21, 29)))).toBe("2026-11-30T21:00");
    expect(moonHour(new Date(Date.UTC(2026, 10, 30, 21, 31)))).toBe("2026-11-30T22:00");
    expect(moonHour(new Date(Date.UTC(2026, 11, 31, 23, 40)))).toBe("2027-01-01T00:00");
  });

  it("fotoja kalon në https dhe vetëm nga svs.gsfc.nasa.gov pranohet", () => {
    expect(parseDialAMoon(NASA, "h")).toEqual({ hour: "h", uri: NASA.image.url.replace("http://", "https://"), phase: 54 });
    expect(parseDialAMoon({ image: { url: "https://example.com/moon.jpg" } }, "h")).toBeNull();
    expect(parseDialAMoon({ image: { url: "javascript:alert(1)" } }, "h")).toBeNull();
    expect(parseDialAMoon({}, "h")).toBeNull();
  });

  it("e njëjta orë merret nga telefoni, pa e pyetur sërish NASA-n", async () => {
    const now = new Date(Date.UTC(2026, 10, 30, 22, 0));
    const first = await loadLiveMoon(now);
    expect(first?.uri).toMatch(/^https:\/\/svs\.gsfc\.nasa\.gov\//);
    expect(fetchMock).toHaveBeenCalledWith("https://svs.gsfc.nasa.gov/api/dialamoon/2026-11-30T22:00", expect.anything());
    await loadLiveMoon(new Date(Date.UTC(2026, 10, 30, 22, 10)));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("pa rrjet: Hëna e fundit e ruajtur; pa asnjë të ruajtur: null (del Hëna e vizatuar)", async () => {
    await loadLiveMoon(new Date(Date.UTC(2026, 10, 30, 22, 0)));
    fetchMock.mockImplementation(() => Promise.reject(new Error("offline")));
    expect((await loadLiveMoon(new Date(Date.UTC(2026, 10, 30, 23, 0))))?.hour).toBe("2026-11-30T22:00");
    await AsyncStorage.clear();
    expect(await loadLiveMoon(new Date(Date.UTC(2026, 10, 30, 23, 0)))).toBeNull();
  });
});
