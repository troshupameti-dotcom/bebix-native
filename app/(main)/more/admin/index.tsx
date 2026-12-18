import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { BadgeCheck, Bell, BookOpen, ChartColumn, ChevronRight, CookingPot, ExternalLink, Flag, Megaphone, Package, Palette, Receipt, Tags, Users, type LucideIcon } from "lucide-react-native";
import { CustomerBars, Donut, MonthBars } from "@/components/admin/AdminCharts";
import { AdminScreen, Btn, Card, ErrorNote, Kpi, Loading, Panel, SectionTitle, useAdminData } from "@/components/admin/AdminUI";
import { IconTile, TILE_COLORS as C } from "@/components/settings/IconTile";
import { fetchDashboard } from "@/lib/admin/api";
import { change, dateTime, eur } from "@/lib/admin/labels";
import { useAdminColors, useAdminLook } from "@/lib/admin/themeStore";
import { WEB_BASE_URL } from "@/lib/support";

type Entry = { key: string; icon: LucideIcon; color: string; label: string; count?: number; onPress: () => void };

const MONTHS = ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"];
const DAYS = ["E diel", "E hënë", "E martë", "E mërkurë", "E enjte", "E premte", "E shtunë"];

/**
 * Paneli i adminit në app: mirëseardhja, numrat, ky muaj kundrejt të njëjtave ditë të muajit të kaluar, grafikët,
 * veprimet e fundit dhe pjesët e panelit. Punët e përditshme bëhen këtu; ato që duan ekran të madh (produkt i ri me
 * foto, analitika, markat, njoftimi për ofertë) hapen te paneli i webit.
 */
