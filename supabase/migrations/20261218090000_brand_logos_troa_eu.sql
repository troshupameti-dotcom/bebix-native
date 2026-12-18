-- Logot e markave: nga adresa e vjetër (bebix.store) te troa-eu.com. Skedarët janë të njëjtët.
-- Mund të ekzekutohet dy herë pa dëm. Kthimi: supabase/rollbacks/20261218090000_brand_logos_troa_eu_rollback.sql
update public.brands
set logo_url = regexp_replace(logo_url, '^https?://(www\.)?bebix\.store/', 'https://troa-eu.com/')
where logo_url ~ '^https?://(www\.)?bebix\.store/';

-- Duhet të dalë 0.
select count(*) as logo_me_adresen_e_vjeter from public.brands where logo_url ~ 'bebix\.store';
