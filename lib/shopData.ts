import { supabase } from "@/lib/supabase/client";
import { Product, Brand } from "@/lib/homeContent";
import { localize } from "@/lib/i18n/content";
import { IconName } from "@/components/ui/Icon";
import { ageOverlapFilter, type AgeBand } from "@/lib/shop/age";

/**
 * Lidhja e Shop-it me tabelën `products`.
 *
 * KUJDES — kjo shtresë është rishkruar për katalog të madh (5000+ produkte).
 * Rregulli: filtrimi, kërkimi, renditja dhe faqosja bëhen NË SERVER.
 * Asnjë funksion këtu nuk duhet të kthejë "të gjitha produktet": më parë
 * `fetchProducts()` i merrte të gjitha pa asnjë kufi. Me 5000 produkte kjo
 * do të thoshte disa MB në një përgjigje të vetme, dhe nëse projekti ka
 * `db-max-rows` të vendosur, produktet mbi atë numër do të zhdukeshin pa
 * asnjë gabim — thjesht nuk do të ishin aty.
 */

/** Sa produkte merren për faqe gjatë scroll-it. */
export const PRODUCT_PAGE_SIZE = 24;

/** Kolonat e nevojshme për një kartelë liste — pa `description`, pa `gallery_urls`. */
const LIST_COLUMNS =
  "id, name, price, compare_at_price, image_url, accent, rating, review_count, badge, stock, free_delivery, merchant_name, min_age_months, max_age_months, brands(name), categories(key, icon)";

const DETAIL_COLUMNS = `${LIST_COLUMNS}, description, gallery_urls`;

type ProductRow = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  compare_at_price: number | null;
  image_url: string | null;
  gallery_urls?: string[] | null;
  accent: "olive" | "orange";
  rating: number;
  review_count: number;
  badge: "new" | "sale" | "bestseller" | null;
  stock: number;
  free_delivery: boolean;
  merchant_name: string | null;
  min_age_months: number | null;
  max_age_months: number | null;
  brands: { name: string } | null;
  categories: { key: string; icon: string | null } | null;
};

type BrandRow = {
  id: string;
  name: string;
  tagline: string | null;
  icon: string | null;
  logo_url: string | null;
};

export type ProductSort = "newest" | "priceAsc" | "priceDesc" | "rating";

export type ProductQuery = {
  search?: string;
  /** Celesi i kategorise nga baza, ose "all". */
  category?: string;
  /** Çelësi i nënkategorisë brenda kategorisë (p.sh. "biberone-qetesues"); s'vlen pa `category`. */
  subcategory?: string | null;
  brandId?: string;
  sort?: ProductSort;
  /** Faqja, duke nisur nga 0. */
  page?: number;
  pageSize?: number;
  /** Vetëm produktet me çmim të vjetër më të lartë — për seksionin "Në ofertë". */
  onSaleOnly?: boolean;
  /** Vetëm produktet që kanë stok. */
  inStockOnly?: boolean;
  /** Çmimi deri në kaq euro (përfshirë). */
  priceMax?: number | null;
  /** Vetëm produktet me shenjën "Top" — për rreshtin "Më të shiturat". */
  bestsellersOnly?: boolean;
  /** Grupmosha: produktet e përshtatshme për këtë interval (ose pa kufi moshe). */
  age?: AgeBand | null;
  /**
   * Renditja sipas moshës (sistemi i moshës): produktet që përputhen dalin të parat, ato pa moshë pas tyre,
   * të tjerat në fund — asgjë s'fshihet. null = renditja e sotme.
   */
  ranking?: ShopRanking | null;
};

/** Mosha për renditjen: e fëmijës aktiv (from = to), një grupmoshë e zgjedhur, ose shtatzënia. */
export type ShopRanking = { ageFrom: number | null; ageTo: number | null; pregnancy: boolean };

export type ProductPage = {
  items: Product[];
  /** Sa produkte i përgjigjen filtrit në total (jo sa u kthyen). */
  total: number;
  hasMore: boolean;
};

/** Ikona e kategorise vjen nga paneli; nese s'eshte e vlefshme, kub. */
function iconForCategory(icon: string | null | undefined): IconName {
  if (icon && VALID_ICONS.has(icon as IconName)) return icon as IconName;
  return "cube";
}

