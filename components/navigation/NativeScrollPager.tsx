import { useEffect, useLayoutEffect, useMemo, useRef, useState, Children, type ReactElement, type ReactNode } from "react";
import { Animated, Keyboard, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type StyleProp, type ViewStyle } from "react-native";
import { isTabSwitch } from "@/lib/navigation/history";
import { targetPage } from "@/lib/navigation/pagerMath";

/**
 * Pager-i i skedave në iPhone (metro.config.js e vë në vend të Pager-it të react-native-tab-view).
 *
 * Pse jo ata të gatshmit: PagerView-i native (TabView i SwiftUI) ndalej mes dy skedave, dhe pager-i JavaScript
 * (PanResponder) e merrte gishtin edhe kur prindi rrëshqiste një rresht recetash: lëviznin të dy njëkohësisht, dhe
 * skeda poshtë ndërrohej rreth një sekondë me vonesë (Meti, 18 dhjetor, video).
 *
 * Këtu faqet janë brenda një ScrollView-i native me `pagingEnabled`. iOS e zgjidh vetë kush e merr gishtin: rreshti i
 * brendshëm rrëshqet i pari, dhe vetëm kur është në fund të tij kalohet te skeda tjetër. Lëvizja s'varet nga
 * JavaScript-i dhe faqja ndalet gjithmonë saktë. Skeda poshtë ndërrohet sapo lëshohet gishti.
 */
type Layout = { width: number; height: number };
type NavState = { index: number; routes: { key: string }[] };
type Listener = (index: number) => void;
type Props = {
  layout: Layout;
  navigationState: NavState;
  onIndexChange: (index: number) => void;
  onTabSelect?: (props: { index: number }) => void;
  onSwipeStart?: () => void;
  onSwipeEnd?: () => void;
  swipeEnabled?: boolean;
  animationEnabled?: boolean;
  keyboardDismissMode?: "none" | "on-drag" | "auto";
  style?: StyleProp<ViewStyle>;
  children: (props: {
    position: Animated.AnimatedInterpolation<number>;
    addEnterListener: (listener: Listener) => () => void;
    jumpTo: (key: string) => void;
    render: (children: ReactNode) => ReactNode;
  }) => ReactElement;
};

type ScrollRef = { scrollTo: (o: { x: number; y: number; animated: boolean }) => void };
type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

