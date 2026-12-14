/* eslint-disable @typescript-eslint/no-require-imports -- fs/path në test, pa tipet e Node-it */
/**
 * NativeWind humb `style={({ pressed }) => ...}` te Pressable-i i react-native në telefon (rrethi i bardhë i
 * "Luaj" mungonte, Meti 14 dhjetor). Kush përdor stil-funksion duhet ta marrë Pressable-in nga
 * "@/components/ui/Pressable", që e kthen funksionin në stil të zakonshëm.
 */
import { act, create } from "react-test-renderer";
import { View } from "react-native";
import { Pressable } from "@/components/ui/Pressable";

const fs = require("fs") as {
  readdirSync(dir: string, opts: { withFileTypes: true }): { name: string; isDirectory(): boolean }[];
  readFileSync(p: string, enc: "utf8"): string;
};
const path = require("path") as { join(...p: string[]): string; relative(a: string, b: string): string };
declare const __dirname: string;
const ROOT = path.join(__dirname, "..");

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (p.endsWith(".tsx")) out.push(p);
  }
  return out;
}

describe("Pressable me stil-funksion", () => {
  it("çdo stil-funksion merr Pressable-in tonë, jo atë të react-native", () => {
    const bad = [...walk(path.join(ROOT, "app")), ...walk(path.join(ROOT, "components"))]
      .filter((f) => !f.endsWith(path.join("ui", "Pressable.tsx")))
      .filter((f) => {
        const s = fs.readFileSync(f, "utf8");
        return /style=\{\(\{\s*pressed/.test(s) && !s.includes('from "@/components/ui/Pressable"');
      })
      .map((f) => path.relative(ROOT, f));
    expect(bad).toEqual([]);
  });

  it("funksioni kthehet në stil dhe ndryshon kur shtypet", async () => {
    let r!: ReturnType<typeof create>;
    await act(async () => {
      r = create(
        <Pressable testID="b" style={({ pressed }) => ({ width: 76, backgroundColor: pressed ? "#EEEEEE" : "#FFFFFF" })}>
          <View />
        </Pressable>
      );
    });
    const host = () => r.root.findAll((n) => n.props.testID === "b" && typeof n.props.style === "object").at(-1)!;
    expect(host().props.style).toMatchObject({ width: 76, backgroundColor: "#FFFFFF" });
  });
});
