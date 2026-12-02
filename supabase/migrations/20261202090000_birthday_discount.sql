-- Ditëlindja e bebes: 20% zbritje dhe një dhuratë e fshehtë nga TROA (vendimi i Metit, 1 dhjetor 2026).
--
-- - Vlen gjatë JAVËS së ditëlindjes (7 ditë nga dita, ora e Kosovës), një herë për çdo ditëlindje, për porosi me
--   produkte MBI 20 € (para dërgesës), vetëm për prindër me llogari që kanë qasje te fëmija (pronari ose familja).
--   S'vlen ditën e lindjes (mosha 0); 29 shkurti festohet më 28 shkurt në vitet jo të brishta.
-- - Zbritja llogaritet NË SERVER (`place_order_core`), si dërgesa: app-i dhe webi s'mund ta ndryshojnë.
--   Porosia ruan `discount_amount` dhe `discount_reason = 'birthday'`; totali është tashmë pas zbritjes, ndaj
--   pagesa me kartë (create-card-checkout lexon `total_price`) s'do asnjë ndryshim.
-- - Dhurata: një rresht te `order_gifts`, që e sheh vetëm admini (klienti s'e di), për ta futur në pako.
-- - `my_birthday_discount()`: që arka në app/web ta tregojë zbritjen para konfirmimit.
-- - `birthday_emails`: shënimi i urimeve me email (një herë në vit për fëmijë), për funksionin check-birthdays.
--
-- I sigurt për t'u ekzekutuar dy herë. Nuk fshin asgjë dhe s'ndryshon porositë ekzistuese.
-- Kërkon: 20261005120000_card_free_shipping.sql (versioni i fundit i place_order_core), tabelat children dhe
-- funksionet can_access_baby_data / is_admin.

-- 1) Porosia: sa u zbrit dhe pse (klienti e sheh zbritjen te porosia e vet).
alter table public.orders add column if not exists discount_amount numeric not null default 0;
alter table public.orders add column if not exists discount_reason text;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'orders_discount_amount_check' and conrelid = 'public.orders'::regclass) then
    alter table public.orders add constraint orders_discount_amount_check check (discount_amount >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'orders_discount_reason_check' and conrelid = 'public.orders'::regclass) then
    alter table public.orders add constraint orders_discount_reason_check check (discount_reason is null or discount_reason in ('birthday'));
  end if;
end $$;

-- 2) Dhurata e fshehtë: vetëm admini e lexon dhe e shënon si të paketuar.
create table if not exists public.order_gifts (
  order_id   uuid primary key references public.orders(id) on delete cascade,
  reason     text not null default 'birthday' check (reason in ('birthday')),
  child_id   uuid,
  packed     boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.order_gifts enable row level security;
drop policy if exists "order_gifts_admin_read" on public.order_gifts;
create policy "order_gifts_admin_read" on public.order_gifts for select to authenticated using ((select public.is_admin()));
drop policy if exists "order_gifts_admin_update" on public.order_gifts;
create policy "order_gifts_admin_update" on public.order_gifts for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.order_gifts from anon, authenticated;
grant select, update (packed) on public.order_gifts to authenticated;
grant all on public.order_gifts to service_role;

-- 3) Urimet me email: një herë në vit për çdo fëmijë (vetëm serveri).
create table if not exists public.birthday_emails (
  child_id uuid not null,
  year     integer not null,
  sent_at  timestamptz not null default now(),
  primary key (child_id, year)
);
alter table public.birthday_emails enable row level security;
revoke all on public.birthday_emails from anon, authenticated;
grant all on public.birthday_emails to service_role;

-- 4) Fëmija që ka ditëlindjen këtë javë (për përdoruesin), ose asnjë.
create or replace function public.birthday_discount_child(p_user uuid, p_today date)
returns table (child_id uuid, child_name text, starts_on date, ends_on date)
language sql
stable
security definer
set search_path = public
as $$
  with kids as (
    select c.id, c.name, c.birth_date, y.y
    from public.children c
    cross join (values (extract(year from p_today)::int), (extract(year from p_today)::int - 1)) as y(y)
    where p_user is not null
      and c.birth_date is not null
      and (c.owner_id = p_user or public.can_access_baby_data(c.owner_id))
      and y.y > extract(year from c.birth_date)::int
  ),
  days as (
    select id, name,
      make_date(
        y,
        extract(month from birth_date)::int,
        least(
          extract(day from birth_date)::int,
          extract(day from (make_date(y, extract(month from birth_date)::int, 1) + interval '1 month - 1 day'))::int
        )
      ) as bday
    from kids
  )
  select id, name, bday, bday + 6
  from days
  where p_today between bday and bday + 6
  order by bday desc
  limit 1
