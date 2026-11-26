-- =====================================================================
-- "Mëso" (Komuniteti): përmbajtja edukative e shtatzënisë dhe e muajve pas lindjes,
-- dhe shenjat e rrezikut. Struktura dhe tekstet janë të Metit (learn_content_v2.sql);
-- tekstet s'janë ndryshuar.
--
-- SIGURIA: gjithçka futet me is_published = false. App-i sheh vetëm të publikuarat
-- (RLS). Publikoje vetëm pasi ta ketë kqyrë një mjek ose mami (shih fundin e skedarit).
--
-- Ndryshe nga skedari origjinal:
--  - GRANT-et e shkruara shprehimisht (pa to app-i merr "permission denied", nga 30 tetori 2026);
--  - i sigurt për dy ekzekutime: çdo rresht futet vetëm kur s'ekziston (sipas llojit dhe titullit),
--    edhe nëse skedari origjinal është ekzekutuar më parë;
--  - pa rreshtin PLACEHOLDER të muajit 3 dhe pa komandën "publiko të gjitha për test":
--    ka vetëm një bazë (prodhimin), ndaj ajo komandë ua tregon klientëve përmbajtjen e paverifikuar;
--  - kolona `lang` (app-i ka edhe anglisht) dhe kontrolle që java/muaji/vendimi të mos mungojnë;
--  - s'fshin asgjë (as learn_articles, nëse ekziston).
--
-- PA EKZEKUTUAR: ekzekutoje te Supabase → SQL Editor.
-- =====================================================================

-- --- 1) Përmbajtja: java, muaji, "Normale apo jo?", "Mit apo fakt" ----------------

create table if not exists public.learn_content (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('week','month','normal_or_not','myth_fact')),
  phase text not null default 'pregnancy' check (phase in ('pregnancy','postpartum','both')),
  week int check (week between 1 and 42),          -- vetëm për kind = 'week'
  month int check (month between 1 and 12),        -- vetëm për kind = 'month' (pas lindjes)
  title text not null,                              -- titulli i artikullit
  summary text,                                     -- fjalia e hero kartës (java)
  body text,                                        -- teksti i gjatë (java)
  verdict text check (verdict in ('mit','fakt')),   -- vetëm për myth_fact
  answer text,                                      -- përgjigja e madhe në dy rreshta
  why text,                                         -- "Pse"
  ask_doctor text,                                  -- "Pyet mjekun nëse"
  source text,                                      -- p.sh. NHS, CDC
  verified_by text,                                 -- emri i mjekut/mamisë që e ka kqyrë
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- Gjuha e tekstit (sot vetëm shqip). Me "add column if not exists" punon edhe kur tabela
-- është krijuar më parë nga skedari origjinal.
alter table public.learn_content add column if not exists lang text not null default 'sq';

do $$ begin
  alter table public.learn_content add constraint learn_content_lang_check check (lang in ('sq','en'));
exception when duplicate_object then null; end $$;

-- Java për javët, muaji për muajt, MIT/FAKT për "Mit apo fakt".
do $$ begin
  alter table public.learn_content add constraint learn_content_kind_fields check (
    (kind <> 'week' or week is not null)
    and (kind <> 'month' or month is not null)
    and (kind <> 'myth_fact' or verdict is not null)
  );
exception when duplicate_object then null; end $$;

-- --- 2) Shenjat e rrezikut (dy nivele) --------------------------------------------

create table if not exists public.learn_risk_signs (
  id uuid primary key default gen_random_uuid(),
  level text not null check (level in ('emergency','doctor_today')),
  phase text not null default 'both' check (phase in ('pregnancy','postpartum','both')),
  text text not null,
  source text,
  verified_by text,
  sort_order int not null default 0,
  is_published boolean not null default false
);

alter table public.learn_risk_signs add column if not exists lang text not null default 'sq';

do $$ begin
  alter table public.learn_risk_signs add constraint learn_risk_signs_lang_check check (lang in ('sq','en'));
exception when duplicate_object then null; end $$;

-- --- 3) Kush lexon: të gjithë, vetëm të publikuarat ---------------------------------

alter table public.learn_content enable row level security;
alter table public.learn_risk_signs enable row level security;

drop policy if exists "learn_content_read" on public.learn_content;
create policy "learn_content_read" on public.learn_content
  for select to anon, authenticated using (is_published = true);

drop policy if exists "learn_risk_signs_read" on public.learn_risk_signs;
create policy "learn_risk_signs_read" on public.learn_risk_signs
  for select to anon, authenticated using (is_published = true);

-- Lejet e API-së të shkruara shprehimisht: leximi për të gjithë (RLS e lë vetëm te të publikuarat),
-- asnjë shkrim nga app-i. Përmbajtjen e shton Meti nga Supabase (SQL Editor / Table Editor).
revoke insert, update, delete, truncate on public.learn_content, public.learn_risk_signs from anon, authenticated;
grant select on public.learn_content, public.learn_risk_signs to anon, authenticated;
grant all on public.learn_content, public.learn_risk_signs to service_role;