/**
 * Fusha `icon` e kategorise mban ose emrin e nje ikone, ose nje emoji.
 *
 * Nente kategori me te njejten ikone `sparkle` ishin nente kuti te njejta:
 * shiriti nuk tregonte asgje. Emoji-t dallohen menjehere, vijne me ngjyren e
 * vet dhe nuk kerkojne asnje aset. Nese paneli vendos nje emer ikone, ajo
 * ikone perdoret si me pare.
 */
function emojiForCategory(icon: string | null | undefined): string | null {
  if (!icon) return null;
  if (VALID_ICONS.has(icon as IconName)) return null;
  const trimmed = icon.trim();
  if (isImageUrl(trimmed)) return null;
  // Cdo gje jo-ASCII trajtohet si emoji; emrat e ikonave jane ASCII.
  return trimmed && /[^\u0000-\u007F]/.test(trimmed) ? trimmed : null;
}

/**
 * Fusha `icon` mban tashme ose nje emer ikone, ose nje emoji, ose nje URL.
 *
 * Tre kuptime ne nje kolone eshte nje me shume se sa do te doja, por kjo i
 * lejon panelit ta nderroje figuren e nje kategorie duke ngjitur nje link,
 * pikerisht si behet me produktet, pa migrim skeme.
 */
function isImageUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  return /^https?:\/\//i.test(value.trim());
}

function imageUrlForCategory(icon: string | null | undefined): string | null {
  const trimmed = icon?.trim() ?? "";
  return isImageUrl(trimmed) ? trimmed : null;
}

const VALID_ICONS = new Set<IconName>([
  "home", "baby", "shop", "community", "more", "chevronLeft", "chevronRight", "share", "edit",
  "bell", "cart", "search", "sparkle", "send", "plus", "camera", "flash", "close", "heart",
  "comment", "bookmark", "moon", "globe", "lock", "download", "family", "shield", "repeat",
  "droplet", "spoon", "chart", "cube", "check", "flame", "bath", "pill", "play", "syringe",
  "eye", "eyeOff",
]);
function iconForBrand(icon: string | null): IconName {
  if (icon && VALID_ICONS.has(icon as IconName)) return icon as IconName;
  return "sparkle";
}

function mapRow(row: ProductRow): Product {
  return {
    id: row.id,
    name: localize(row.name),
    description: row.description ? localize(row.description) : null,
    brand: row.brands?.name ?? "TROA",
    price: Number(row.price),
    compareAtPrice: row.compare_at_price != null ? Number(row.compare_at_price) : null,
    category: row.categories?.key ?? "",
    icon: iconForCategory(row.categories?.icon),
    emoji: emojiForCategory(row.categories?.icon),
    accent: row.accent,
    rating: Number(row.rating),
    badge: row.badge,
    reviewCount: row.review_count,
    imageUrl: row.image_url,
    freeDelivery: row.free_delivery ?? false,
    merchant: row.merchant_name ?? null,
    stock: row.stock ?? 0,
    minAgeMonths: row.min_age_months ?? null,
    maxAgeMonths: row.max_age_months ?? null,
    galleryUrls: Array.isArray(row.gallery_urls) ? row.gallery_urls : [],
  };
}

/** Logot e ngarkuara para se adresa të bëhej troa-eu.com kanë ende adresën e vjetër te baza. */
const currentHost = (url: string) => url.replace(/^https?:\/\/(www\.)?bebix\.store(?=\/)/i, "https://troa-eu.com");

function mapBrandRow(row: BrandRow, index: number): Brand {
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline ?? "",
    icon: iconForBrand(row.icon),
    accent: index % 2 === 0 ? "olive" : "orange",
    logoUrl: row.logo_url ? currentHost(row.logo_url) : null,
  };
}

// ---------------------------------------------------------------------
// Kategoritë — tabelë e vogël, mbahet në memorie për të kthyer key -> id.
// Filtri duhet të jetë `category_id = ...` në server; pa këtë hartë do të
// duhej një join `!inner`, që i heq produktet pa kategori.
// ---------------------------------------------------------------------

export type ShopCategory = {
  id: string;
  key: string;
  label: string;
  labelEn: string;
  icon: IconName;
  /** Emoji nga paneli; kur eshte null, perdoret `icon`. */
  emoji: string | null;
  /** URL figure nga paneli; ka perparesi mbi figuren e app-it. */
  imageUrl: string | null;
};

