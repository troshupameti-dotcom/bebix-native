-- Auditimi i 12 dhjetorit 2026: çelësi "service_role" del ende i shkruar në 3 punë cron
-- (daily-birthday-check, drain-notifications, reminders-every-30m). Si te #36 (drain-order-emails),
-- komanda e lexon tani çelësin nga Supabase Vault (`cron_service_role_key`) në çdo thirrje.
--
-- Çfarë NUK ndryshon:
-- - Oraret, URL-të dhe nëse puna është aktive. Asgjë nuk ndizet: njoftimet push mbeten siç ishin.
-- - Çelësi zëvendësohet vetëm kur është i njëjti me atë që ka Vault-i (pra s'ndryshon sjellja).
--   Nëse ndryshon, puna lihet e paprekur dhe del një NOTICE.
--
-- E sigurt për t'u ekzekutuar dy herë: herën e dytë komandat s'kanë më çelës të shkruar dhe anashkalohen.
-- Kthimi mbrapa: supabase/rollbacks/20261212100000_cron_keys_in_vault_rollback.sql

do $$
declare
  j record;
  v_vault text;
  v_key text;
begin
  select decrypted_secret into v_vault from vault.decrypted_secrets where name = 'cron_service_role_key';
  if v_vault is null then
    raise exception 'Vault s''ka cron_service_role_key: ekzekuto më parë 20261101100000_order_emails_key_in_vault.sql.';
  end if;

  for j in
    select jobid, jobname, command from cron.job
    where jobname in ('daily-birthday-check', 'drain-notifications', 'reminders-every-30m')
      and command ~ '''Bearer [A-Za-z0-9._-]+'''
  loop
    v_key := (regexp_match(j.command, '''Bearer ([A-Za-z0-9._-]+)'''))[1];
    if v_key is distinct from v_vault then
      raise notice 'Puna % ka çelës tjetër nga Vault-i: s''u prek.', j.jobname;
      continue;
    end if;
    perform cron.alter_job(
      job_id := j.jobid,
      command := regexp_replace(
        j.command,
        '''Bearer [A-Za-z0-9._-]+''',
        '''Bearer '' || (select decrypted_secret from vault.decrypted_secrets where name = ''cron_service_role_key'')'
      )
    );
    raise notice 'Puna % lexon tani çelësin nga Vault-i.', j.jobname;
  end loop;
end
$$;

-- Kontrolli (s'tregon çelësin): të tria duhet key_in_command = false, uses_vault = true.
-- select jobname, command ~ 'Bearer ey' as key_in_command, command like '%vault.decrypted_secrets%' as uses_vault
-- from cron.job order by jobname;
