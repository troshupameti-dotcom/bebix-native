/**
 * Ditëlindja e bebes: 20% zbritje dhe dhurata e fshehtë (migrimi 20261202090000_birthday_discount.sql), në një Postgres
 * lokal (PGlite), pa prekur bazën e vërtetë. Skema e thjeshtuar si te card.test.mjs, plus fëmijët dhe adminët.
 *
 *   npm i --no-save @electric-sql/pglite
 *   node supabase/tests/birthday.test.mjs
 */
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const SHIPPING = new URL("../migrations/20261003180000_shipping_fee.sql", import.meta.url);
const CARD = new URL("../migrations/20261004180000_card_payments.sql", import.meta.url);
const FREE = new URL("../migrations/20261005120000_card_free_shipping.sql", import.meta.url);
const BIRTHDAY = new URL("../migrations/20261202090000_birthday_discount.sql", import.meta.url);
const db = new PGlite();
process.on("uncaughtException", (e) => { console.log("GABIM i papritur:", String(e.message).slice(0, 300)); process.exit(1); });

await db.exec(`
create role anon; create role authenticated; create role service_role;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create table public.products (id uuid primary key default gen_random_uuid(), name text, price numeric, stock int, is_active boolean default true, image_url text, free_delivery boolean default false);
create table public.partners (id uuid primary key default gen_random_uuid(), company_name text, low_stock_threshold int default 5);
create table public.partner_products (id uuid primary key default gen_random_uuid(), partner_id uuid, product_id uuid, stock int, status text default 'in_stock', updated_at timestamptz);
create table public.orders (id uuid primary key default gen_random_uuid(), user_id uuid, full_name text, phone text, address text, city text, items jsonb, total_price numeric, status text default 'pending', client_ref uuid, created_at timestamptz default now(), email text);
create table public.order_items (order_id uuid, product_id uuid, partner_id uuid, partner_product_id uuid, qty int, unit_price numeric, commission_rate_applied numeric, commission_amount numeric, partner_earning numeric);
create table public.inventory_logs (partner_product_id uuid, old_stock int, new_stock int, change int, reason text, user_id uuid);
create table public.partner_notifications (partner_id uuid, type text, title text, body text, payload jsonb);
create table public.admin_notifications (type text, title text, body text, payload jsonb);
create function public.get_applicable_commission(a uuid, b uuid) returns numeric language sql as $$ select 10::numeric $$;
create function public.place_order_core(p_user uuid, a text, b text, c text, d text, e jsonb, f uuid) returns uuid language sql as $$ select null::uuid $$;
create function public.place_order(a text, b text, c text, d text, e jsonb, f uuid default null) returns uuid language sql as $$ select null::uuid $$;
create function public.place_guest_order(a text, b text, c text, d text, e jsonb, f uuid) returns uuid language sql as $$ select null::uuid $$;
-- fëmijët dhe adminët (të thjeshtuar): qasja te fëmija = pronari
create table public.children (id uuid primary key default gen_random_uuid(), owner_id uuid, name text, birth_date date, due_date date);
create table public.admins (user_id uuid primary key);
create function public.is_admin() returns boolean language sql stable security definer as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
create function public.can_access_baby_data(p_owner uuid) returns boolean language sql stable as $$ select p_owner = auth.uid() $$;
-- si në Supabase: rolet e klientit e thërrasin auth.uid()
grant usage on schema auth to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update on public.orders to authenticated;
`);

for (const [name, file] of [["arkëtimit", SHIPPING], ["kartës", CARD], ["dërgesës falas", FREE], ["ditëlindjes", BIRTHDAY], ["ditëlindjes (sërish)", BIRTHDAY]]) {
  try { await db.exec(fs.readFileSync(file, "utf8")); console.log(`OK  migrimi i ${name}`); }
  catch (e) { console.log(`GABIM te migrimi i ${name}:`, e.message); process.exit(1); }
}

