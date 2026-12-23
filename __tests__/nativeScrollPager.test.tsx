/** Pager-i i skedave në iPhone: kush zgjidhet pas rrëshqitjes, kur, dhe çfarë bën navigimi nga shiriti. */
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { Text, View } from "react-native";
import { Pager } from "@/components/navigation/NativeScrollPager";
import { noteTabSwitch } from "@/lib/navigation/history";
import { targetPage } from "@/lib/navigation/pagerMath";

const W = 390;
const routes = ["baby", "shop", "recipes", "community", "more"].map((key) => ({ key }));

describe("pager-i i iPhone-it", () => {
  let tree: ReactTestRenderer;
  const onIndexChange = jest.fn();
  const pager = (index: number) => (
    <Pager layout={{ width: W, height: 700 }} navigationState={{ index, routes }} onIndexChange={onIndexChange} keyboardDismissMode="none">
      {({ render }) => <View>{render(routes.map((r) => <Text key={r.key}>{r.key}</Text>))}</View>}
    </Pager>
  );
  const scroll = () => tree.root.findAll((n) => n.props.pagingEnabled && typeof n.props.onScrollEndDrag === "function")[0];
  const event = (x: number, target?: number) => ({ nativeEvent: { contentOffset: { x, y: 0 }, ...(target === undefined ? {} : { targetContentOffset: { x: target, y: 0 } }) } });

  beforeEach(async () => {
    jest.useFakeTimers();
    onIndexChange.mockClear();
    await act(async () => { tree = create(pager(2)); });
  });
  afterEach(async () => {
    await act(async () => tree.unmount());
    jest.useRealTimers();
  });

  it("nis te skeda e hapur dhe i ka të gjitha faqet gati", () => {
    expect(scroll().props.contentOffset).toEqual({ x: 2 * W, y: 0 });
    expect(tree.root.findAllByType(Text)).toHaveLength(5);
  });

  it("faqet s'marrin lartësinë e gjithë pamjes (bashkë me shiritin): fundi i tyre do të fshihej pas tij", async () => {
    const heights = () => tree.root.findAllByType(View).filter((n) => n.props.style?.width === W).map((p) => p.props.style.height);
    expect(heights()).toEqual(Array(5).fill(undefined));
    // Pamja është 700, shiriti 92: pager-i mat 608.
    await act(async () => { scroll().props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: W, height: 608 } } }); });
    expect(heights()).toEqual(Array(5).fill(608));
  });

  it("skeda ndërrohet sapo lëshohet gishti, pa pritur ndalimin, dhe vetëm një herë", async () => {
    await act(async () => {
      scroll().props.onScrollBeginDrag();
      scroll().props.onScrollEndDrag(event(2 * W - 80, W));
    });
    expect(onIndexChange.mock.calls).toEqual([[1]]);
    await act(async () => { scroll().props.onMomentumScrollEnd(event(W)); });
    expect(onIndexChange).toHaveBeenCalledTimes(1);
  });

  it("kur iOS s'e thotë ku ndalet, vendos pozicioni i fundit", async () => {
    await act(async () => {
      scroll().props.onScrollBeginDrag();
      scroll().props.onScrollEndDrag(event(2 * W + 100, 2 * W + 133));
    });
    expect(onIndexChange).not.toHaveBeenCalled();
    await act(async () => { scroll().props.onMomentumScrollEnd(event(3 * W)); });
    expect(onIndexChange.mock.calls).toEqual([[3]]);
  });

  it("rrëshqitja e shkurtër që kthehet mbrapsht s'ndërron skedë", async () => {
    await act(async () => {
      scroll().props.onScrollBeginDrag();
      scroll().props.onScrollEndDrag(event(2 * W + 40, 2 * W));
      scroll().props.onMomentumScrollEnd(event(2 * W));
    });
    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it("prekja e shiritit rrëshqet; një lidhje ose “mbrapa” e vendos skedën menjëherë, pa kaluar nëpër të tjerat", async () => {
    const instance = tree.root.findAll((n) => typeof n.instance?.scrollTo === "function")[0].instance as { scrollTo: unknown };
    const scrollTo = jest.fn();
    instance.scrollTo = scrollTo;
    const animated = () => scrollTo.mock.calls.at(-1)?.[0];
    jest.setSystemTime(Date.now() + 5000);
    await act(async () => tree.update(pager(0)));
    expect(animated()).toEqual({ x: 0, y: 0, animated: false });
    noteTabSwitch();
    await act(async () => tree.update(pager(1)));
    expect(animated()).toEqual({ x: W, y: 0, animated: true });
  });

  it("targetPage rri brenda kufijve", () => {
    expect(targetPage(-50, W, 5)).toBe(0);
    expect(targetPage(9 * W, W, 5)).toBe(4);
    expect(targetPage(W * 1.6, W, 5)).toBe(2);
    expect(targetPage(100, 0, 5)).toBe(0);
  });
});