/** Kategoritë mbahen pak minuta (jo gjithë sesionin), që ndryshimet e adminit të duken pa e rihapur app-in. */
const CATEGORY_TTL_MS = 5 * 60 * 1000;
let categoryCache: { at: number; list: ShopCategory[] } | null = null;

export async function fetchCategories(): Promise<ShopCategory[]> {
  if (categoryCache && Date.now() - categoryCache.at < CATEGORY_TTL_MS) return categoryCache.list;
  const { data, error } = await supabase.from("categories").select("id, key, label, label_en, icon").order("sort_order");
  if (error) throw error;
  // Të gjitha kategoritë, njësoj si te webi (edhe pa produkte ende): dyqani duhet të duket i plotë.
  const list = (data ?? []).map((c: any) => ({
    id: c.id,
    key: c.key,
    label: c.label,
    labelEn: c.label_en || c.label,
    icon: iconForCategory(c.icon),
    emoji: emojiForCategory(c.icon),
    imageUrl: imageUrlForCategory(c.icon),
  }));
  categoryCache = { at: Date.now(), list };
  return list;
}

async function categoryIdFor(key: string | undefined): Promise<string | null> {
  if (!key || key === "all") return null;
  const categories = await fetchCategories();
  return categories.find((c) => c.key === key)?.id ?? null;
}

/** Nënkategoria e një kategorie (p.sh. Ushqyerja → Biberon qetësues). `count` 0 = "Së shpejti". */
export type ShopSubcategory = {
  id: string;
  key: string;
  label: string;
  count: number;
};

type SubcategoryRow = { id: string | null; key: string | null; label: string | null; label_en: string | null; product_count: number };

const subcategoryCache = new Map<string, { at: number; list: ShopSubcategory[] }>();

/** Fshin kategoritë dhe nënkategoritë e mbajtura në memorie (testet; ose pas një ndryshimi të adminit). */
export function resetShopDataCache(): void {
  categoryCache = null;
  subcategoryCache.clear();
}

/**
 * Nënkategoritë e një kategorie me numrin e produkteve, edhe ato pa produkte, si te webi (`shop_category_tree`,
 * migrimi 20261105160000). Kur pema s'është ende në server, bie te `shop_subcategories` (vetëm ato me produkte);
 * para migrimit 20261105090000 kthehet listë bosh dhe dyqani duket si më parë.
 */
export async function fetchSubcategories(categoryKey: string | undefined, language: "sq" | "en" = "sq"): Promise<ShopSubcategory[]> {
  if (!categoryKey || categoryKey === "all") return [];
  const cacheKey = `${categoryKey}|${language}`;
  const hit = subcategoryCache.get(cacheKey);
  if (hit && Date.now() - hit.at < CATEGORY_TTL_MS) return hit.list;
  let rows: SubcategoryRow[] | null = null;
  const tree = await supabase.rpc("shop_category_tree");
  if (!tree.error && Array.isArray(tree.data)) {
    // Pema ka të paktën një rresht për çdo kategori; pa të, kategoria s'njihet dhe provohet rruga e vjetër.
    const own = (tree.data as (SubcategoryRow & { category_key: string })[]).filter((r) => r.category_key === categoryKey);
    if (own.length > 0) rows = own;
  }
  if (!rows) {
    const { data, error } = await supabase.rpc("shop_subcategories", { p_category: categoryKey });
    if (error || !Array.isArray(data)) return [];
    rows = data as SubcategoryRow[];
  }
  const list = rows.flatMap((s) =>
    s.id && s.key && s.label
      ? [{ id: s.id, key: s.key, label: language === "en" ? (s.label_en ?? s.label) : s.label, count: Number(s.product_count) || 0 }]
      : []
  );
  subcategoryCache.set(cacheKey, { at: Date.now(), list });
  return list;
}

/** Markat që përputhen me tekstin e kërkimit — tabelë e vogël, një kërkesë e shpejtë. */
async function brandIdsMatching(search: string): Promise<string[]> {
  const { data } = await supabase.from("brands").select("id").ilike("name", `%${search}%`).limit(20);
  return (data ?? []).map((b: any) => b.id);
}