create index if not exists learn_content_kind_idx on public.learn_content (kind, sort_order);
create index if not exists learn_content_week_idx on public.learn_content (week) where kind = 'week';
create index if not exists learn_content_month_idx on public.learn_content (month) where kind = 'month';

-- --- 4) SHENJAT E RREZIKUT ----------------------------------------------------------
-- Ndarja në dy nivele ndjek udhëzimet e ACOG/CDC (Urgent Maternal Warning Signs).
-- Çdo rresht futet vetëm kur s'ekziston (i njëjti nivel dhe tekst).

insert into public.learn_risk_signs (level, phase, text, source, sort_order)
select v.level, v.phase, v.text, v.source, v.sort_order
from (values
  ('emergency','both','Vështirësi në frymëmarrje','CDC, ACOG',1),
  ('emergency','both','Dhimbje në gjoks','CDC, ACOG',2),
  ('emergency','both','Konvulsione','CDC, ACOG',3),
  ('emergency','both','Mendime me i bë keq vetes ose bebës','CDC, ACOG',4),
  ('doctor_today','both','Dhimbje koke e fortë që s''kalon','CDC, ACOG',1),
  ('doctor_today','both','Ndryshime në pamje, marramendje','CDC, ACOG',2),
  ('doctor_today','both','Ethe 38°C ose më shumë','CDC, ACOG',3),
  ('doctor_today','both','Gjakderdhje e rëndë','CDC, ACOG',4),
  -- Shenjë vetëm për shtatzëni (nuk vlen pas lindjes)
  ('doctor_today','pregnancy','Bebja lëviz më pak se zakonisht','NHS, Tommy''s',5)
) as v(level, phase, text, source, sort_order)
where not exists (
  select 1 from public.learn_risk_signs r where r.level = v.level and r.text = v.text
);

-- Nëse skedari origjinal është ekzekutuar më parë (ai e vendoste fazën me update).
update public.learn_risk_signs set phase = 'pregnancy' where text like 'Bebja lëviz%' and phase <> 'pregnancy';

-- --- 5) JAVA (hero karta + artikulli) -------------------------------------------------
-- Burimet: ende pa u shtu. Duhet me i verifiku para publikimit.

insert into public.learn_content (kind, week, title, summary, body, sort_order)
select v.kind, v.week, v.title, v.summary, v.body, v.sort_order
from (values
('week', 5,  'Truri dhe shpina fillojnë me u formu',
  'Tubi nervor mbyllet shumë herët, shpesh para se me e marrë vesh që je shtatzënë.',
  'Tubi nervor, prej të cilit formohen truri dhe palca kurrizore, mbyllet rreth javës 6 të shtatzënisë. Prandaj mjekët këshillojnë acid folik edhe para ngjizjes dhe në tre muajt e parë.', 1),
('week', 6,  'Zemra e bebës rreh',
  'Zemra e vogël fillon me rrah rreth javës 6.',
  'Rreth javës së gjashtë zemra është ende një tub i vogël, por fillon me rrah. Rrahjet shpejtohen dhe arrijnë rreth 150–170 në minutë. Është shumë më shpejt se yti, dhe krejt normale për bebën.', 2),
('week', 8,  'Placenta: organi i përkohshëm',
  'Ushqen bebën, e mbron dhe prodhon hormone.',
  'Përmes placentës bebja merr oksigjen dhe ushqim dhe largon mbeturinat. Prodhon edhe hormone të rëndësishme për shtatzëninë. Në fund peshon afro gjysmë kilogrami.', 3),
('week', 10, 'Hiçkat para lindjes',
  'Bebja mund të ketë hiçka edhe brenda barkut.',
  'Prej tremujorit të parë shumë beba kanë hiçka. Janë lëvizje të vogla ritmike dhe shenjë se diafragma po stërvitet për frymëmarrje. Zakonisht nuk shqetësojnë.', 4),
('week', 14, 'Gjurmët e gishtave formohen',
  'Çdo bebe ka gjurmë unike, edhe binjakët identikë.',
  'Gjurmët formohen në tremujorin e parë dhe të dytë. Nuk përcaktohen vetëm nga gjenet, por edhe nga pozita e bebës në lëngun amniotik. Prandaj edhe binjakët identikë kanë gjurmë të ndryshme.', 5),
('week', 16, 'Bebja e gëlltit lëngun amniotik',
  'Kështu stërvitet tretja dhe veshkat.',
  'Bebja e gëlltit lëngun çdo ditë dhe e nxjerr si urinë. Kjo e stërvit sistemin e tretjes dhe veshkat. Lëngu ripërtërihet vazhdimisht.', 6),
('week', 19, 'Vernix: kremi mbrojtës',
  'Shtresa e bardhë që e mbulon lëkurën e bebës.',
  'Nga mesi i shtatzënisë lëkura mbulohet me vernix, një shtresë e bardhë dhe e yndyrshme. E mbron lëkurën nga lëngu amniotik dhe ndihmon gjatë lindjes.', 7),
('week', 20, 'Shija e ushqimit tand arrin te bebja',
  'Lëngu amniotik merr aromë nga ajo që ti ha.',
  'Aromat e disa ushqimeve kalojnë në lëngun amniotik, dhe bebja i shijon duke e gëlltitë. Kërkimet tregojnë që mund t''i njohë më vonë shijet me të cilat është ndeh në bark.', 8),
('week', 22, 'Lëvizjet e para',
  'Shumica e grave i ndjejnë ndërmjet javëve 16 dhe 25.',
  'Përshkruhen si flutura ose flluska të vogla. Në shtatzëninë e parë ndihen zakonisht më vonë, rreth javës 18–25. Pasi t''i ndjesh, njihe modelin e bebës tënde. Nëse ndryshon ose pakësohet, thirre mjekun menjëherë.', 9),
('week', 24, 'Bebja fillon me dëgju',
  'Veshët zhvillohen prej javës 18, dhe tash reagon ndaj zërave.',
  'Veshët e bebës fillojnë me u zhvillu rreth javës 18, dhe në javët 24–26 shumë beba reagojnë ndaj zërave të fortë. Zëri yt dëgjohet më së miri, sepse përçohet edhe përmes trupit tënd. Folja, këndimi dhe leximi me zë janë mënyrë e mirë me u lidhë me bebën.', 10),
('week', 26, 'Qelizat e bebës mund të mbesin në trupin tënd',
  'Fenomeni quhet mikrokimerizëm fetal.',
  'Gjatë shtatzënisë disa qeliza të bebës kalojnë përmes placentës dhe mund të mbesin në trupin e nënës për shumë vite. Shkencëtarët ende po e studiojnë çka rol ka kjo.', 11)
) as v(kind, week, title, summary, body, sort_order)
where not exists (
  select 1 from public.learn_content c where c.kind = v.kind and c.title = v.title
);

