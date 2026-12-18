-- Kthen logot e markave te adresa e mëparshme (www.bebix.store).
update public.brands
set logo_url = regexp_replace(logo_url, '^https://troa-eu\.com/brands/', 'https://www.bebix.store/brands/')
where logo_url ~ '^https://troa-eu\.com/brands/';
