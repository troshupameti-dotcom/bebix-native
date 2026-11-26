/**
 * Prova e "Mëso" (PGlite): përmbajtja e papublikuar s'del te askush, leximi vetëm i të publikuarave, app-i s'shkruan,
 * migrimi i sigurt për dy ekzekutime, edhe kur skedari origjinal i Metit është ekzekutuar më parë.
 * Nisja:  node supabase/tests/learn.test.mjs   (me @electric-sql/pglite të instaluar)
 */
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

// Si Supabase pas 30 tetorit 2026: tabelat e reja s'marrin më leje vetë (pa GRANT → "permission denied").
const AFTER_OCT_30 = "create role service_role bypassrls; alter default privileges in schema public revoke all on tables from anon, authenticated;";
const MIGRATION = fs.readFileSync(new URL("../migrations/20261126120000_learn_content.sql", import.meta.url), "utf8");
process.on("uncaughtException", (e) => { console.log("GABIM i papritur:", String(e.message).slice(0, 300)); process.exit(1); });

async function freshDb() {
  const db = new PGlite();
  await db.exec(`
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create role anon; create role authenticated;
grant usage on schema public, auth to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
`);
  await db.exec(AFTER_OCT_30);
  return db;
}

let pass = 0, fail = 0;
const check = (name, ok) => { (ok ? pass++ : fail++); console.log((ok ? "OK  " : "GABIM ") + name); };
const count = async (db, q) => (await db.query(`select count(*)::int n from (${q}) x`)).rows[0].n;
const fails = async (db, q) => { try { await db.query(q); return false; } catch { return true; } };
const as = async (db, role) => { await db.exec(`reset role; ${role ? `set role ${role};` : ""}`); };

// --- 1) Baza e re, migrimi dy herë ---------------------------------------------------
const db = await freshDb();
for (const name of ["i pari", "i dyti"]) {
  try { await db.exec(MIGRATION); console.log(`OK  migrimi (${name})`); }
  catch (e) { console.log("GABIM te migrimi:", e.message); process.exit(1); }
}
await as(db, null);
check("ekzekutimi i dytë s'shton asgjë: 11 java, 4 normale, 8 mit/fakt, 9 shenja",
  (await count(db, "select 1 from public.learn_content where kind = 'week'")) === 11
  && (await count(db, "select 1 from public.learn_content where kind = 'normal_or_not'")) === 4
  && (await count(db, "select 1 from public.learn_content where kind = 'myth_fact'")) === 8
  && (await count(db, "select 1 from public.learn_risk_signs")) === 9);
check("asnjë PLACEHOLDER dhe asnjë muaj i shpikur",
  (await count(db, "select 1 from public.learn_content where title ilike '%placeholder%' or body ilike '%placeholder%' or kind = 'month'")) === 0);
check("gjithçka nis e papublikuar",
  (await count(db, "select 1 from public.learn_content where is_published")) === 0
  && (await count(db, "select 1 from public.learn_risk_signs where is_published")) === 0);
check("'Bebja lëviz më pak' vlen vetëm për shtatzëninë",
  (await db.query("select phase from public.learn_risk_signs where text like 'Bebja lëviz%'")).rows[0]?.phase === "pregnancy");
check("gjuha e përmbajtjes është shqip", (await count(db, "select 1 from public.learn_content where lang <> 'sq'")) === 0);

for (const role of ["anon", "authenticated"]) {
  await as(db, role);
  check(`${role}: s'sheh asgjë të papublikuar`,
    (await count(db, "select 1 from public.learn_content")) === 0 && (await count(db, "select 1 from public.learn_risk_signs")) === 0);
}

await as(db, null);
await db.exec("update public.learn_content set is_published = true, verified_by = 'Dr. Test' where kind = 'myth_fact'");
await db.exec("update public.learn_risk_signs set is_published = true where level = 'emergency'");
for (const role of ["anon", "authenticated"]) {
  await as(db, role);
  check(`${role}: sheh vetëm të publikuarat (8 mit/fakt, 4 urgjenca)`,
    (await count(db, "select 1 from public.learn_content")) === 8
    && (await count(db, "select 1 from public.learn_content where kind <> 'myth_fact'")) === 0
    && (await count(db, "select 1 from public.learn_risk_signs")) === 4);
  check(`${role}: s'shton, s'ndryshon, s'fshin`,
    (await fails(db, "insert into public.learn_content (kind, title) values ('normal_or_not', 'X')"))
    && (await fails(db, "update public.learn_content set title = 'X'"))
    && (await fails(db, "delete from public.learn_risk_signs")));
}

await as(db, null);
check("java pa numër refuzohet", await fails(db, "insert into public.learn_content (kind, title) values ('week', 'X')"));
check("muaji pa numër refuzohet", await fails(db, "insert into public.learn_content (kind, phase, title) values ('month', 'postpartum', 'X')"));
check("mit/fakt pa vendim refuzohet", await fails(db, "insert into public.learn_content (kind, title) values ('myth_fact', 'X')"));
check("gjuhë e panjohur refuzohet", await fails(db, "insert into public.learn_content (kind, title, lang) values ('normal_or_not', 'X', 'de')"));

// --- 2) Skedari origjinal është ekzekutuar më parë (tabelat pa `lang`, me rreshtat e tij) ---
const old = await freshDb();
await old.exec(`
create table public.learn_content (
  id uuid primary key default gen_random_uuid(), kind text not null, phase text not null default 'pregnancy',
  week int, month int, title text not null, summary text, body text, verdict text, answer text, why text,
  ask_doctor text, source text, verified_by text, sort_order int not null default 0,
  is_published boolean not null default false, created_at timestamptz not null default now()
);
create table public.learn_risk_signs (
  id uuid primary key default gen_random_uuid(), level text not null, phase text not null default 'both',
  text text not null, source text, verified_by text, sort_order int not null default 0, is_published boolean not null default false
);
insert into public.learn_content (kind, week, title, summary, body, sort_order)
  values ('week', 24, 'Bebja fillon me dëgju', 'S', 'B', 10);
insert into public.learn_risk_signs (level, text, source, sort_order) values ('doctor_today', 'Bebja lëviz më pak se zakonisht', 'NHS, Tommy''s', 5);
`);
try { await old.exec(MIGRATION); console.log("OK  migrimi mbi tabelat e skedarit origjinal"); }
catch (e) { console.log("GABIM te migrimi mbi tabelat e vjetra:", e.message); process.exit(1); }
check("rreshtat ekzistues s'dyfishohen",
  (await count(old, "select 1 from public.learn_content where title = 'Bebja fillon me dëgju'")) === 1
  && (await count(old, "select 1 from public.learn_risk_signs where text like 'Bebja lëviz%'")) === 1);
check("kolona lang shtohet te tabela e vjetër (edhe rreshti i vjetër merr 'sq')",
  (await count(old, "select 1 from public.learn_content where lang = 'sq'")) === 23
  && (await old.query("select lang from public.learn_content where title = 'Bebja fillon me dëgju'")).rows[0]?.lang === "sq");
check("faza e 'Bebja lëviz' rregullohet", (await old.query("select phase from public.learn_risk_signs where text like 'Bebja lëviz%'")).rows[0]?.phase === "pregnancy");
await as(old, "anon");
check("tabela e vjetër merr lejen e leximit (pa 'permission denied')", !(await fails(old, "select 1 from public.learn_content")));

console.log(`\n${pass} OK, ${fail} gabime`);
process.exit(fail ? 1 : 0);
