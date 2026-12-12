-- Kthimi mbrapa i 20261212100000_cron_keys_in_vault.sql: çelësi kthehet i shkruar në komandë (si para 12 dhjetorit).
-- Çelësi merret nga Vault-i; s'shkruhet në këtë skedar.

do $$
declare
  j record;
  v_vault text;
begin
  select decrypted_secret into v_vault from vault.decrypted_secrets where name = 'cron_service_role_key';
  if v_vault is null then
    raise exception 'Vault s''ka cron_service_role_key.';
  end if;
  for j in
    select jobid, command from cron.job
    where jobname in ('daily-birthday-check', 'drain-notifications', 'reminders-every-30m')
      and command like '%vault.decrypted_secrets%'
  loop
    perform cron.alter_job(
      job_id := j.jobid,
      command := replace(
        j.command,
        '''Bearer '' || (select decrypted_secret from vault.decrypted_secrets where name = ''cron_service_role_key'')',
        '''Bearer ' || v_vault || ''''
      )
    );
  end loop;
end
$$;