$$;
revoke all on function public.birthday_discount_child(uuid, date) from public, anon, authenticated;

-- 5) A e ka përdorur tashmë zbritjen në këtë dritare (porositë e anuluara s'llogariten).
create or replace function public.birthday_discount_used(p_user uuid, p_from date, p_to date)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.orders o
    where o.user_id = p_user and o.discount_reason = 'birthday' and o.status <> 'cancelled'
      and (o.created_at at time zone 'Europe/Belgrade')::date between p_from and p_to
  )
$$;
revoke all on function public.birthday_discount_used(uuid, date, date) from public, anon, authenticated;

-- 6) Për arkën: a ka zbritje tani (pa e treguar dhuratën).
create or replace function public.my_birthday_discount()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Europe/Belgrade')::date;
  v record;
begin
  if auth.uid() is null then
    return jsonb_build_object('eligible', false);
  end if;
  select * into v from public.birthday_discount_child(auth.uid(), v_today);
  if v.child_id is null or public.birthday_discount_used(auth.uid(), v.starts_on, v.ends_on) then
    return jsonb_build_object('eligible', false);
  end if;
  return jsonb_build_object('eligible', true, 'percent', 20, 'min_subtotal', 20, 'child_name', v.child_name, 'ends_on', v.ends_on);
end;
$$;
revoke all on function public.my_birthday_discount() from public, anon;
grant execute on function public.my_birthday_discount() to authenticated;

-- 7) Porosia: e njëjta si te 20261005120000_card_free_shipping.sql, plus zbritja e ditëlindjes.
create or replace function public.place_order_core(
  p_user uuid, p_full_name text, p_phone text, p_address text, p_city text, p_items jsonb, p_client_ref uuid,
  p_country text default 'XK', p_payment_method text default 'cod', p_lang text default 'sq'
)
returns uuid
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_name          text := regexp_replace(btrim(coalesce(p_full_name, '')), '\s+', ' ', 'g');
  v_phone         text := btrim(coalesce(p_phone, ''));
  v_phone_digits  text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  v_address       text := btrim(coalesce(p_address, ''));
  v_city          text := btrim(coalesce(p_city, ''));
  v_country       text := upper(coalesce(nullif(btrim(p_country), ''), 'XK'));
  v_method        text := lower(coalesce(nullif(btrim(p_payment_method), ''), 'cod'));
  v_lang          text := case when lower(btrim(coalesce(p_lang, ''))) = 'en' then 'en' else 'sq' end;
  v_order_id      uuid;
  v_total         numeric := 0;
  v_shipping      numeric := 0;
  v_discount      numeric := 0;
  v_bday          record;
  v_all_free      boolean := true;
  v_item          jsonb;
  v_line          record;
  v_items         jsonb := '[]'::jsonb;
  v_product       public.products%rowtype;
  v_pp            public.partner_products%rowtype;
  v_price         numeric;
  v_commission    numeric;
  v_commission_amount numeric;
  v_partner_earning   numeric;
  v_new_stock     integer;
  v_new_status    text;
  v_partner_name  text;
