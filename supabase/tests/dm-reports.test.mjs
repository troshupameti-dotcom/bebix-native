/**
 * Prova e raportimit të mesazheve private (20261228090000_dm_reports.sql) në një Postgres lokal (PGlite).
 * Nisja:  node supabase/tests/dm-reports.test.mjs   (me @electric-sql/pglite të instaluar)
 */
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const MIGRATION = new URL("../migrations/20261228090000_dm_reports.sql", import.meta.url);
const db = new PGlite();
process.on("uncaughtException", (e) => { console.log("GABIM i papritur:", String(e.message).slice(0, 300)); process.exit(1); });

// Gjendja e prodhimit (sa i duhet testit): bisedat, mesazhet me RLS, is_admin().
await db.exec(`
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create role anon; create role authenticated; create role service_role;
grant usage on schema public, auth to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
create table public.admins (user_id uuid primary key);
create function public.is_admin() returns boolean language sql stable security definer as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
create table public.dm_conversations (id uuid primary key default gen_random_uuid(), a uuid, b uuid);
create function public.dm_is_member(p uuid) returns boolean language sql stable security definer as $$ select exists (select 1 from public.dm_conversations where id = p and auth.uid() in (a, b)) $$;
create table public.dm_messages (id uuid primary key default gen_random_uuid(), conversation_id uuid not null references public.dm_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade, kind text not null default 'text', body text not null default '', created_at timestamptz not null default now());
alter table public.dm_messages enable row level security;
create policy r on public.dm_messages for select to authenticated using (public.dm_is_member(conversation_id));
create policy d on public.dm_messages for delete to authenticated using (sender_id = auth.uid());
`);
for (const i of [1, 2]) {
  try { await db.exec(fs.readFileSync(MIGRATION, "utf8")); console.log(`OK  migrimi u ekzekutua (${i})`); }
  catch (e) { console.log("GABIM te migrimi:", e.message); process.exit(1); }
}

let pass = 0, fail = 0;
const check = (name, ok) => { (ok ? pass++ : fail++); console.log((ok ? "OK  " : "GABIM ") + name); };
const all = async (q, p) => (await db.query(q, p)).rows;
const as = async (uid) => { await db.exec(`reset role; select set_config('test.uid', '${uid ?? ""}', false); ${uid ? "set role authenticated;" : "set role anon;"}`); };
const root = () => db.exec("reset role");
const fails = async (q, p) => { try { await db.query(q, p); return null; } catch (e) { return e.message; } };
const mk = async (e) => (await all(`insert into auth.users (email) values ($1) returning id`, [e]))[0].id;
const ana = await mk("ana@x"), ben = await mk("ben@x"), cia = await mk("cia@x"), admin = await mk("admin@x");
await db.query(`insert into public.admins values ($1)`, [admin]);
const conv = (await all(`insert into public.dm_conversations (a, b) values ($1, $2) returning id`, [ana, ben]))[0].id;
const msg = async (kind, body) => (await all(`insert into public.dm_messages (conversation_id, sender_id, kind, body) values ($1, $2, $3, $4) returning id`, [conv, ben, kind, body]))[0].id;
const bad = await msg("text", "fyerje"), bad2 = await msg("text", "fyerje 2"), shot = await msg("screenshot", "");
const REPORT = `select public.report_dm_message($1, $2)`;

await as(ana);
check("Ana raporton mesazhin e Benit", (await fails(REPORT, [bad, "harassment"])) === null);
check("raportimi i dytë s'jep gabim", (await fails(REPORT, [bad, "spam"])) === null);
check("arsye e panjohur refuzohet", !!(await fails(REPORT, [bad2, "xyz"])));
check("shënimi i screenshot-it s'raportohet", !!(await fails(REPORT, [shot, "other"])));
check("raportuesi s'i lexon raportimet", (await all(`select * from public.dm_reports`)).length === 0);
check("shkrimi direkt refuzohet", !!(await fails(`insert into public.dm_reports (reporter_id, reported_user_id, message_text, message_at, reason) values ($1, $2, 'x', now(), 'spam')`, [ana, ben])));
check("jo-admini s'fshin dot", !!(await fails(`select public.remove_reported_dm(gen_random_uuid())`)));
await as(ben);
check("mesazhin tënd s'e raporton dot", (await fails(REPORT, [bad, "spam"]))?.includes("dm_report_not_allowed"));
await as(cia);
check("kush s'është në bisedë s'raporton dot", (await fails(REPORT, [bad, "spam"]))?.includes("dm_report_not_allowed"));
await as(null);
check("pa llogari: s'raporton dot", !!(await fails(REPORT, [bad, "spam"])));
check("pa llogari: s'lexon dot", !!(await fails(`select * from public.dm_reports`)));

await as(admin);
let rows = await all(`select * from public.dm_reports`);
check("admini e sheh një raportim me tekstin dhe arsyen e parë", rows.length === 1 && rows[0].message_text === "fyerje" && rows[0].reason === "harassment" && rows[0].reported_user_id === ben);
check("admini s'e lexon bisedën", (await all(`select * from public.dm_messages`)).length === 0);
await db.query(`update public.dm_reports set status = 'reviewed' where id = $1`, [rows[0].id]);
check("admini e shënon të shqyrtuar", (await all(`select status from public.dm_reports`))[0].status === "reviewed");
await db.query(`select public.remove_reported_dm($1)`, [rows[0].id]);
rows = await all(`select * from public.dm_reports`);
check("pas fshirjes raportimi mbetet, me tekstin", rows.length === 1 && rows[0].status === "removed" && rows[0].message_id === null && rows[0].message_text === "fyerje");
await root();
check("u fshi vetëm mesazhi i raportuar", (await all(`select id from public.dm_messages`)).map((r) => r.id).sort().join() === [bad2, shot].sort().join());
await db.query(`delete from auth.users where id = $1`, [ben]);
check("fshirja e llogarisë i heq edhe raportimet", (await all(`select * from public.dm_reports`)).length === 0);

console.log(`\n${pass} OK, ${fail} gabime`);
process.exit(fail ? 1 : 0);
