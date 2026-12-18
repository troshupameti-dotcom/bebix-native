import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { CHART_COLORS, type Insights, type Slice } from "@/lib/admin/insights";
import { eur } from "@/lib/admin/labels";
import { useAdminLook } from "@/lib/admin/themeStore";

const MONTHS = ["Jan", "Shk", "Mar", "Pri", "Maj", "Qer", "Kor", "Gus", "Sht", "Tet", "Nën", "Dhj"];
const None = ({ text }: { text: string }) => <Text className="py-8 text-center font-body text-sm text-ink-faint">{text}</Text>;

/** Shitjet e 8 muajve të fundit; vlera del mbi shtyllën më të lartë dhe mbi muajin aktual. */
export function MonthBars({ months }: { months: Insights["months"] }) {
  const { accentText } = useAdminLook();
  const max = Math.max(...months.map((m) => m.revenue));
  if (!max) return <None text="Ende s’ka shitje." />;
  const peak = months.findIndex((m) => m.revenue === max);
  return (
    <View className="flex-row items-end" accessible accessibilityLabel={months.map((m) => `${MONTHS[Number(m.date.slice(5, 7)) - 1]} ${eur(m.revenue)}`).join(", ")}>
      {months.map((m, i) => (
        <View key={m.date} className="flex-1 items-center">
          <Text className="mb-1 font-bodyMedium text-[10px] text-ink-soft" numberOfLines={1}>
            {i === peak || i === months.length - 1 ? `€${Math.round(m.revenue)}` : " "}
          </Text>
          <View style={{ width: "56%", height: Math.max(3, (m.revenue / max) * 110), borderTopLeftRadius: 5, borderTopRightRadius: 5, backgroundColor: accentText, opacity: m.revenue ? 1 : 0.35 }} />
          <Text className="mt-1.5 font-body text-[11px] text-ink-soft">{MONTHS[Number(m.date.slice(5, 7)) - 1]}</Text>
        </View>
      ))}
    </View>
  );
}

/** Unaza e artikujve: legjenda mban emrin, copët dhe përqindjen, ndaj asgjë s'varet vetëm nga ngjyra. */
export function Donut({ slices, unit }: { slices: Slice[]; unit: string }) {
  const { tone } = useAdminLook();
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (!total) return <None text="Ende s’ka shitje." />;
  const colors = CHART_COLORS[tone];
  const color = (i: number) => (i >= colors.length ? CHART_COLORS.rest : colors[i]);
  const R = 42;
  const C = 2 * Math.PI * R;
  const starts = slices.map((_, i) => (slices.slice(0, i).reduce((s, x) => s + x.value, 0) / total) * C);
  return (
    <View className="flex-row items-center">
      <View style={{ width: 116, height: 116 }}>
        <Svg width={116} height={116} viewBox="0 0 100 100">
          {slices.map((s, i) => (
            <Circle key={i} cx={50} cy={50} r={R} fill="none" stroke={color(i)} strokeWidth={13} strokeDasharray={`${Math.max((s.value / total) * C - (slices.length > 1 ? 1.6 : 0), 0.6)} ${C}`} strokeDashoffset={-starts[i]} transform="rotate(-90 50 50)" />
          ))}
        </Svg>
        <View className="absolute inset-0 items-center justify-center">
          <Text className="font-display text-xl text-ink">{total}</Text>
          <Text className="font-body text-[11px] text-ink-soft">{unit}</Text>
        </View>
      </View>
      <View className="ml-4 flex-1 gap-1.5">
        {slices.map((s, i) => (
          <View key={i} className="flex-row items-center">
            <View className="mr-2 h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color(i) }} />
            <Text className="flex-1 font-body text-[12px] text-ink" numberOfLines={1}>{s.name}</Text>
            <Text className="ml-2 font-bodyMedium text-[12px] text-ink-soft">{Math.round((s.value / total) * 100)}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Klientët me më shumë blerje, si shtylla të shtrira. */
export function CustomerBars({ rows }: { rows: Insights["topCustomers"] }) {
  const { accentText, soft } = useAdminLook();
  const best = Math.max(...rows.map((r) => r.revenue), 0);
  if (!best) return <None text="Ende s’ka shitje." />;
  return (
    <View className="gap-3">
      {rows.map((r, i) => (
        <View key={i}>
          <View className="flex-row justify-between">
            <Text className="flex-1 font-body text-[13px] text-ink" numberOfLines={1}>{r.name}</Text>
            <Text className="ml-3 font-bodyMedium text-[13px] text-ink-soft">{eur(r.revenue)}</Text>
          </View>
          <View className="mt-1.5 h-2 overflow-hidden rounded-full" style={{ backgroundColor: soft }}>
            <View className="h-2 rounded-full" style={{ width: `${(r.revenue / best) * 100}%`, backgroundColor: accentText }} />
          </View>
        </View>
      ))}
    </View>
  );
}