export default function AdminHome() {
  const router = useRouter();
  const theme = useAdminColors();
  const look = useAdminLook();
  const { data, error, refreshing, pull } = useAdminData(fetchDashboard, [], "pasqyra");

  const go = (path: string, params?: Record<string, string>) => router.push({ pathname: path as never, params });
  const web = (path: string) => void WebBrowser.openBrowserAsync(`${WEB_BASE_URL}/admin${path}`).catch(() => {});
  const openOrders = () => go("/more/admin/orders", data?.pendingOrders ? { status: "pending" } : undefined);

  const daily: Entry[] = [
    { key: "orders", icon: Receipt, color: C.orange, label: "Porositë", count: data?.pendingOrders, onPress: openOrders },
    { key: "products", icon: Package, color: C.blue, label: "Produktet", onPress: () => go("/more/admin/products") },
    { key: "experts", icon: BadgeCheck, color: C.teal, label: "Ekspertët", count: data?.pendingExperts, onPress: () => go("/more/admin/experts") },
    { key: "reports", icon: Flag, color: C.red, label: "Raportimet", count: data?.openReports, onPress: () => go("/more/admin/reports") },
    { key: "stories", icon: BookOpen, color: C.green, label: "Përrallat", count: data?.storyDrafts, onPress: () => go("/more/admin/stories") },
    { key: "recipes", icon: CookingPot, color: C.orange, label: "Recetat", onPress: () => go("/more/admin/recipes") },
    { key: "settings", icon: Palette, color: C.purple, label: "Cilësimet: ngjyrat dhe sfondi", onPress: () => go("/more/admin/settings") },
  ];
  const onWeb: Entry[] = [
    { key: "new", icon: Package, color: C.gray, label: "Produkt i ri (me foto)", onPress: () => web("/products/new") },
    { key: "analytics", icon: ChartColumn, color: C.gray, label: "Analitika", onPress: () => web("/analytics") },
    { key: "catalog", icon: Tags, color: C.gray, label: "Marka dhe kategori", onPress: () => web("/catalog") },
    { key: "offers", icon: Megaphone, color: C.gray, label: "Njoftim për ofertë", onPress: () => web("/offers") },
  ];

  const now = new Date();
  const ins = data?.insights;
  const versus = ins ? `ndaj 1–${ins.day} ${MONTHS[(now.getMonth() + 11) % 12]}` : "";

  return (
    <AdminScreen title="Paneli i adminit" subtitle={`${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`} fallback="/(main)/more" refreshing={refreshing} onRefresh={pull}>
      <ErrorNote message={error ?? (data?.ordersError ? `S’u lexuan porositë: ${data.ordersError}` : null)} />
      {!data && !error ? <Loading /> : null}
      {data && ins ? (
        <>
          <Card className="px-5 py-5">
            <Text className="font-body text-[13px] text-ink-soft">Mirë se erdhe në</Text>
            <Text className="mt-0.5 font-display text-4xl text-ink">TROA</Text>
            <Text className="mt-1 font-body text-[14px] text-ink-soft">
              {data.pendingOrders ? `${data.pendingOrders} ${data.pendingOrders === 1 ? "porosi pret" : "porosi presin"} konfirmimin tënd.` : "Asnjë porosi s’pret konfirmim."}
            </Text>
            <View className="mt-4 flex-row gap-2">
              <Btn small label="Hap porositë" onPress={openOrders} />
              <Btn small kind="light" label="Pamja" onPress={() => go("/more/admin/settings")} />
            </View>
          </Card>

          <View className="mb-3 flex-row gap-3">
            <Count icon={Users} label="Klientë" value={ins.customers} onPress={() => go("/more/admin/orders")} />
            <Count icon={Package} label="Produkte" value={data.products} onPress={() => go("/more/admin/products")} />
          </View>
          <View className="flex-row gap-3">
            <Count icon={Tags} label="Marka" value={data.brands} onPress={() => web("/catalog")} />
            <Count icon={BadgeCheck} label="Ekspertë" value={data.experts} onPress={() => go("/more/admin/experts")} />
          </View>

          <SectionTitle>Ky muaj</SectionTitle>
          <View className="mb-3 flex-row gap-3">
            <Kpi label="Të ardhurat" value={eur(ins.current.revenue)} delta={change(ins.current.revenue, ins.previous.revenue)} versus={versus} />
            <Kpi label="Porosi" value={String(ins.current.orders)} delta={change(ins.current.orders, ins.previous.orders)} versus={versus} />
          </View>
          <View className="flex-row gap-3">
            <Kpi label="Shporta mesatare" value={eur(ins.current.avg)} delta={change(ins.current.avg, ins.previous.avg)} versus={versus} />
            <Kpi label="Klientë të rinj" value={String(ins.current.newCustomers)} delta={change(ins.current.newCustomers, ins.previous.newCustomers)} versus={versus} />
          </View>
        </>
      ) : null}

      <SectionTitle>Puna e përditshme</SectionTitle>
      <Menu entries={daily} chevron={theme.inkFaint} />

      {data && ins ? (
        <>
          <SectionTitle>Shitjet mujore</SectionTitle>
          <Card><MonthBars months={ins.months} /></Card>
          <SectionTitle>Artikujt më të shitur</SectionTitle>
          <Card><Donut slices={data.units} unit="copë" /></Card>
          <SectionTitle>Shitjet sipas klientëve</SectionTitle>
          <Card><CustomerBars rows={ins.topCustomers} /></Card>

          <SectionTitle>30 ditët e fundit</SectionTitle>
          <View className="mb-3 flex-row gap-3">
            <Kpi label="Qarkullimi, 30 ditë" value={eur(data.revenue30)} delta={change(data.revenue30, data.revenuePrev30)} />
            <Kpi label="Porosi, 30 ditë" value={String(data.orders30)} delta={change(data.orders30, data.ordersPrev30)} />
          </View>
          <View className="mb-3 flex-row gap-3">
            <Kpi label="Shporta mesatare" value={eur(data.avgOrder30)} />
            <Kpi label="Anuluar, 30 ditë" value={`${data.cancelled30} (${data.cancelledPct30}%)`} />
          </View>
          <Kpi label="Produkte me stok 5 ose më pak" value={String(data.lowStock)} warn={data.lowStock > 0} />
        </>
      ) : null}

      {data?.activity.length ? (
        <>
          <SectionTitle>Veprimet e fundit</SectionTitle>
          <Panel className="overflow-hidden">
            {data.activity.map((a, i) => {
              const Glyph = a.type === "new_order" ? Receipt : a.type === "low_stock" ? Package : Bell;
              return (
                <Pressable key={a.id} onPress={() => go(a.type === "low_stock" ? "/more/admin/products" : "/more/admin/orders")} accessibilityRole="button" className={`flex-row items-center px-4 py-3 active:opacity-70 ${i < data.activity.length - 1 ? "border-b border-cream-line" : ""}`}>
                  <View className="h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: look.accentBg }}>
                    <Glyph size={17} color={look.accentText} strokeWidth={2} />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-bodyMedium text-sm text-ink" numberOfLines={1}>{a.title}</Text>
                    {a.body ? <Text className="font-body text-xs text-ink-soft" numberOfLines={1}>{a.body}</Text> : null}
                  </View>
                  <Text className="ml-2 font-body text-[11px] text-ink-faint">{dateTime(a.at)}</Text>
                </Pressable>
              );
            })}
          </Panel>
        </>
      ) : null}

      <SectionTitle>Në panelin e webit</SectionTitle>
      <Menu entries={onWeb} chevron={theme.inkFaint} external />

      {data && data.top.length > 0 ? (
        <>
          <SectionTitle>Produktet me më shumë qarkullim</SectionTitle>
          <Panel className="overflow-hidden">
            {data.top.map((p, i) => (
              <View key={p.id} className={`flex-row items-center px-4 py-3 ${i < data.top.length - 1 ? "border-b border-cream-line" : ""}`}>
                <Text className="mr-3 w-5 font-bodySemibold text-[13px] text-ink-faint">{i + 1}</Text>
                <Text className="flex-1 font-bodyMedium text-sm text-ink" numberOfLines={1}>{p.name}</Text>
                <Text className="ml-3 font-body text-xs text-ink-soft">{p.units} copë</Text>
                <Text className="ml-3 font-bodySemibold text-sm text-ink">{eur(p.revenue)}</Text>
              </View>
            ))}
          </Panel>
        </>
      ) : null}
    </AdminScreen>
  );
}

