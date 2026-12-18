/**
 * Llogaritjet e pasqyrës nga porositë: muajt, ky muaj kundrejt të njëjtave ditë të muajit të kaluar, klientët.
 * I NJËJTI SKEDAR te web-i dhe te app-i. Porositë e anuluara s'numërohen askund.
 */
export type InsightOrder = {
  created_at: string;
  status: string;
  total_price: number | string | null;
  full_name?: string | null;
  phone?: string | null;
  user_id?: string | null;
};
export type Slice = { name: string; value: number };
type Totals = { revenue: number; orders: number; avg: number; newCustomers: number };
export type Insights = {
  customers: number;
  /** Nga më i vjetri te ky muaj; `date` = dita e parë e muajit. */
  months: { date: string; revenue: number; orders: number }[];
  current: Totals;
  previous: Totals;
  /** Dita e sotme e muajit: krahasimi merr vetëm ditët 1 deri te kjo. */
  day: number;
  topCustomers: { name: string; revenue: number; orders: number }[];
};

const num = (v: unknown) => Number(v) || 0;
const digits = (v: string | null | undefined) => (v ?? "").replace(/\D/g, "").replace(/^(00)?(383|355|389)/, "").replace(/^0+/, "");

/** I njëjti klient: telefoni (porositë bëhen edhe pa llogari), pastaj llogaria, pastaj emri. */
function customerKey(o: InsightOrder): string {
  return digits(o.phone) || o.user_id || (o.full_name ?? "").trim().toLowerCase() || "?";
}

const monthBefore = (ym: string, n: number) => {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 - n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

/** `dayOf`: dita VVVV-MM-DD e një çasti (web-i sipas orës së Kosovës, app-i sipas telefonit). */
export function buildInsights(orders: InsightOrder[], today: string, dayOf: (iso: string) => string, monthCount = 8): Insights {
  const thisMonth = today.slice(0, 7);
  const lastMonth = monthBefore(thisMonth, 1);
  const day = Number(today.slice(8, 10));
  const months = Array.from({ length: monthCount }, (_, i) => ({ date: `${monthBefore(thisMonth, monthCount - 1 - i)}-01`, revenue: 0, orders: 0 }));
  const byMonth = new Map(months.map((m) => [m.date.slice(0, 7), m]));
  const people = new Map<string, { name: string; revenue: number; orders: number; first: string }>();
  const totals = () => ({ revenue: 0, orders: 0, avg: 0, newCustomers: 0 });
  const current = totals();
  const previous = totals();
  const bucket = (ymd: string) => (ymd.slice(0, 7) === thisMonth ? current : ymd.slice(0, 7) === lastMonth && Number(ymd.slice(8, 10)) <= day ? previous : null);

  const live = orders.filter((o) => o.status !== "cancelled").sort((a, b) => a.created_at.localeCompare(b.created_at));
  for (const o of live) {
    const ymd = dayOf(o.created_at);
    const value = num(o.total_price);
    for (const t of [byMonth.get(ymd.slice(0, 7)), bucket(ymd)]) {
      if (!t) continue;
      t.revenue += value;
      t.orders += 1;
    }
    const key = customerKey(o);
    const p = people.get(key);
    if (p) {
      p.revenue += value;
      p.orders += 1;
      if (o.full_name?.trim()) p.name = o.full_name.trim();
    } else {
      people.set(key, { name: o.full_name?.trim() || "Pa emër", revenue: value, orders: 1, first: ymd });
    }
  }
  for (const p of people.values()) {
    const t = bucket(p.first);
    if (t) t.newCustomers += 1;
  }
  for (const t of [current, previous]) t.avg = t.orders ? t.revenue / t.orders : 0;
  const topCustomers = [...people.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5).map(({ name, revenue, orders: n }) => ({ name, revenue, orders: n }));
  return { customers: people.size, months, current, previous, day, topCustomers };
}

/** Pjesët e unazës: `keep` më të mëdhatë, të tjerat bashkë te "Të tjera". */
export function toSlices(rows: Slice[], keep = 5): Slice[] {
  const sorted = rows.filter((r) => r.value > 0).sort((a, b) => b.value - a.value);
  const rest = sorted.slice(keep).reduce((s, r) => s + r.value, 0);
  return rest > 0 ? [...sorted.slice(0, keep), { name: "Të tjera", value: rest }] : sorted;
}

/** Ngjyrat e unazës, me radhë të caktuar (të kontrolluara për daltonizëm), për kartelë të çelët dhe të errët. */
export const CHART_COLORS = {
  light: ["#257DE0", "#F47230", "#00B894", "#F2A600", "#EE7FAC"],
  dark: ["#338CED", "#E76624", "#00A888", "#D28E05", "#E24D8B"],
  rest: "#8E929C",
} as const;