-- --- 6) MUAJT PAS LINDJES -----------------------------------------------------------
-- Ende pa përmbajtje: shtohet kur ta ketë shkru dhe verifiku pediatri/mamia, p.sh.
--   insert into public.learn_content (kind, phase, month, title, summary, body, source, sort_order)
--   values ('month', 'postpartum', 3, 'Titulli', 'Fjalia e kartës.', 'Teksti.', 'Burimi', 1);
-- Pa muaj të publikuar, app-i tregon rrethin e muajit dhe pjesët e tjera, pa hero kartë.

-- --- 7) NORMALE APO JO? -------------------------------------------------------------

insert into public.learn_content (kind, title, answer, why, ask_doctor, source, sort_order)
select v.kind, v.title, v.answer, v.why, v.ask_doctor, v.source, v.sort_order
from (values
('normal_or_not','Pse më vjen të vjellë?',
  'Zakonisht po. Është shumë e shpeshtë, sidomos në tremujorin e parë.',
  'Rreth 7 nga 10 gra kanë të përziera në tremujorin e parë.',
  'nuk mund ta mbash ushqimin dy ditë me radhë, ose të vjellat vijnë me ethe të larta.',
  'Aeroflow, Parents', 1),
('normal_or_not','Pse urinoj kaq shpesh?',
  'Po. Urinimi i shpeshtë është një prej simptomave më të zakonshme.',
  'Simptomat më të zakonshme janë të përzierat, ndjeshmëria e gjoksit, urinimi i shpeshtë dhe lodhja.',
  'ke dhimbje gjatë urinimit ose ethe, sepse mund të jetë infeksion.',
  'NewYork-Presbyterian, Scripps', 2),
('normal_or_not','Pse jam kaq e lodhur?',
  'Zakonisht po. Lodhja është një prej simptomave më të hershme.',
  'Trupi po punon shumë për me e rritë bebën. Pushimi, uji dhe ushqimi i rregullt ndihmojnë.',
  'lodhja është ekstreme, ke marramendje ose të fikët.',
  'NewYork-Presbyterian, CDC', 3),
('normal_or_not','A është normale me u ndje e frikësuar?',
  'Po. Ankthi dhe ndjenja e mbingarkesës janë të zakonshme.',
  'Rreth 12% e grave përjetojnë depresion në periudhën perinatale, dhe shpesh fillon gjatë shtatzënisë. Organizatat mjekësore rekomandojnë kontroll për të gjitha nënat.',
  'këto ndjenja zgjasin ose të pengojnë çdo ditë. Nëse ke mendime me i bë keq vetes ose bebës, thirr urgjencën menjëherë.',
  'AAP, APA, CDC', 4)
) as v(kind, title, answer, why, ask_doctor, source, sort_order)
where not exists (
  select 1 from public.learn_content c where c.kind = v.kind and c.title = v.title
);

