/**
 * Prova e 20261212100000_cron_keys_in_vault.sql (PGlite me cron/vault të rremë): çelësi del nga komanda,
 * komanda e re lexon Vault-in dhe jep të njëjtin header, ekzekutimi i dytë s'ndryshon asgjë,
 * çelës tjetër nga Vault-i s'preket, kthimi mbrapa rikthen komandën origjinale.
 * Nisja:  node supabase/tests/cronVault.test.mjs
 */
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const UP = read("../migrations/20261212100000_cron_keys_in_vault.sql");
const DOWN = read("../rollbacks/20261212100000_cron_keys_in_vault_rollback.sql");
const KEY = "eyTEST.abc-123_xyz";
const cmd = (fn, key) => `select net.http_post(url := 'https://x.supabase.co/functions/v1/${fn}', headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ${key}'));`;

const db = new PGlite();
await db.exec(`
create schema cron; create schema vault; create schema net;
create table cron.job (jobid bigserial primary key, jobname text, command text);
create function cron.alter_job(job_id bigint, command text) returns void language sql as $$ update cron.job set command = alter_job.command where jobid = job_id $$;
create table vault.decrypted_secrets (name text, decrypted_secret text);
insert into vault.decrypted_secrets values ('cron_service_role_key', '${KEY}');
create table net.calls (headers jsonb);
create function net.http_post(url text, headers jsonb) returns void language sql as $$ insert into net.calls values (headers) $$;
`);
const original = { "daily-birthday-check": cmd("check-birthdays", KEY), "drain-notifications": cmd("send-notifications", KEY), "reminders-every-30m": cmd("send-reminders", "eyOTHERKEY") };
for (const [name, c] of Object.entries(original)) await db.query("insert into cron.job (jobname, command) values ($1, $2)", [name, c]);

let pass = 0, fail = 0;
const check = (name, ok) => { (ok ? pass++ : fail++); console.log((ok ? "OK  " : "GABIM ") + name); };
const job = async (n) => (await db.query("select command from cron.job where jobname = $1", [n])).rows[0].command;

await db.exec(UP);
const afterOnce = await job("daily-birthday-check");
await db.exec(UP);
check("çelësi s'është më në komandë", !(await job("daily-birthday-check")).includes(KEY) && !(await job("drain-notifications")).includes(KEY));
check("komanda lexon Vault-in", afterOnce.includes("vault.decrypted_secrets"));
check("ekzekutimi i dytë s'ndryshon asgjë", afterOnce === (await job("daily-birthday-check")));
check("çelës tjetër nga Vault-i: puna s'preket", (await job("reminders-every-30m")) === original["reminders-every-30m"]);

await db.exec(await job("daily-birthday-check"));
const h = (await db.query("select headers from net.calls")).rows[0].headers;
check("header-i është i njëjtë si më parë", h.Authorization === `Bearer ${KEY}` && h["Content-Type"] === "application/json");

await db.exec(DOWN);
check("kthimi mbrapa rikthen komandat origjinale",
  (await job("daily-birthday-check")) === original["daily-birthday-check"] && (await job("drain-notifications")) === original["drain-notifications"]);

console.log(`\n${pass} OK, ${fail} gabime`);
process.exit(fail ? 1 : 0);
