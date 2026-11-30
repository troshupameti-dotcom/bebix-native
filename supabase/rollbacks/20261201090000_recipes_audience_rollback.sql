-- Kthimi mbrapa i 20261201090000_recipes_audience.sql. Ekzekutohet VETËM nëse duhet hequr veçoria.
--
-- Recetat e të rriturve s'fshihen: kalojnë te 'archived' (s'duken më), që të mos dalin si receta për bebe pasi
-- të hiqet kolona `audience`. Pastaj hiqen kolonat dhe kthehet lista e vjetër e lëndëve ushqyese.

update public.recipes set status = 'archived' where audience <> 'baby' and status <> 'archived';

-- Lëndët e reja hiqen nga recetat (vetëm te të rriturit, që tani janë në arkiv), që kufizimi i vjetër të pranohet.
update public.recipes
set nutrients = array(select n from unnest(nutrients) as n where n not in ('folate', 'zinc', 'iodine'))
where nutrients && array['folate', 'zinc', 'iodine']::text[];

alter table public.recipes drop constraint if exists recipes_nutrients_check;
alter table public.recipes add constraint recipes_nutrients_check
  check (nutrients <@ array['iron', 'protein', 'calcium', 'vitamin_c', 'fiber', 'omega3']::text[]);

drop index if exists public.recipes_audience_published_idx;
alter table public.recipes drop constraint if exists recipes_for_whom_check;
alter table public.recipes drop constraint if exists recipes_audience_check;
alter table public.recipes drop column if exists for_whom;
alter table public.recipes drop column if exists audience;