let pass = 0, fail = 0;
const check = (name, ok, extra = "") => { (ok ? pass++ : fail++); console.log((ok ? "OK  " : "GABIM ") + name + (extra ? "  -> " + extra : "")); };
const one = async (q, p) => (await db.query(q, p)).rows[0];
const as = async (uid) => db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid ?? ""}', false); ${uid ? "set role authenticated;" : "set role anon;"}`);
const asOwner = async () => db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`);

const A = (await one(`insert into products (name, price, stock) values ('A', 10, 500) returning id`)).id;
const TODAY = `(now() at time zone 'Europe/Belgrade')::date`;
const user = async (birthSql) => {
  const uid = crypto.randomUUID();
  if (birthSql) await db.query(`insert into children (owner_id, name, birth_date) values ($1, 'Ana', ${birthSql})`, [uid]);
  return uid;
};
let phone = 500000;
/** Porosi nga prindi me llogari (ose mysafir kur uid mungon): `qty` copë nga 10 €, në dorëzim në Kosovë (dërgesa 2.50). */
const order = async (uid, qty) => {
  const items = JSON.stringify([{ id: A, qty, name: "x", price: 1 }]);
  const ref = crypto.randomUUID();
  await as(uid);
  const fn = uid ? "place_order" : "place_guest_order";
  const r = await one(`select public.${fn}(p_full_name => 'Ana Berisha', p_phone => '+383441${phone++}', p_address => 'Rr. Test 1', p_city => 'Prishtine', p_items => '${items}'::jsonb, p_client_ref => '${ref}'::uuid, p_country => 'XK', p_payment_method => 'cod') as id`);
  await asOwner();
  return one(`select id, total_price::float8 as total, shipping_fee::float8 as ship, discount_amount::float8 as discount, discount_reason as reason from orders where id = $1`, [r.id]);
};
const gift = async (id) => (await one(`select count(*)::int n from order_gifts where order_id = $1`, [id])).n === 1;

// --- Java e ditëlindjes ----------------------------------------------------------------------------------------
const u1 = await user(`(${TODAY} - interval '2 years')::date`);
let o = await order(u1, 3);
check("ditëlindja sot, 30 €: −20% (6 €), totali 24 + 2.50 dërgesa", o.discount === 6 && o.total === 26.5 && o.reason === "birthday", JSON.stringify(o));
check("dhurata e fshehtë u shënua për adminin", await gift(o.id));
const first = o.id;
o = await order(u1, 3);
check("e dyta në të njëjtën javë: pa zbritje (një herë për ditëlindje)", o.discount === 0 && o.total === 32.5 && !(await gift(o.id)), JSON.stringify(o));
await db.query(`update orders set status = 'cancelled' where id = $1`, [first]);
o = await order(u1, 4);
check("kur e para anulohet, zbritja vlen sërish (40 € → 32 + 2.50)", o.discount === 8 && o.total === 34.5, JSON.stringify(o));

const u2 = await user(`(${TODAY} - interval '3 years')::date`);
o = await order(u2, 2);
check("produktet 20 € (jo mbi 20): pa zbritje", o.discount === 0 && o.total === 22.5, JSON.stringify(o));

const u3 = await user(`(${TODAY} - interval '1 year' - interval '6 days')::date`);
o = await order(u3, 3);
check("dita e 7-të e javës (6 ditë pas ditëlindjes): me zbritje", o.discount === 6, JSON.stringify(o));
const u4 = await user(`(${TODAY} - interval '1 year' - interval '7 days')::date`);
o = await order(u4, 3);
check("8 ditë pas ditëlindjes: pa zbritje", o.discount === 0, JSON.stringify(o));
const u5 = await user(`(${TODAY} + interval '1 day' - interval '1 year')::date`);
o = await order(u5, 3);
check("ditëlindja nesër: ende pa zbritje", o.discount === 0, JSON.stringify(o));
const u6 = await user(TODAY);
o = await order(u6, 3);
check("dita e lindjes (mosha 0): pa zbritje", o.discount === 0, JSON.stringify(o));
const u7 = await user(null);
o = await order(u7, 3);
check("prind pa fëmijë: pa zbritje", o.discount === 0, JSON.stringify(o));
o = await order(null, 3);
check("mysafir: pa zbritje", o.discount === 0 && o.total === 32.5, JSON.stringify(o));

// --- Raste të veçanta të datës ------------------------------------------------------------------------------------
const kid = async (birth) => {
  const uid = crypto.randomUUID();
  await db.query(`insert into children (owner_id, name, birth_date) values ($1, 'X', $2)`, [uid, birth]);
  return uid;
};
const inWindow = async (uid, today) => !!(await one(`select child_id from public.birthday_discount_child($1, $2::date)`, [uid, today]));
const leap = await kid("2024-02-29");
check("29 shkurt: festohet më 28 shkurt në vit jo të brishtë", await inWindow(leap, "2027-02-28"));
check("29 shkurt: java mbaron më 6 mars", (await inWindow(leap, "2027-03-06")) && !(await inWindow(leap, "2027-03-07")));
const dec = await kid("2020-12-29");
check("java kalon vitin: 29 dhjetor → 2 janar brenda", await inWindow(dec, "2027-01-02"));
check("java kalon vitin: 5 janar jashtë", !(await inWindow(dec, "2027-01-05")));

// --- Arka: a ka zbritje tani --------------------------------------------------------------------------------------
const u8 = await user(`(${TODAY} - interval '4 years')::date`);
await as(u8);
let r = (await one(`select public.my_birthday_discount() as v`)).v;
check("arka: ka zbritje 20% (pa përmendur dhuratën)", r.eligible === true && r.percent === 20 && r.min_subtotal === 20 && !("gift" in r), JSON.stringify(r));
await asOwner();
await order(u8, 3);
await as(u8);
r = (await one(`select public.my_birthday_discount() as v`)).v;
check("arka: pas përdorimit, s'ka më", r.eligible === false, JSON.stringify(r));
await as(null);
let anonFails = false;
try { await one(`select public.my_birthday_discount() as v`); } catch { anonFails = true; }
check("mysafiri s'e thërret dot", anonFails);

// --- Dhurata: vetëm admini ----------------------------------------------------------------------------------------
await as(u1);
let readFails = false;
let seen = 0;
try { seen = (await one(`select count(*)::int n from order_gifts`)).n; } catch { readFails = true; }
check("prindi s'i sheh dhuratat (as të tijat)", readFails || seen === 0, readFails ? "leje e refuzuar" : String(seen));
const admin = crypto.randomUUID();
await asOwner();
await db.query(`insert into admins values ($1)`, [admin]);
await as(admin);
const adminSees = (await one(`select count(*)::int n from order_gifts`)).n;
check("admini i sheh dhuratat", adminSees >= 3, String(adminSees));
await db.exec(`update order_gifts set packed = true`);
check("admini e shënon si të paketuar", (await one(`select bool_and(packed) b from order_gifts`)).b === true);
await asOwner();

// --- Kthimi mbrapa: porositë pa zbritje, të dhënat mbeten ---------------------------------------------------------
const giftsBefore = (await one(`select count(*)::int n from order_gifts`)).n;
await db.exec(fs.readFileSync(new URL("../rollbacks/20261202090000_birthday_discount_rollback.sql", import.meta.url), "utf8"));
let offerGone = false;
try { await one(`select public.my_birthday_discount() as v`); } catch { offerGone = true; }
check("rollback: funksioni i ofertës s'ekziston më", offerGone);
check("rollback: dhuratat e vjetra s'fshihen", (await one(`select count(*)::int n from order_gifts`)).n === giftsBefore);

console.log(`\n${pass} OK, ${fail} gabime`);
process.exit(fail ? 1 : 0);