function Count({ icon: Glyph, label, value, onPress }: { icon: LucideIcon; label: string; value: number; onPress: () => void }) {
  const look = useAdminLook();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} className="flex-1 flex-row items-center p-3.5 active:opacity-80" style={look.card}>
      <View className="h-10 w-10 items-center justify-center rounded-2xl" style={look.button}>
        <Glyph size={19} color={look.onAccent} strokeWidth={2} />
      </View>
      <View className="ml-3 flex-1">
        <Text className="font-display text-xl text-ink">{value}</Text>
        <Text className="font-body text-xs text-ink-soft" numberOfLines={1}>{label}</Text>
      </View>
    </Pressable>
  );
}

function Menu({ entries, chevron, external = false }: { entries: Entry[]; chevron: string; external?: boolean }) {
  return (
    <Panel className="overflow-hidden">
      {entries.map((e, i) => (
        <Pressable
          key={e.key}
          onPress={e.onPress}
          accessibilityRole="button"
          accessibilityLabel={e.count ? `${e.label}, ${e.count} presin` : e.label}
          className={`flex-row items-center px-4 py-3 active:opacity-70 ${i < entries.length - 1 ? "border-b border-cream-line" : ""}`}
        >
          <IconTile icon={e.icon} color={e.color} />
          <Text className="ml-3 flex-1 font-bodyMedium text-[15px] text-ink">{e.label}</Text>
          {e.count ? (
            <View className="mr-2 min-w-[24px] items-center rounded-full px-2 py-0.5" style={{ backgroundColor: C.red }}>
              <Text className="font-bodySemibold text-[12px] text-white">{e.count}</Text>
            </View>
          ) : null}
          {external ? <ExternalLink size={16} color={chevron} strokeWidth={2} /> : <ChevronRight size={18} color={chevron} strokeWidth={2} />}
        </Pressable>
      ))}
    </Panel>
  );
}