begin
  if p_client_ref is not null then
    select id into v_order_id from public.orders
      where client_ref = p_client_ref and user_id is not distinct from p_user;
    if v_order_id is not null then
      return v_order_id;
    end if;
  end if;
  if public.shipping_fee_for(v_country) is null then
    raise exception 'Shteti i dërgesës nuk mbështetet.';
  end if;
  if v_method not in ('cod', 'bank_transfer', 'card') then
    raise exception 'Kjo mënyrë pagese nuk është e hapur ende.';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 100 then
    raise exception 'Shkruaj emrin dhe mbiemrin (2 deri në 100 shenja).';
  end if;
  if v_phone !~ '^[+0-9 ()./-]{6,30}$' or char_length(v_phone_digits) < 6 then
    raise exception 'Numri i telefonit nuk është i vlefshëm.';
  end if;
  if char_length(v_address) < 3 or char_length(v_address) > 300 then
    raise exception 'Shkruaj adresën e plotë (3 deri në 300 shenja).';
  end if;
  if char_length(v_city) < 2 or char_length(v_city) > 100 then
    raise exception 'Shkruaj qytetin.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Shporta është bosh.';
  end if;
  if jsonb_array_length(p_items) > 50 then
    raise exception 'Shumë artikuj në një porosi.';
  end if;
  if p_user is not null then
    if (select count(*) from public.orders
        where user_id = p_user and status = 'pending' and created_at > now() - interval '24 hours') >= 10 then
      raise exception 'Ke shumë porosi në pritje. Prit konfirmimin e tyre ose na shkruaj.';
    end if;
  else
    if (select count(*) from public.orders
        where user_id is null and status = 'pending' and created_at > now() - interval '24 hours'
          and regexp_replace(coalesce(phone, ''), '\D', '', 'g') = v_phone_digits) >= 3 then
      raise exception 'Ke tashmë porosi në pritje me këtë numër. Do të të telefonojmë së shpejti.';
    end if;
    if (select count(*) from public.orders
        where user_id is null and created_at > now() - interval '1 hour') >= 30 then
      raise exception 'Shumë porosi për momentin. Provo përsëri pas pak minutash.';
    end if;
  end if;
  for v_item in select * from jsonb_array_elements(p_items) loop
    if coalesce(v_item->>'qty', '') !~ '^[0-9]{1,3}$' then
      raise exception 'Sasi e pavlefshme.';
    end if;
    if coalesce(v_item->>'id', '') !~ '^[0-9a-fA-F-]{36}$' then
      raise exception 'Një produkt në shportë nuk njihet. Hiqe dhe provo përsëri.';
    end if;
  end loop;
  for v_line in
    select (e->>'id')::uuid as product_id, sum((e->>'qty')::int)::int as qty,
           max(left(nullif(btrim(e->>'icon'), ''), 16)) as icon
    from jsonb_array_elements(p_items) e group by 1
  loop
    if v_line.qty < 1 or v_line.qty > 99 then
      raise exception 'Sasi e pavlefshme.';
    end if;
    select * into v_product from public.products where id = v_line.product_id and is_active for update;
    if v_product.id is null then
      raise exception 'Një produkt në shportë nuk shitet më. Hiqe dhe provo përsëri.';
    end if;
    select * into v_pp from public.partner_products
      where product_id = v_product.id and status <> 'inactive' order by stock desc limit 1 for update;
    if v_pp.id is not null then
      if v_pp.stock < v_line.qty then
        raise exception 'Stok i pamjaftueshëm për "%": kërkuar %, në dispozicion vetëm %.', v_product.name, v_line.qty, v_pp.stock;
      end if;
    else
      if v_product.stock < v_line.qty then
        raise exception 'Stok i pamjaftueshëm për "%": kërkuar %, në dispozicion vetëm %.', v_product.name, v_line.qty, v_product.stock;
      end if;
    end if;
    v_total := v_total + v_product.price * v_line.qty;
    v_all_free := v_all_free and coalesce(v_product.free_delivery, false);
    v_items := v_items || jsonb_build_array(
      jsonb_build_object('id', v_product.id, 'name', v_product.name, 'price', v_product.price, 'qty', v_line.qty,
        'imageUrl', v_product.image_url,
        'stock_source', case when v_pp.id is not null then 'partner' else 'product' end
      ) || case when v_line.icon is not null then jsonb_build_object('icon', v_line.icon) else '{}'::jsonb end);
  end loop;

  -- Dërgesa: tarifa e vendit; 0 kur të gjitha produktet kanë dërgesë falas, ose kur klienti paguan me kartë.
  v_shipping := case when v_all_free or v_method = 'card' then 0 else public.shipping_fee_for(v_country) end;

  -- Ditëlindja e bebes: 20% e produkteve (jo e dërgesës), kur produktet kalojnë 20 €, një herë në javën e ditëlindjes.
  if p_user is not null and v_total > 20 then
    select * into v_bday from public.birthday_discount_child(p_user, (now() at time zone 'Europe/Belgrade')::date);
    if v_bday.child_id is not null and not public.birthday_discount_used(p_user, v_bday.starts_on, v_bday.ends_on) then
      v_discount := round(v_total * 0.20, 2);
    end if;
  end if;

  insert into public.orders (user_id, full_name, phone, address, city, items, total_price, status, client_ref, country, shipping_fee,
                             payment_method, payment_status, lang, discount_amount, discount_reason)
  values (p_user, v_name, v_phone, v_address, v_city, v_items, v_total - v_discount + v_shipping, 'pending', p_client_ref, v_country, v_shipping,
          v_method, case when v_method in ('bank_transfer', 'card') then 'pending' else 'unpaid' end, v_lang,
          v_discount, case when v_discount > 0 then 'birthday' end)
  returning id into v_order_id;

  -- Dhurata e fshehtë: e sheh vetëm admini, që ta fusë në pako.
  if v_discount > 0 then
    insert into public.order_gifts (order_id, reason, child_id) values (v_order_id, 'birthday', v_bday.child_id)
    on conflict (order_id) do nothing;
  end if;

  for v_item in select * from jsonb_array_elements(v_items) loop
    v_price := (v_item->>'price')::numeric;
    if v_item->>'stock_source' = 'product' then
      update public.products set stock = stock - (v_item->>'qty')::int where id = (v_item->>'id')::uuid;
      continue;
    end if;
    select * into v_pp from public.partner_products
      where product_id = (v_item->>'id')::uuid and status <> 'inactive' order by stock desc limit 1 for update;
    if v_pp.id is null then
      continue;
    end if;
    v_commission := public.get_applicable_commission(v_pp.partner_id, v_pp.product_id);
    v_commission_amount := round((v_price * (v_item->>'qty')::int) * v_commission / 100, 2);
    v_partner_earning := round((v_price * (v_item->>'qty')::int) - v_commission_amount, 2);
    insert into public.order_items (order_id, product_id, partner_id, partner_product_id, qty, unit_price, commission_rate_applied, commission_amount, partner_earning)
    values (v_order_id, v_pp.product_id, v_pp.partner_id, v_pp.id, (v_item->>'qty')::int, v_price, v_commission, v_commission_amount, v_partner_earning);
    insert into public.inventory_logs (partner_product_id, old_stock, new_stock, change, reason, user_id)
    values (v_pp.id, v_pp.stock, v_pp.stock - (v_item->>'qty')::int, -(v_item->>'qty')::int, 'sale', p_user);
    v_new_stock := v_pp.stock - (v_item->>'qty')::int;
    v_new_status := case
      when v_new_stock = 0 then 'out_of_stock'
      when v_new_stock <= (select low_stock_threshold from public.partners where id = v_pp.partner_id) then 'low_stock'
      else 'in_stock' end;
    update public.partner_products set stock = v_new_stock, status = v_new_status, updated_at = now() where id = v_pp.id;
    insert into public.partner_notifications (partner_id, type, title, body, payload)
    values (v_pp.partner_id, 'new_order', 'Porosi e re', 'Ke marrë një porosi të re.',
      jsonb_build_object('order_id', v_order_id, 'product_id', v_pp.product_id, 'qty', (v_item->>'qty')::int));
    if v_new_status in ('low_stock', 'out_of_stock') and v_pp.status is distinct from v_new_status then
      select company_name into v_partner_name from public.partners where id = v_pp.partner_id;
      insert into public.admin_notifications (type, title, body, payload)
      values (
        case when v_new_status = 'out_of_stock' then 'out_of_stock' else 'low_stock' end,
        case when v_new_status = 'out_of_stock' then 'Produkt pa stok' else 'Stok i ulët' end,
        v_partner_name || ' — ' || (v_item->>'name') || ' (stok: ' || v_new_stock || ')',
        jsonb_build_object('partner_id', v_pp.partner_id, 'partner_product_id', v_pp.id, 'stock', v_new_stock));
    end if;
  end loop;
  return v_order_id;
end;
$function$;
