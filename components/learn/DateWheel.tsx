import { useEffect, useRef, useState } from "react";
import { View, Text, ScrollView, Pressable, type NativeSyntheticEvent, type NativeScrollEvent, type ScrollViewInstance } from "react-native";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export type WheelDate = { year: number; month: number; day: number };

const ITEM_H = 44;
const VISIBLE = 5;
const PAD = ITEM_H * Math.floor(VISIBLE / 2);

const daysIn = (year: number, month: number) => new Date(year, month, 0).getDate();
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Dita e vlefshme për muajin (31 → 28 kur kalon te shkurti). */
export function fixWheelDate(v: WheelDate): WheelDate {
  return { ...v, day: clamp(v.day, 1, daysIn(v.year, v.month)) };
}

/**
 * Rrota e datës: dita, emri i muajit, viti (pa paketë të re; `ScrollView` me ndalesa).
 * Lexuesi i ekranit e përdor si tre kontrolle "rregullo" (lart/poshtë), pa e lëvizur rrotën.
 */
export function DateWheel({ value, onChange, years }: { value: WheelDate; onChange: (v: WheelDate) => void; years: number[] }) {
  const { t } = useTranslation();
  const monthNames = t("diary_months").split(",");
  const dayCount = daysIn(value.year, value.month);
  const days = Array.from({ length: dayCount }, (_, i) => String(i + 1));
  const set = (patch: Partial<WheelDate>) => onChange(fixWheelDate({ ...value, ...patch }));

  return (
    <View className="rounded-3xl bg-cream-soft px-2" style={{ height: ITEM_H * VISIBLE }}>
      {/* Rreshti i zgjedhur. */}
      <View
        pointerEvents="none"
        className="absolute left-1.5 right-1.5 rounded-2xl bg-surface border border-cream-line"
        style={{ top: PAD, height: ITEM_H }}
      />
      <View className="flex-row flex-1">
        <WheelColumn flex={1} label={t("learn_wheel_day")} items={days} index={value.day - 1} onIndex={(i) => set({ day: i + 1 })} />
        <WheelColumn flex={1.7} label={t("learn_wheel_month")} items={monthNames} index={value.month - 1} onIndex={(i) => set({ month: i + 1 })} />
        <WheelColumn
          flex={1.2}
          label={t("learn_wheel_year")}
          items={years.map(String)}
          index={Math.max(0, years.indexOf(value.year))}
          onIndex={(i) => set({ year: years[i] })}
        />
      </View>
    </View>
  );
}

function WheelColumn({
  items,
  index,
  onIndex,
  label,
  flex,
}: {
  items: string[];
  index: number;
  onIndex: (i: number) => void;
  label: string;
  flex: number;
}) {
  const ref = useRef<ScrollViewInstance>(null);
  const dragTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Ku është rrota tani (nga onScroll) dhe a po e lëviz gishti/vrulli: atëherë kodi s'e prek. */
  const y = useRef(0);
  const moving = useRef(false);
  const last = items.length - 1;
  const safeIndex = clamp(index, 0, last);
  // Rreshti i theksuar ndjek rrotën gjatë lëvizjes, jo vetëm pasi ndalet (ndjesia e një rrote të vërtetë).
  // null kur rrota s'po lëviz: atëherë theksohet vlera e zgjedhur.
  const [drag, setDrag] = useState<number | null>(null);
  const shown = drag ?? safeIndex;

  const scrollTo = (i: number, animated: boolean) => ref.current?.scrollTo?.({ y: i * ITEM_H, animated });

  // Kur vlera ndryshon nga jashtë (p.sh. dita 31 → 28): rrota shkon aty, por vetëm kur s'po lëviz dhe s'është
  // tashmë aty. Më parë kjo lëvizje përplasej me ndalesën e vetë rrotës dhe rrota "ngecte".
  useEffect(() => {
    if (moving.current) return;
    if (Math.abs(y.current - safeIndex * ITEM_H) > 1) scrollTo(safeIndex, true);
  }, [safeIndex]);
  useEffect(
    () => () => {
      if (dragTimer.current) clearTimeout(dragTimer.current);
    },
    [],
  );

  const settle = (at: number) => {
    moving.current = false;
    const i = clamp(Math.round(at / ITEM_H), 0, last);
    setDrag(null);
    if (Math.abs(at - i * ITEM_H) > 1) scrollTo(i, true);
    if (i !== safeIndex) onIndex(i);
  };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    y.current = e.nativeEvent.contentOffset.y;
    const i = clamp(Math.round(y.current / ITEM_H), 0, last);
    if (moving.current && i !== drag) setDrag(i);
  };
  const onDragEnd = () => {
    // Pa vrull s'vjen "momentum end": rrota ndalet aty ku u la (pritet pak, se ndalesa mund të nisë vrullin).
    if (dragTimer.current) clearTimeout(dragTimer.current);
    dragTimer.current = setTimeout(() => settle(y.current), 160);
  };

  return (
    <View
      style={{ flex }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: items[safeIndex] }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === "increment") onIndex(clamp(safeIndex + 1, 0, last));
        else if (e.nativeEvent.actionName === "decrement") onIndex(clamp(safeIndex - 1, 0, last));
      }}
    >
      <ScrollView
        ref={ref}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_H}
        decelerationRate="fast"
        contentContainerStyle={{ paddingVertical: PAD }}
        onLayout={() => {
          if (!moving.current) scrollTo(safeIndex, false);
        }}
        scrollEventThrottle={32}
        onScroll={onScroll}
        onScrollBeginDrag={() => {
          if (dragTimer.current) clearTimeout(dragTimer.current);
          moving.current = true;
          setDrag(clamp(Math.round(y.current / ITEM_H), 0, last));
        }}
        onScrollEndDrag={onDragEnd}
        onMomentumScrollBegin={() => {
          if (dragTimer.current) clearTimeout(dragTimer.current);
          moving.current = true;
        }}
        onMomentumScrollEnd={(e) => settle(e.nativeEvent.contentOffset.y)}
      >
        {items.map((it, i) => {
          const on = i === shown;
          return (
            <Pressable
              key={`${i}-${it}`}
              onPress={() => onIndex(i)}
              importantForAccessibility="no"
              accessibilityElementsHidden
              className="items-center justify-center"
              style={{ height: ITEM_H }}
            >
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
                // E njëjta madhësi për të gjitha (vetëm ngjyra ndryshon): pa kërcime kur ndryshon rreshti i theksuar.
                className={on ? "font-bodySemibold text-ink" : "font-body text-ink-faint"}
                style={{ fontSize: 19 }}
              >
                {it}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