/** Karakteret që PostgREST i lexon si sintaksë brenda një filtri `or`. */
function sanitize(term: string): string {
  return term.replace(/[(),*%\\]/g, " ").trim();
}

/**
 * Një faqe produktesh. E vetmja rrugë që duhet përdorur nga listat.
 */
/** Serveri s'e ka ende funksionin e renditjes (migrimi i dyqanit s'është aplikuar): rruga e vjetër. */
let rankedUnavailable = false;

/**
 * Faqja e renditur te serveri (`shop_product_order`): radha dhe numri total vijnë prej andej, produktet lexohen
 * pastaj si gjithmonë (me markën dhe kategorinë) dhe vihen në atë radhë. Kurrë s'filtron sipas moshës.
 * null = funksioni mungon.
 */
async function fetchRankedPage(q: ProductQuery, page: number, pageSize: number): Promise<ProductPage | null> {
  const ranking = q.ranking ?? (q.age ? { ageFrom: q.age.from, ageTo: q.age.to, pregnancy: false } : null);
  const { data, error } = await supabase.rpc("shop_product_order", {
    p_category: q.category && q.category !== "all" ? q.category : null,
    p_brand: q.brandId ?? null,
    p_on_sale: !!q.onSaleOnly,
    p_search: sanitize(q.search ?? "") || null,
    p_sort: q.sort ?? "newest",
    p_age_from: ranking?.ageFrom ?? null,
    p_age_to: ranking?.ageTo ?? null,
    p_pregnancy: !!ranking?.pregnancy,
    p_offset: page * pageSize,
    p_limit: pageSize,
    // Dërgohet vetëm kur është zgjedhur: funksioni i vjetër (para migrimit) s'e njeh këtë parametër.
    ...(q.subcategory && q.category && q.category !== "all" ? { p_subcategory: q.subcategory } : {}),
    // Filtrat e 15 nëntorit: dërgohen vetëm kur janë zgjedhur, që funksioni para migrimit të vazhdojë të punojë.
    ...(q.inStockOnly ? { p_in_stock: true } : {}),
    ...(q.priceMax != null ? { p_price_max: q.priceMax } : {}),
    ...(q.bestsellersOnly ? { p_bestsellers: true } : {}),
  });
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") {
      // Me filtrat e rinj, mungesa do të thotë vetëm që migrimi i tyre s'është ekzekutuar: kjo thirrje lexon drejt
      // nga tabela, por renditja e serverit mbetet në përdorim për të tjerat.
      if (!(q.inStockOnly || q.priceMax != null || q.bestsellersOnly)) rankedUnavailable = true;
      return null;
    }
    throw error;
  }
  const order = (data ?? []) as { product_id: string; pos: number; total_count: number }[];
  const total = order.length ? Number(order[0].total_count) : 0;
  if (order.length === 0) return { items: [], total, hasMore: false };
  const { data: rows, error: rowsError } = await supabase
    .from("products")
    .select(LIST_COLUMNS)
    .in("id", order.map((o) => o.product_id));
  if (rowsError) throw rowsError;
  const byId = new Map(((rows ?? []) as unknown as ProductRow[]).map((r) => [r.id, mapRow(r)]));
  const items = order.map((o) => byId.get(o.product_id)).filter((p): p is Product => !!p);
  return { items, total, hasMore: page * pageSize + order.length < total };
}

