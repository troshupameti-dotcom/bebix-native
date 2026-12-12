/**
 * Prova e përmbajtjes së Mësos nga NHS/CDC (PGlite): dy ekzekutime pa dyfishim, gjithçka me burim,
 * anon sheh vetëm të publikuarat, kthimi mbrapa heq vetëm rreshtat e këtij migrimi.
 * Nisja:  node supabase/tests/learnNhs.test.mjs
 */
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const BASE = read("../migrations/20261126120000_learn_content.sql");
const NHS = read("../migrations/20261212090000_learn_content_nhs.sql");
const ROLLBACK = read("../rollbacks/20261212090000_learn_content_nhs_rollback.sql");

const db = new PGlite();
await db.exec(`
create schema auth;
create role anon; create role authenticated; create role service_role bypassrls;
grant usage on schema public to anon, authenticated;
`);
let pass = 0, fail = 0;
const check = (name, ok) => { (ok ? pass++ : fail++); console.log((ok ? "OK  " : "GABIM ") + name); };
const n = async (q) => (await db.query(`select count(*)::int n from (${q}) x`)).rows[0].n;

await db.exec(BASE);
const before = await n("select 1 from public.learn_content");
const risksBefore = await n("select 1 from public.learn_risk_signs");
await db.exec(NHS);
await db.exec(NHS);

check("37 java (4–40), një për çdo javë", (await n("select 1 from public.learn_content where kind='week' and source='NHS'")) === 37
  && (await n("select distinct week from public.learn_content where kind='week' and source='NHS'")) === 37);
check("5 muaj nga CDC", (await n("select 1 from public.learn_content where kind='month' and source='CDC'")) === 5);
check("çdo rresht i publikuar ka burim",
  (await n("select 1 from public.learn_content where is_published and coalesce(source,'')=''")) === 0
  && (await n("select 1 from public.learn_risk_signs where is_published and coalesce(source,'')=''")) === 0);
check("javët e vjetra pa burim mbeten të papublikuara",
  (await n("select 1 from public.learn_content where kind='week' and source is null and is_published")) === 0);
check("shenjat e rrezikut: të dy nivelet të publikuara",
  (await n("select 1 from public.learn_risk_signs where is_published and level='emergency'")) >= 6
  && (await n("select 1 from public.learn_risk_signs where is_published and level='doctor_today'")) >= 8);
check("asnjë 999 apo NHS 111 në tekst",
  (await n("select 1 from public.learn_content where body ~ '999|111' or summary ~ '999|111'")) === 0);

await db.exec("set role anon");
const visible = await n("select 1 from public.learn_content");
check("anon sheh vetëm të publikuarat", visible === (await n("select 1 from public.learn_content where is_published")) && visible >= 42);
await db.exec("reset role");

await db.exec(ROLLBACK);
check("kthimi mbrapa: kthehet gjendja e mëparshme",
  (await n("select 1 from public.learn_content")) === before
  && (await n("select 1 from public.learn_content where is_published")) === 0
  && (await n("select 1 from public.learn_risk_signs")) <= risksBefore);

console.log(`\n${pass} OK, ${fail} gabime`);
process.exit(fail ? 1 : 0);
