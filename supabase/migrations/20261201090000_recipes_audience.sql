-- Recetat për të rriturit: për shtatzënën dhe për çiftin që provon për fëmijë (para shtatzënisë).
--
-- - `audience`: 'baby' (të gjitha recetat që ekzistojnë, si më parë), 'pregnancy' ose 'preconception'.
-- - `for_whom`: vetëm para shtatzënisë: 'woman', 'man' ose të dyja (bosh = për të dy).
-- - Lëndët ushqyese: shtohen 'folate', 'zinc' dhe 'iodine' te lista e lejuar.
--
-- I sigurt për t'u ekzekutuar dy herë. Nuk fshin asnjë rresht dhe s'ndryshon asnjë recetë ekzistuese
-- (të gjitha marrin 'baby'). Lejet e tabelës mbeten si ishin (grant-et vlejnë edhe për kolonat e reja).
-- Kthimi mbrapa: supabase/rollbacks/20261201090000_recipes_audience_rollback.sql
-- App-i e lexon recetën edhe pa këtë migrim (kthehet te kolonat e vjetra), por recetat e të rriturve dalin vetëm me të.

alter table public.recipes add column if not exists audience text not null default 'baby';
alter table public.recipes add column if not exists for_whom text[] not null default '{}';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'recipes_audience_check' and conrelid = 'public.recipes'::regclass) then
    alter table public.recipes add constraint recipes_audience_check check (audience in ('baby', 'pregnancy', 'preconception'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'recipes_for_whom_check' and conrelid = 'public.recipes'::regclass) then
    alter table public.recipes add constraint recipes_for_whom_check
      check (for_whom <@ array['woman', 'man']::text[] and (audience = 'preconception' or cardinality(for_whom) = 0));
  end if;
end $$;

-- Lista e lëndëve ushqyese (kufizimi i kolonës ka emrin që i dha Postgres-i: recipes_nutrients_check).
alter table public.recipes drop constraint if exists recipes_nutrients_check;
alter table public.recipes add constraint recipes_nutrients_check
  check (nutrients <@ array['iron', 'protein', 'calcium', 'vitamin_c', 'fiber', 'omega3', 'folate', 'zinc', 'iodine']::text[]);

create index if not exists recipes_audience_published_idx on public.recipes (audience, sort_order, slug) where status = 'published';