export function Pager({
  layout,
  navigationState,
  onIndexChange,
  onTabSelect,
  onSwipeStart,
  onSwipeEnd,
  swipeEnabled = true,
  animationEnabled = true,
  keyboardDismissMode = "auto",
  style,
  children,
}: Props) {
  const { index, routes } = navigationState;
  // Vetëm gjerësia: `layout.height` është e gjithë pamja BASHKË me shiritin poshtë. Kur faqet e merrnin atë, 92 pt e
  // fundit të çdo skede rrinin pas shiritit (luajtësi i natës, "Dhëmbët"; Meti, 23 dhjetor). Faqja merr lartësinë e
  // matur të vetë pager-it (para matjes shtrihet vetë sa ai).
  const { width } = layout;
  const [pageHeight, setPageHeight] = useState<number | undefined>(undefined);
  const count = routes.length;

  const scrollRef = useRef<ScrollRef | null>(null);
  const [scrollX] = useState(() => new Animated.Value(index * width));
  // Pozicioni fillestar jepet një herë; më pas lëviz vetëm gishti ose `scrollTo`.
  const [initialIndex] = useState(index);
  const offset = useRef(index * width);
  const dragging = useRef(false);
  const released = useRef(false);
  /** iOS e tha vetë ku ndalet faqja: pozicioni gjatë rrugës s'e ndryshon më zgjedhjen. */
  const predicted = useRef(false);
  /** Faqja ku po shkojmë: e zgjedhur nga gishti ose nga navigimi. */
  const target = useRef(index);
  const last = useRef({ width, count });
  const listeners = useRef<Listener[]>([]);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const scrollToPage = (page: number, animated: boolean) => scrollRef.current?.scrollTo({ x: page * width, y: 0, animated });

  const select = (page: number) => {
    if (page === target.current) return;
    target.current = page;
    listeners.current.forEach((listener) => listener(page));
    onIndexChange(page);
    onTabSelect?.({ index: page });
  };

  // Skeda e zgjedhur nga shiriti rrëshqet; nga një lidhje ose "mbrapa" vendoset menjëherë (isTabSwitch). Kur ndryshon gjerësia ose numri i skedave, vendoset pa lëvizje.
  useLayoutEffect(() => {
    const resized = last.current.width !== width || last.current.count !== count;
    last.current = { width, count };
    if (!width || (!resized && target.current === index)) return;
    target.current = index;
    scrollRef.current?.scrollTo({ x: index * width, y: 0, animated: !resized && animationEnabled && isTabSwitch() });
  }, [index, width, count, animationEnabled]);

  useEffect(() => {
    if (keyboardDismissMode === "auto") Keyboard.dismiss();
  }, [index, keyboardDismissMode]);

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  const onScroll = (e: ScrollEvent) => {
    offset.current = e.nativeEvent.contentOffset.x;
    // Pas lëshimit: sapo faqja tjetër kalon gjysmën, skeda poshtë ndërrohet (pa pritur ndalimin).
    if (released.current && !predicted.current && !dragging.current) select(targetPage(offset.current, width, count));
  };

  // Një prekje gjatë lëvizjes e ndal faqen mes dy skedave: pas një çasti çohet te skeda e saj.
  const settleSoon = () => {
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      if (dragging.current || released.current || !width) return;
      if (Math.abs(offset.current - target.current * width) > 1) scrollToPage(target.current, true);
    }, 400);
  };

  const finish = () => {
    if (released.current) {
      released.current = false;
      select(targetPage(offset.current, width, count));
      onSwipeEnd?.();
    }
    settleSoon();
  };

  const position = useMemo(() => Animated.divide(scrollX, width || 1), [scrollX, width]);

  const addEnterListener = (listener: Listener) => {
    listeners.current.push(listener);
    return () => {
      listeners.current = listeners.current.filter((l) => l !== listener);
    };
  };

  const jumpTo = (key: string) => {
    const page = routes.findIndex((route) => route.key === key);
    if (page >= 0) onIndexChange(page);
  };

  // Ref-et lexohen vetëm brenda ngjarjeve të rrëshqitjes, jo gjatë vizatimit.
  // eslint-disable-next-line react-hooks/refs
  return children({
    position,
    addEnterListener,
    jumpTo,
    render: (pages) =>
      width ? (
        <Animated.ScrollView
          ref={scrollRef as never}
          horizontal
          pagingEnabled
          bounces={false}
          scrollsToTop={false}
          scrollEnabled={swipeEnabled}
          showsHorizontalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          // Butonat punojnë me prekjen e parë edhe kur tastiera është e hapur: këtë e vendos çdo faqe vetë.
          keyboardShouldPersistTaps="always"
          keyboardDismissMode={keyboardDismissMode === "on-drag" ? "on-drag" : "none"}
          contentOffset={{ x: initialIndex * width, y: 0 }}
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: true, listener: onScroll })}
          onScrollBeginDrag={() => {
            dragging.current = true;
            released.current = false;
            onSwipeStart?.();
          }}
          onScrollEndDrag={(e: ScrollEvent) => {
            dragging.current = false;
            released.current = true;
            predicted.current = false;
            offset.current = e.nativeEvent.contentOffset.x;
            // iOS e thotë menjëherë ku do të ndalet faqja; pranohet vetëm kur bie saktë mbi një skedë.
            const end = e.nativeEvent.targetContentOffset?.x;
            if (typeof end === "number" && Math.abs(end / width - Math.round(end / width)) < 0.01) {
              predicted.current = true;
              select(targetPage(end, width, count));
              if (Math.abs(end - offset.current) < 1) finish();
            }
          }}
          onMomentumScrollEnd={(e: ScrollEvent) => {
            offset.current = e.nativeEvent.contentOffset.x;
            finish();
          }}
          onLayout={(e: LayoutChangeEvent) => setPageHeight(e.nativeEvent.layout.height || undefined)}
          onTouchEnd={settleSoon}
          onTouchCancel={settleSoon}
          style={[{ flex: 1 }, style]}
        >
          {Children.map(pages, (page, i) => (
            <View key={routes[i]?.key ?? i} style={{ width, height: pageHeight }}>
              {page}
            </View>
          ))}
        </Animated.ScrollView>
      ) : (
        // Para matjes së parë: vetëm skeda e hapur.
        <View style={{ flex: 1 }}>{Children.toArray(pages)[index]}</View>
      ),
  });
}