-- --- 8) MIT APO FAKT ----------------------------------------------------------------

insert into public.learn_content (kind, title, verdict, answer, why, ask_doctor, source, sort_order)
select v.kind, v.title, v.verdict, v.answer, v.why, v.ask_doctor, v.source, v.sort_order
from (values
('myth_fact','A duhet me ngrën për dy?','mit',
  'Jo. Trupi kërkon vetëm pak më shumë ushqim, jo dyfish.',
  'Në tremujorin e fundit duhen rreth 200 kalori shtesë në ditë. Cilësia ka më shumë rëndësi se sasia.',
  'po humb peshë ose s''ke fare oreks.',
  'NHS', 1),
('myth_fact','A tregon forma e barkut gjininë?','mit',
  'Jo. Nuk ka asnjë dëshmi që forma e barkut e tregon gjininë.',
  'Gjinia mund të shihet në ultrazërin e detajuar, zakonisht rreth javës 18–22, nëse don me e ditë.',
  null,
  'Intervistë me OB-GYN (Business Insider), UCLA Health', 2),
('myth_fact','A e dëmton bebën ushqimi pikant?','mit',
  'Jo. Nuk ka dëshmi që ushqimi pikant e dëmton bebën.',
  'Mund të të shkaktojë djegie në stomak, që është e zakonshme në shtatzëni.',
  'djegia është e fortë dhe nuk të lë me hanger.',
  'UT Southwestern', 3),
('myth_fact','A është seksi i rrezikshëm në shtatzëni?','mit',
  'Jo, nëse shtatzënia është me rrezik të ulët.',
  'Në një shtatzëni me rrezik të ulët, seksi konsiderohet i sigurt.',
  'ke gjakderdhje, dhimbje ose të rrjedh lëng. Pyete mjekun nëse të ka thënë me e shmang.',
  'Memorial Healthcare System', 4),
('myth_fact','A i parandalon vaji i kakaos vijat e shtrirjes?','mit',
  'Jo. Nuk ka dëshmi që diçka i parandalon.',
  'Shumë gra e përdorin dhe u pëlqen, por nuk ka dëshmi se parandalon vijat.',
  null,
  'Intervistë me OB-GYN (Business Insider)', 5),
('myth_fact','A duhet me e shmang krejt peshkun?','mit',
  'Jo. Peshku është i mirë, por disa lloje duhen shmangur.',
  'Peshku e ndihmon zhvillimin e bebës. Shmang llojet me shumë merkur, si peshku shpatë dhe peshkaqeni, dhe peshkun e papjekur.',
  null,
  'NHS, NIDirect, Baptist Health', 6),
('myth_fact','A është një gotë verë e sigurt?','mit',
  'Jo. Më e sigurta është me e shmang alkoolin krejt.',
  'Nuk ka nivel të njohur si të sigurt. Alkooli në shtatzëni mund të shkaktojë dëme afatgjata te bebja.',
  'e ke pi alkool para se me e ditë që je shtatzënë, ose ke vështirësi me e lënë.',
  'NHS, Leeds Teaching Hospitals', 7),
('myth_fact','A lejohet kafeja?','fakt',
  'Po, por me kufi: deri në 200 mg kafeinë në ditë.',
  'Kafeina gjendet edhe në çaj, çokollatë dhe pije energjike. Kontrollo etiketën.',
  null,
  'NHS, Cambridge University Hospitals', 8)
) as v(kind, title, verdict, answer, why, ask_doctor, source, sort_order)
where not exists (
  select 1 from public.learn_content c where c.kind = v.kind and c.title = v.title
);

-- =====================================================================
-- PUBLIKIMI: ekzekutoje vetëm pasi mjeku/mamia t'i ketë kqyrë.
-- Shto emrin e tyre te verified_by dhe publiko vetëm atë që ka kqyrë, p.sh.:
--
--   update public.learn_content set verified_by = 'Dr. ...', is_published = true where kind = 'myth_fact';
--   update public.learn_content set verified_by = 'Dr. ...', is_published = true where kind = 'normal_or_not';
--   update public.learn_content set verified_by = 'Dr. ...', is_published = true where kind = 'week' and week = 24;
--   update public.learn_risk_signs set verified_by = 'Dr. ...', is_published = true;
--
-- Heqja nga app-i (pa e fshirë):
--   update public.learn_content set is_published = false where kind = 'myth_fact' and title = '...';
--
-- MOS ekzekuto "is_published = true" për të gjitha për test: kjo bazë është prodhimi.
-- =====================================================================