export async function fetchProductPage(q: ProductQuery = {}): Promise<ProductPage> {
  if (!rankedUnavailable) {
    const ranked = await fetchRankedPage(q, q.page ?? 0, q.pageSize ?? PRODUCT_PAGE_SIZE);
    if (ranked) return ranked;
  }
  const page = q.page ?? 0;
  const pageSize = q.pageSize ?? PRODUCT_PAGE_SIZE;
  const from = page * pageSize;

  let query = supabase
    .from("products")
    .select(LIST_COLUMNS, { count: "exact" })
    .eq("is_active", true);

  const categoryId = await categoryIdFor(q.category);
  if (categoryId) query = query.eq("category_id", categoryId);
  if (categoryId && q.subcategory) {
    const sub = (await fetchSubcategories(q.category)).find((s) => s.key === q.subcategory);
    if (sub) query = query.eq("subcategory_id", sub.id);
  }
  if (q.brandId) query = query.eq("brand_id", q.brandId);
  if (q.onSaleOnly) query = query.not("compare_at_price", "is", null);
  if (q.inStockOnly) query = query.gt("stock", 0);
  if (q.priceMax != null) query = query.lte("price", q.priceMax);
  if (q.bestsellersOnly) query = query.eq("badge", "bestseller");
  if (q.age) query = query.or(ageOverlapFilter(q.age));

  const search = sanitize(q.search ?? "");
  if (search) {
    // Emri i produktit ose emri i markës. Marka kërkohet veçmas sepse një
    // filtër mbi tabelën e lidhur do të kërkonte join `!inner`, që i heq
    // produktet pa markë.
    const brandIds = await brandIdsMatching(search);
    query = brandIds.length
      ? query.or(`name.ilike.%${search}%,brand_id.in.(${brandIds.join(",")})`)
      : query.ilike("name", `%${search}%`);
  }

  switch (q.sort ?? "newest") {
    case "priceAsc":
      query = query.order("price", { ascending: true });
      break;
    case "priceDesc":
      query = query.order("price", { ascending: false });
      break;
    case "rating":
      query = query.order("rating", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  // Renditje e dytë e qëndrueshme: pa të, produktet me të njëjtin çmim
  // mund të ndërrojnë vend mes faqeve dhe të dublohen gjatë scroll-it.
  query = query.order("id", { ascending: true }).range(from, from + pageSize - 1);

  const { data, error, count } = await query;
  if (error) throw error;

  const items = (data as unknown as ProductRow[]).map(mapRow);
  const total = count ?? items.length;
  return { items, total, hasMore: from + items.length < total };
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select(DETAIL_COLUMNS)
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;
  return data ? mapRow(data as unknown as ProductRow) : null;
}

/** Produkte të ngjashme për ekranin e detajeve — më parë shkarkohej gjithë katalogu për 4 kartela. */
export async function fetchRelatedProducts(
  category: string,
  excludeId: string,
  limit = 6
): Promise<Product[]> {
  const categoryId = await categoryIdFor(category);
  let query = supabase.from("products").select(LIST_COLUMNS).eq("is_active", true).neq("id", excludeId);
  if (categoryId) query = query.eq("category_id", categoryId);

  const { data, error } = await query.order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return (data as unknown as ProductRow[]).map(mapRow);
}

/** Produkte të zgjedhura për Home — një rresht i vetëm, jo katalogu. */
export async function fetchFeaturedProducts(limit = 6): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(LIST_COLUMNS)
    .eq("is_active", true)
    .gt("stock", 0)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as unknown as ProductRow[]).map(mapRow);
}

/**
 * Produktet me kufi moshe që i përshtaten moshës së bebit (në muaj) — për
 * sugjerimin e vetëm te Home/Dyqani. Produktet "për të gjitha moshat" s'hyjnë.
 */
export async function fetchAgeProducts(months: number, limit = 40): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(LIST_COLUMNS)
    .eq("is_active", true)
    .gt("stock", 0)
    .or("min_age_months.not.is.null,max_age_months.not.is.null")
    .or(ageOverlapFilter({ key: "now", from: months, to: months }))
    .order("rating", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as unknown as ProductRow[]).map(mapRow);
}

/**
 * Produktet në stok që emri u përputhet me një shprehje (PostgreSQL, pa dallim shkronjash), dhe që i përshtaten
 * moshës (ose janë për të gjitha moshat). Për "Mjetet që të ndihmojnë" te receta: pak rreshta, pa njoftime.
 */
export async function fetchProductsMatching(nameRegex: string, age: { from: number; to: number }, limit = 20): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(LIST_COLUMNS)
    .eq("is_active", true)
    .gt("stock", 0)
    .filter("name", "imatch", nameRegex)
    .or(ageOverlapFilter({ key: "range", ...age }))
    .order("rating", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as unknown as ProductRow[]).map(mapRow);
}

export async function fetchBrands(limit = 40): Promise<Brand[]> {
  const { data, error } = await supabase.from("brands").select("*").order("name").limit(limit);
  if (error) throw error;
  return (data as unknown as BrandRow[]).map(mapBrandRow);
}

export async function fetchBrandById(id: string): Promise<Brand | null> {
  const { data, error } = await supabase.from("brands").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? mapBrandRow(data as unknown as BrandRow, 0) : null;
}
