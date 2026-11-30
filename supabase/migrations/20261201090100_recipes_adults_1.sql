-- 40 receta për të rriturit: 20 për shtatzëninë dhe 20 para shtatzënisë (10 për të dy, 5 për gruan, 5 për burrin).
-- Shkruar nga Claude për TROA-n (30 nëntor 2026). DUHEN KONTROLLUAR nga një nutricioniste ose mjek para publikimit.
-- Shënimet e sigurisë për shtatzëninë ndjekin udhëzimet e përgjithshme (NHS): mish e vezë të gatuara plotësisht,
-- djathë i pasterizuar, peshk i yndyrshëm deri 2 herë në javë, pa mëlçi, alkool apo peshk me shumë merkur.
-- I sigurt për t'u ekzekutuar dy herë: recetat që ekzistojnë (sipas slug) nuk preken, as ndryshimet e adminit.
-- Nuk fshin asgjë. Kërkon migrimin 20261110090000_recipes.sql dhe 20261201090000_recipes_audience.sql.
-- Të gjitha si 'draft': s'duken në app derisa admini t'i publikojë, pas kontrollit nga nutricionistja.

insert into public.recipes (slug, language, title, summary, age_min_months, age_max_months, stage, feeding_style, meal_types, prep_minutes, cook_minutes, yield_note, family_factor, ingredients, steps, serve_by_age, allergens, diet_tags, nutrients, freezer_friendly, storage_note, freezer_note, reheat_note, choking_note, family_tip, season, is_albanian, cover_key, status, featured, sort_order, source, audience, for_whom)
values
(
  $s$supe-thjerreza-spinaq$s$, 'sq', $s$Supë me thjerrëza dhe spinaq$s$,
  $s$Supë e ngrohtë me thjerrëza të kuqe, karrotë dhe spinaq, gati për 30 minuta.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 25,
  $s$3 porcione$s$, 1,
  $s$[{"name":"Thjerrëza të kuqe","amount":150,"unit":"g","food_key":null},{"name":"Spinaq i freskët","amount":100,"unit":"g","food_key":null},{"name":"Qepë","amount":1,"unit":"copë","food_key":null},{"name":"Karrotë","amount":1,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":900,"unit":"ml","food_key":null},{"name":"Lëng limoni","amount":1,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Grij qepën dhe karrotën dhe kaurdisi në vaj për 5 minuta.$s$,
    $s$Shto thjerrëzat e shpëlara dhe ujin; ziej 20 minuta, derisa të zbuten.$s$,
    $s$Shto spinaqin e larë dhe ziej edhe 2 minuta.$s$,
    $s$Bluaje sipas dëshirës dhe shto lëngun e limonit para se ta servirësh.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'folate', 'fiber', 'protein']::text[], true,
  $s$Deri në 3 ditë në frigorifer, në enë të mbyllur.$s$,
  $s$Deri në 3 muaj, në porcione.$s$,
  $s$Ngroh derisa të vlojë, duke e përzier.$s$,
  $s$Laji mirë perimet dhe frutat e freskëta.$s$,
  $s$Limoni në fund e bën më të shijshme dhe vitamina C ndihmon thithjen e hekurit nga thjerrëzat.$s$,
  array[]::text[], false, null, 'draft', false, 3000, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$fasule-tave$s$, 'sq', $s$Fasule në tavë$s$,
  $s$Fasule të ziera me qepë dhe domate, të pjekura në furrë si në shtëpi.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 35,
  $s$4 porcione$s$, 1,
  $s$[{"name":"Fasule të ziera","amount":400,"unit":"g","food_key":null},{"name":"Qepë","amount":2,"unit":"copë","food_key":null},{"name":"Domate të grira","amount":200,"unit":"g","food_key":null},{"name":"Piper i kuq i ëmbël (paprika)","amount":1,"unit":"lugë çaji","food_key":null},{"name":"Nenexhik i thatë","amount":1,"unit":"lugë çaji","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":150,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Kaurdis qepën e grirë në vaj derisa të zbutet.$s$,
    $s$Shto paprikën, domatet dhe ujin; ziej 5 minuta.$s$,
    $s$Përzieji me fasulet në tavë dhe spërkat nenexhikun.$s$,
    $s$Piqe në furrë në 200 °C për 25–30 minuta.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'folate', 'fiber', 'protein']::text[], true,
  $s$Deri në 3 ditë në frigorifer.$s$,
  $s$Deri në 3 muaj.$s$,
  $s$Në furrë ose në tigan, me pak ujë.$s$,
  $s$$s$,
  $s$Shoqëroje me sallatë të freskët ose turshi të lehtë.$s$,
  array[]::text[], true, null, 'draft', false, 3010, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$salmon-patate-brokoli$s$, 'sq', $s$Salmon në furrë me patate dhe brokoli$s$,
  $s$Salmon i pjekur me patate të vogla dhe brokoli, në një tavë të vetme.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 30,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Fileto salmoni","amount":300,"unit":"g","food_key":null},{"name":"Patate të vogla","amount":400,"unit":"g","food_key":null},{"name":"Brokoli","amount":250,"unit":"g","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Limon","amount":1,"unit":"copë","food_key":null},{"name":"Kopër e freskët","amount":1,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Pre patatet në gjysmë, lyeji me vaj dhe piqi 15 minuta në 210 °C.$s$,
    $s$Shto brokolin dhe salmonin, spërkat limon dhe kopër.$s$,
    $s$Piqi edhe 15 minuta, derisa salmoni të ndahet lehtë me pirun.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['omega3', 'protein', 'vitamin_c']::text[], false,
  $s$Deri në 1 ditë në frigorifer.$s$,
  $s$$s$,
  $s$Ngroh mirë, derisa të jetë i nxehtë në mes.$s$,
  $s$Peshku gatuhet derisa të ndahet lehtë me pirun. Peshk i yndyrshëm deri në 2 herë në javë.$s$,
  $s$Salmoni i ngrirë shkon njësoj: shkrije në frigorifer një natë më parë.$s$,
  array[]::text[], false, null, 'draft', false, 3020, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$pule-oriz-perime$s$, 'sq', $s$Pulë me oriz dhe perime$s$,
  $s$Gjoks pule me oriz, bizele dhe karrota, i gatuar në një tenxhere.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 30,
  $s$3 porcione$s$, 1,
  $s$[{"name":"Gjoks pule","amount":300,"unit":"g","food_key":null},{"name":"Oriz","amount":150,"unit":"g","food_key":null},{"name":"Bizele","amount":100,"unit":"g","food_key":null},{"name":"Karrotë","amount":1,"unit":"copë","food_key":null},{"name":"Qepë","amount":1,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":450,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Pre pulën në kubikë dhe skuqe në vaj me qepën, derisa të mos jetë më rozë.$s$,
    $s$Shto karrotën, orizin dhe ujin; ziej 15 minuta me kapak.$s$,
    $s$Shto bizelet dhe ziej edhe 5 minuta, derisa orizi të pijë ujin.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'vitamin_c']::text[], true,
  $s$Deri në 2 ditë në frigorifer.$s$,
  $s$Deri në 2 muaj.$s$,
  $s$Ngroh derisa të avullojë, me pak ujë.$s$,
  $s$Mishi gatuhet plotësisht, pa pjesë rozë dhe pa lëng të kuq. Laji duart dhe dërrasën pas mishit të gjallë.$s$,
  $s$Mund ta bësh edhe me oriz integral: shto 10 minuta zierje dhe pak më shumë ujë.$s$,
  array[]::text[], false, null, 'draft', false, 3030, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$qofte-vici-furre$s$, 'sq', $s$Qofte viçi në furrë$s$,
  $s$Qofte të buta viçi, të pjekura në furrë pa vaj të tepërt.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 15, 25,
  $s$4 porcione$s$, 1,
  $s$[{"name":"Mish viçi i grirë","amount":400,"unit":"g","food_key":null},{"name":"Qepë e grirë imët","amount":1,"unit":"copë","food_key":null},{"name":"Vezë","amount":1,"unit":"copë","food_key":null},{"name":"Bukë e grirë","amount":3,"unit":"lugë gjelle","food_key":null},{"name":"Majdanoz i grirë","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Nenexhik i thatë","amount":1,"unit":"lugë çaji","food_key":null}]$s$::jsonb,
  array[
    $s$Përziej mishin me qepën, vezën, bukën, majdanozin dhe nenexhikun.$s$,
    $s$Bëji qofte të vogla dhe vendosi në tavë me letër furre.$s$,
    $s$Piqi në 200 °C për 20–25 minuta, derisa të mos kenë asnjë pjesë rozë në mes.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['egg', 'wheat']::text[], array['dairy_free', 'nut_free']::text[], array['iron', 'zinc', 'protein']::text[], true,
  $s$Deri në 2 ditë në frigorifer.$s$,
  $s$Deri në 3 muaj, të pjekura.$s$,
  $s$Në furrë 10 minuta, derisa të nxehen mirë.$s$,
  $s$Mishi gatuhet plotësisht, pa pjesë rozë dhe pa lëng të kuq. Laji duart dhe dërrasën pas mishit të gjallë. Vezët gatuhen derisa të forcohen e verdha dhe e bardha.$s$,
  $s$Shoqëroji me pure patatesh ose sallatë jeshile.$s$,
  array[]::text[], true, null, 'draft', false, 3040, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$omelete-spinaq-djathe$s$, 'sq', $s$Omëletë me spinaq dhe djathë$s$,
  $s$Omëletë e plotë me spinaq dhe djathë të bardhë të pasterizuar.$s$,
  216, 216, 'family', array[]::text[], array['breakfast', 'dinner']::text[], 5, 10,
  $s$1 porcion$s$, 1,
  $s$[{"name":"Vezë","amount":2,"unit":"copë","food_key":null},{"name":"Spinaq i freskët","amount":50,"unit":"g","food_key":null},{"name":"Djathë i bardhë i pasterizuar","amount":30,"unit":"g","food_key":null},{"name":"Vaj ulliri","amount":1,"unit":"lugë çaji","food_key":null}]$s$::jsonb,
  array[
    $s$Zbut spinaqin në tigan me vaj për 1 minutë.$s$,
    $s$Rrih vezët, hidhi sipër spinaqit dhe shto djathin e thërrmuar.$s$,
    $s$Gatuaje me zjarr mesatar, ktheje dhe lëre derisa veza të forcohet plotësisht.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk', 'egg']::text[], array['vegetarian', 'gluten_free', 'nut_free']::text[], array['protein', 'folate', 'calcium']::text[], false,
  $s$Hahet menjëherë.$s$,
  $s$$s$,
  $s$$s$,
  $s$Vezët gatuhen derisa të forcohen e verdha dhe e bardha. Përdor vetëm djathë dhe gjizë të pasterizuar.$s$,
  $s$Me një fetë bukë integrale bëhet mëngjes i plotë.$s$,
  array[]::text[], false, null, 'draft', false, 3050, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$qull-tershere-arra-banane$s$, 'sq', $s$Qull tërshëre me arra dhe banane$s$,
  $s$Qull i ngrohtë me qumësht, banane dhe arra të grira.$s$,
  216, 216, 'family', array[]::text[], array['breakfast']::text[], 3, 7,
  $s$1 porcion$s$, 1,
  $s$[{"name":"Tërshërë","amount":50,"unit":"g","food_key":null},{"name":"Qumësht i pasterizuar","amount":250,"unit":"ml","food_key":null},{"name":"Banane","amount":1,"unit":"copë","food_key":null},{"name":"Arra të grira","amount":1,"unit":"lugë gjelle","food_key":null},{"name":"Kanellë","amount":0.5,"unit":"lugë çaji","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej tërshërën në qumësht për 5–7 minuta, duke e përzier.$s$,
    $s$Shto gjysmën e bananes të shtypur dhe kanellën.$s$,
    $s$Sipër vendos bananen e prerë dhe arrat.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk', 'tree_nut']::text[], array['vegetarian', 'egg_free']::text[], array['fiber', 'omega3', 'calcium']::text[], false,
  $s$Hahet i ngrohtë.$s$,
  $s$$s$,
  $s$$s$,
  $s$$s$,
  $s$Banania e ëmbëlson mjaftueshëm: s'ka nevojë për sheqer.$s$,
  array[]::text[], false, null, 'draft', false, 3060, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$kos-fruta-fara-liri$s$, 'sq', $s$Kos me fruta dhe fara liri$s$,
  $s$Kos i trashë me fruta stine dhe fara liri të bluara.$s$,
  216, 216, 'family', array[]::text[], array['breakfast', 'snack']::text[], 5, 0,
  $s$1 porcion$s$, 1,
  $s$[{"name":"Kos i pasterizuar","amount":200,"unit":"g","food_key":null},{"name":"Fruta stine (mollë, dardhë, mjedra)","amount":100,"unit":"g","food_key":null},{"name":"Fara liri të bluara","amount":1,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Laj dhe pre frutat në copa të vogla.$s$,
    $s$Vendos kosin në tas, sipër frutat dhe farat e lirit.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['calcium', 'protein', 'fiber', 'omega3']::text[], false,
  $s$Hahet menjëherë.$s$,
  $s$$s$,
  $s$$s$,
  $s$Laji mirë perimet dhe frutat e freskëta. Përdor vetëm djathë dhe gjizë të pasterizuar.$s$,
  $s$Farat e bluara thithen më mirë se ato të plota.$s$,
  array[]::text[], false, null, 'draft', false, 3070, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$sallate-qiqra-domate$s$, 'sq', $s$Sallatë me qiqra, domate dhe kastravec$s$,
  $s$Sallatë e freskët dhe ngopëse me qiqra, perime dhe limon.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'snack']::text[], 10, 0,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Qiqra të ziera","amount":250,"unit":"g","food_key":null},{"name":"Domate","amount":2,"unit":"copë","food_key":null},{"name":"Kastravec","amount":1,"unit":"copë","food_key":null},{"name":"Qepë e kuqe","amount":0.5,"unit":"copë","food_key":null},{"name":"Majdanoz","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Lëng limoni","amount":1,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Laj dhe pre perimet në kubikë.$s$,
    $s$Përziej me qiqrat e kulluara dhe majdanozin.$s$,
    $s$Shto vajin dhe limonin dhe përziej.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'folate', 'protein', 'vitamin_c']::text[], false,
  $s$Deri në 1 ditë në frigorifer, pa salcë.$s$,
  $s$$s$,
  $s$$s$,
  $s$Laji mirë perimet dhe frutat e freskëta.$s$,
  $s$Me një vezë të zier fort bëhet drekë e plotë.$s$,
  array[]::text[], false, null, 'draft', false, 3080, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$byrek-spinaq-gjize$s$, 'sq', $s$Byrek me spinaq dhe gjizë$s$,
  $s$Byrek në tepsi me petë të gatshme, spinaq dhe gjizë të pasterizuar.$s$,
  216, 216, 'family', array[]::text[], array['breakfast', 'lunch', 'dinner']::text[], 20, 40,
  $s$6 copa$s$, 1,
  $s$[{"name":"Petë byreku të gatshme","amount":250,"unit":"g","food_key":null},{"name":"Spinaq","amount":400,"unit":"g","food_key":null},{"name":"Gjizë e pasterizuar","amount":200,"unit":"g","food_key":null},{"name":"Vezë","amount":2,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":4,"unit":"lugë gjelle","food_key":null},{"name":"Kos i pasterizuar","amount":100,"unit":"g","food_key":null}]$s$::jsonb,
  array[
    $s$Zbut spinaqin në tigan, kulloje dhe përzieje me gjizën dhe 1 vezë.$s$,
    $s$Shtro petët në tepsi, duke i lyer me vaj, dhe vendos mbushjen në mes.$s$,
    $s$Mbuli me petët e mbetura; lyej sipër me kosin e rrahur me vezën tjetër.$s$,
    $s$Piqe në 190 °C për 35–40 minuta, derisa të marrë ngjyrë të artë.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk', 'egg', 'wheat']::text[], array['vegetarian', 'nut_free']::text[], array['folate', 'calcium', 'protein']::text[], true,
  $s$Deri në 2 ditë në frigorifer.$s$,
  $s$Deri në 2 muaj, i pjekur.$s$,
  $s$Në furrë 10–15 minuta, derisa të nxehet mirë.$s$,
  $s$Përdor vetëm djathë dhe gjizë të pasterizuar. Vezët gatuhen derisa të forcohen e verdha dhe e bardha.$s$,
  $s$Mbushjen mund ta bësh një ditë më parë dhe ta mbash në frigorifer.$s$,
  array[]::text[], true, null, 'draft', false, 3090, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$tave-perime-oriz$s$, 'sq', $s$Tavë perimesh me oriz$s$,
  $s$Kungull, speca dhe patëllxhan të pjekur mbi oriz të zier.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 15, 35,
  $s$3 porcione$s$, 1,
  $s$[{"name":"Oriz","amount":150,"unit":"g","food_key":null},{"name":"Kungull i njomë","amount":1,"unit":"copë","food_key":null},{"name":"Spec i kuq","amount":1,"unit":"copë","food_key":null},{"name":"Patëllxhan","amount":1,"unit":"copë","food_key":null},{"name":"Domate të grira","amount":200,"unit":"g","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Hudhër","amount":1,"unit":"copë","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej orizin dhe shtroje në tavë.$s$,
    $s$Pre perimet në kubikë, përzieji me vajin, hudhrën dhe domatet.$s$,
    $s$Vendosi sipër orizit dhe piqi në 200 °C për 30 minuta.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'fiber']::text[], true,
  $s$Deri në 3 ditë në frigorifer.$s$,
  $s$Deri në 2 muaj.$s$,
  $s$Në furrë ose në tigan.$s$,
  $s$Laji mirë perimet dhe frutat e freskëta.$s$,
  $s$Me pak djathë të pasterizuar sipër në 5 minutat e fundit, merr kalcium më shumë.$s$,
  array[]::text[], false, null, 'draft', false, 3100, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$supe-pule-perime$s$, 'sq', $s$Supë pule me perime$s$,
  $s$Supë e lehtë pule me karrota, selino dhe makarona të vogla.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 40,
  $s$4 porcione$s$, 1,
  $s$[{"name":"Kofshë pule pa lëkurë","amount":400,"unit":"g","food_key":null},{"name":"Karrota","amount":2,"unit":"copë","food_key":null},{"name":"Selino rrënjë","amount":100,"unit":"g","food_key":null},{"name":"Qepë","amount":1,"unit":"copë","food_key":null},{"name":"Makarona të vogla","amount":60,"unit":"g","food_key":null},{"name":"Ujë","amount":1500,"unit":"ml","food_key":null},{"name":"Majdanoz","amount":2,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej pulën me qepën në ujë për 25 minuta, duke hequr shkumën.$s$,
    $s$Nxirr pulën, hiq kockat dhe grije mishin.$s$,
    $s$Shto perimet e prera dhe makaronat; ziej 10 minuta.$s$,
    $s$Ktheje mishin në supë dhe shto majdanozin.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['wheat']::text[], array['dairy_free', 'egg_free', 'nut_free']::text[], array['protein', 'vitamin_c']::text[], true,
  $s$Deri në 3 ditë në frigorifer.$s$,
  $s$Deri në 3 muaj (pa makaronat).$s$,
  $s$Ngroh derisa të vlojë.$s$,
  $s$Mishi gatuhet plotësisht, pa pjesë rozë dhe pa lëng të kuq. Laji duart dhe dërrasën pas mishit të gjallë.$s$,
  $s$E mirë në ditët me të përziera: hahet ngadalë dhe në sasi të vogla.$s$,
  array[]::text[], false, null, 'draft', false, 3110, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$makarona-brokoli-pule$s$, 'sq', $s$Makarona me brokoli dhe pulë$s$,
  $s$Makarona me copa pule, brokoli dhe pak djathë të pasterizuar.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$3 porcione$s$, 1,
  $s$[{"name":"Makarona integrale","amount":200,"unit":"g","food_key":null},{"name":"Gjoks pule","amount":250,"unit":"g","food_key":null},{"name":"Brokoli","amount":200,"unit":"g","food_key":null},{"name":"Hudhër","amount":1,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Djathë kaçkavall i pasterizuar, i grirë","amount":30,"unit":"g","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej makaronat; 4 minuta para fundit shto brokolin në të njëjtin ujë.$s$,
    $s$Skuq pulën e prerë me hudhrën në vaj, derisa të mos jetë më rozë në mes.$s$,
    $s$Kullo makaronat dhe brokolin, përzieji me pulën dhe spërkat djathin.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk', 'wheat']::text[], array['egg_free', 'nut_free']::text[], array['protein', 'vitamin_c', 'folate', 'fiber']::text[], false,
  $s$Deri në 2 ditë në frigorifer.$s$,
  $s$$s$,
  $s$Ngroh mirë, me pak ujë.$s$,
  $s$Mishi gatuhet plotësisht, pa pjesë rozë dhe pa lëng të kuq. Laji duart dhe dërrasën pas mishit të gjallë. Përdor vetëm djathë dhe gjizë të pasterizuar.$s$,
  $s$Brokoli i zier shkurt e mban më mirë ngjyrën dhe vitaminat.$s$,
  array[]::text[], false, null, 'draft', false, 3120, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$merluc-pure-patate$s$, 'sq', $s$Merluc në furrë me pure patatesh$s$,
  $s$Fileto merluci e pjekur me limon, me pure të butë patatesh.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 25,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Fileto merluci","amount":300,"unit":"g","food_key":null},{"name":"Patate","amount":500,"unit":"g","food_key":null},{"name":"Qumësht i pasterizuar","amount":100,"unit":"ml","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Limon","amount":1,"unit":"copë","food_key":null},{"name":"Majdanoz","amount":1,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej patatet e qëruara 20 minuta dhe shtypi me qumështin dhe 1 lugë vaj.$s$,
    $s$Vendos merlucin në tavë, lyeje me vaj dhe limon.$s$,
    $s$Piqe në 200 °C për 12–15 minuta, derisa të ndahet lehtë me pirun.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk', 'fish']::text[], array['gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'iodine']::text[], false,
  $s$Deri në 1 ditë në frigorifer.$s$,
  $s$$s$,
  $s$Ngroh mirë, derisa të jetë i nxehtë në mes.$s$,
  $s$Peshku gatuhet derisa të ndahet lehtë me pirun. Peshk i yndyrshëm deri në 2 herë në javë.$s$,
  $s$Peshku i bardhë ka shumë pak yndyrë: mund ta hash më shpesh se peshkun e yndyrshëm.$s$,
  array[]::text[], false, null, 'draft', false, 3130, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$tabule-bulgur$s$, 'sq', $s$Sallatë me bulgur, majdanoz dhe domate$s$,
  $s$Sallatë e freskët me bulgur, shumë majdanoz, nenexhik dhe limon.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'snack']::text[], 15, 10,
  $s$3 porcione$s$, 1,
  $s$[{"name":"Bulgur","amount":100,"unit":"g","food_key":null},{"name":"Majdanoz i grirë","amount":1,"unit":"filxhan","food_key":null},{"name":"Nenexhik i freskët","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Domate","amount":2,"unit":"copë","food_key":null},{"name":"Kastravec","amount":1,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":3,"unit":"lugë gjelle","food_key":null},{"name":"Lëng limoni","amount":2,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Hidh ujë të vluar mbi bulgurin dhe lëre të fryhet 10 minuta.$s$,
    $s$Laj dhe grij imët majdanozin, nenexhikun dhe perimet.$s$,
    $s$Përziej gjithçka me vajin dhe limonin.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['wheat']::text[], array['vegetarian', 'dairy_free', 'egg_free', 'nut_free']::text[], array['fiber', 'iron', 'vitamin_c', 'folate']::text[], false,
  $s$Deri në 2 ditë në frigorifer.$s$,
  $s$$s$,
  $s$$s$,
  $s$Laji mirë perimet dhe frutat e freskëta.$s$,
  $s$Sa më shumë majdanoz, aq më mirë: ky është thelbi i sallatës.$s$,
  array[]::text[], false, null, 'draft', false, 3140, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$speca-mbushur-mish-oriz$s$, 'sq', $s$Speca të mbushur me mish dhe oriz$s$,
  $s$Speca të mbushur me mish viçi, oriz dhe domate, të pjekur në furrë.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 20, 50,
  $s$4 porcione$s$, 1,
  $s$[{"name":"Speca","amount":6,"unit":"copë","food_key":null},{"name":"Mish viçi i grirë","amount":300,"unit":"g","food_key":null},{"name":"Oriz","amount":80,"unit":"g","food_key":null},{"name":"Qepë","amount":1,"unit":"copë","food_key":null},{"name":"Domate të grira","amount":300,"unit":"g","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":200,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Kaurdis qepën dhe mishin derisa mishi të mos jetë më rozë; shto orizin dhe gjysmën e domateve.$s$,
    $s$Mbush specat dhe vendosi në tavë.$s$,
    $s$Hidh domatet e mbetura me ujin dhe piqi të mbuluar në 190 °C për 45–50 minuta.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'iron', 'protein', 'zinc']::text[], true,
  $s$Deri në 3 ditë në frigorifer.$s$,
  $s$Deri në 3 muaj.$s$,
  $s$Në furrë, të mbuluar, derisa të nxehen mirë.$s$,
  $s$Mishi gatuhet plotësisht, pa pjesë rozë dhe pa lëng të kuq. Laji duart dhe dërrasën pas mishit të gjallë.$s$,
  $s$Specat e kuq kanë më shumë vitaminë C se ata jeshilë.$s$,
  array[]::text[], true, null, 'draft', false, 3150, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$kungull-pjekur-qiqra-kos$s$, 'sq', $s$Kungull i pjekur me qiqra dhe kos$s$,
  $s$Kungull i ëmbël i pjekur me qiqra krokante dhe salcë kosi me hudhër.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 30,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Kungull i ëmbël","amount":500,"unit":"g","food_key":null},{"name":"Qiqra të ziera","amount":200,"unit":"g","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Qimnon","amount":1,"unit":"lugë çaji","food_key":null},{"name":"Kos i pasterizuar","amount":150,"unit":"g","food_key":null},{"name":"Hudhër","amount":1,"unit":"copë","food_key":null}]$s$::jsonb,
  array[
    $s$Pre kungullin në kubikë, përziej me qiqrat, vajin dhe qimnonin.$s$,
    $s$Piqi në 210 °C për 25–30 minuta.$s$,
    $s$Përziej kosin me hudhrën e grirë dhe hidhe sipër.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'calcium', 'vitamin_c']::text[], false,
  $s$Deri në 2 ditë, pa salcën.$s$,
  $s$$s$,
  $s$Në furrë, pastaj shto salcën e ftohtë.$s$,
  $s$Përdor vetëm djathë dhe gjizë të pasterizuar.$s$,
  $s$Me pak spinaq të freskët përzier në fund bëhet drekë e plotë.$s$,
  array[]::text[], false, null, 'draft', false, 3160, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$pije-kos-banane-spinaq$s$, 'sq', $s$Pije me kos, banane dhe spinaq$s$,
  $s$Pije e trashë me kos, banane, spinaq dhe portokall.$s$,
  216, 216, 'family', array[]::text[], array['breakfast', 'snack']::text[], 5, 0,
  $s$1 gotë e madhe$s$, 1,
  $s$[{"name":"Kos i pasterizuar","amount":150,"unit":"g","food_key":null},{"name":"Banane","amount":1,"unit":"copë","food_key":null},{"name":"Spinaq i freskët","amount":30,"unit":"g","food_key":null},{"name":"Lëng portokalli i freskët","amount":100,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Laj mirë spinaqin.$s$,
    $s$Blendo gjithçka derisa të bëhet e lëmuar.$s$,
    $s$Pije menjëherë.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['calcium', 'folate', 'vitamin_c']::text[], false,
  $s$Pihet menjëherë.$s$,
  $s$$s$,
  $s$$s$,
  $s$Laji mirë perimet dhe frutat e freskëta. Përdor vetëm djathë dhe gjizë të pasterizuar.$s$,
  $s$Banania e ngrirë e bën më të ftohtë dhe më të trashë.$s$,
  array[]::text[], false, null, 'draft', false, 3170, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$buke-avokado-veze$s$, 'sq', $s$Bukë integrale me avokado dhe vezë$s$,
  $s$Fetë buke integrale me avokado të shtypur dhe vezë të zier fort.$s$,
  216, 216, 'family', array[]::text[], array['breakfast', 'snack']::text[], 5, 10,
  $s$1 porcion$s$, 1,
  $s$[{"name":"Bukë integrale","amount":2,"unit":"copë","food_key":null},{"name":"Avokado","amount":0.5,"unit":"copë","food_key":null},{"name":"Vezë","amount":1,"unit":"copë","food_key":null},{"name":"Lëng limoni","amount":1,"unit":"lugë çaji","food_key":null},{"name":"Domate qershi","amount":4,"unit":"copë","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej vezën 10 minuta, ftohe dhe qëroje.$s$,
    $s$Shtyp avokadon me limonin dhe lyeje mbi bukën e thekur.$s$,
    $s$Shto vezën e prerë në feta dhe domatet e prera.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['egg', 'wheat']::text[], array['vegetarian', 'dairy_free', 'nut_free']::text[], array['folate', 'protein', 'fiber']::text[], false,
  $s$Hahet menjëherë.$s$,
  $s$$s$,
  $s$$s$,
  $s$Vezët gatuhen derisa të forcohen e verdha dhe e bardha. Laji mirë perimet dhe frutat e freskëta.$s$,
  $s$Avokadoja e pjekur shtypet lehtë me pirun.$s$,
  array[]::text[], false, null, 'draft', false, 3180, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$tasqebap-vici-karrota$s$, 'sq', $s$Tasqebap me mish viçi dhe karrota$s$,
  $s$Mish viçi i zier ngadalë me qepë dhe karrota, si në shtëpi.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 15, 90,
  $s$4 porcione$s$, 1,
  $s$[{"name":"Mish viçi në kubikë","amount":500,"unit":"g","food_key":null},{"name":"Qepë","amount":2,"unit":"copë","food_key":null},{"name":"Karrota","amount":3,"unit":"copë","food_key":null},{"name":"Domate të grira","amount":200,"unit":"g","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":600,"unit":"ml","food_key":null},{"name":"Gjethe dafine","amount":1,"unit":"copë","food_key":null}]$s$::jsonb,
  array[
    $s$Skuq mishin në vaj nga të gjitha anët.$s$,
    $s$Shto qepën, karrotat, domatet, dafinën dhe ujin.$s$,
    $s$Ziej me kapak dhe zjarr të ulët për 80–90 minuta, derisa mishi të jetë shumë i butë.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'zinc', 'protein']::text[], true,
  $s$Deri në 3 ditë në frigorifer.$s$,
  $s$Deri në 3 muaj.$s$,
  $s$Ngroh derisa të vlojë.$s$,
  $s$Mishi gatuhet plotësisht, pa pjesë rozë dhe pa lëng të kuq. Laji duart dhe dërrasën pas mishit të gjallë.$s$,
  $s$Shoqëroje me oriz, pure ose bukë integrale.$s$,
  array[]::text[], true, null, 'draft', false, 3190, 'editor',
  'pregnancy', array[]::text[]
),
(
  $s$sardele-furre-limon$s$, 'sq', $s$Sardele në furrë me limon$s$,
  $s$Sardele të pjekura me limon, hudhër dhe majdanoz, me sallatë jeshile.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 15,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Sardele të pastruara","amount":400,"unit":"g","food_key":null},{"name":"Limon","amount":1,"unit":"copë","food_key":null},{"name":"Hudhër","amount":2,"unit":"copë","food_key":null},{"name":"Majdanoz","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Sallatë jeshile","amount":100,"unit":"g","food_key":null}]$s$::jsonb,
  array[
    $s$Vendos sardelet në tavë, spërkat hudhrën, majdanozin, vajin dhe limonin.$s$,
    $s$Piqi në 220 °C për 12–15 minuta.$s$,
    $s$Servirji me sallatën jeshile.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['omega3', 'protein', 'calcium']::text[], false,
  $s$Deri në 1 ditë në frigorifer.$s$,
  $s$$s$,
  $s$$s$,
  $s$Peshku gatuhet derisa të ndahet lehtë me pirun.$s$,
  $s$Sardelet janë peshk i vogël dhe i lirë, i pasur me omega-3.$s$,
  array[]::text[], false, null, 'draft', false, 3200, 'editor',
  'preconception', array['woman', 'man']::text[]
),
(
  $s$supe-fasule-laker$s$, 'sq', $s$Supë me fasule dhe lakër jeshile$s$,
  $s$Supë e trashë me fasule të bardha, lakër jeshile dhe karrota.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 30,
  $s$4 porcione$s$, 1,
  $s$[{"name":"Fasule të bardha të ziera","amount":400,"unit":"g","food_key":null},{"name":"Lakër jeshile (kale ose lakër e zakonshme)","amount":150,"unit":"g","food_key":null},{"name":"Karrota","amount":2,"unit":"copë","food_key":null},{"name":"Qepë","amount":1,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":1000,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Kaurdis qepën dhe karrotat në vaj.$s$,
    $s$Shto fasulet dhe ujin; ziej 15 minuta.$s$,
    $s$Shto lakrën e prerë hollë dhe ziej edhe 10 minuta.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['folate', 'iron', 'fiber', 'protein']::text[], true,
  $s$Deri në 3 ditë në frigorifer.$s$,
  $s$Deri në 3 muaj.$s$,
  $s$Ngroh derisa të vlojë.$s$,
  $s$$s$,
  $s$Shtyp pak fasule me lugë që supa të trashet vetë.$s$,
  array[]::text[], false, null, 'draft', false, 3210, 'editor',
  'preconception', array['woman', 'man']::text[]
),
(
  $s$sallate-spinaq-portokall-arra$s$, 'sq', $s$Sallatë me spinaq, portokall dhe arra$s$,
  $s$Sallatë e freskët me spinaq, feta portokalli dhe arra.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'snack']::text[], 10, 0,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Spinaq i ri","amount":100,"unit":"g","food_key":null},{"name":"Portokall","amount":1,"unit":"copë","food_key":null},{"name":"Arra","amount":30,"unit":"g","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Uthull molle","amount":1,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Laj spinaqin dhe qëro portokallin në feta.$s$,
    $s$Përziej me arrat e thyera.$s$,
    $s$Shto vajin dhe uthullën para se ta servirësh.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['tree_nut']::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free']::text[], array['folate', 'vitamin_c', 'omega3']::text[], false,
  $s$Hahet menjëherë.$s$,
  $s$$s$,
  $s$$s$,
  $s$$s$,
  $s$Portokalli e bën më të freskët dhe vitamina C ndihmon thithjen e hekurit nga spinaqi.$s$,
  array[]::text[], false, null, 'draft', false, 3220, 'editor',
  'preconception', array['woman', 'man']::text[]
),
(
  $s$salmon-oriz-integral-spinaq$s$, 'sq', $s$Salmon me oriz integral dhe spinaq$s$,
  $s$Salmon në tigan me oriz integral dhe spinaq të zbutur me hudhër.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 35,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Fileto salmoni","amount":300,"unit":"g","food_key":null},{"name":"Oriz integral","amount":150,"unit":"g","food_key":null},{"name":"Spinaq","amount":150,"unit":"g","food_key":null},{"name":"Hudhër","amount":1,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Limon","amount":1,"unit":"copë","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej orizin integral rreth 30 minuta.$s$,
    $s$Piq salmonin në tigan me pak vaj, 4 minuta nga çdo anë.$s$,
    $s$Zbut spinaqin me hudhrën dhe servir gjithçka me limon.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['omega3', 'folate', 'protein', 'fiber']::text[], false,
  $s$Deri në 1 ditë në frigorifer.$s$,
  $s$$s$,
  $s$Ngroh mirë.$s$,
  $s$Peshku gatuhet derisa të ndahet lehtë me pirun.$s$,
  $s$Orizi integral mund të zihet që një ditë më parë.$s$,
  array[]::text[], false, null, 'draft', false, 3230, 'editor',
  'preconception', array['woman', 'man']::text[]
),
(
  $s$tave-thjerreza-perime$s$, 'sq', $s$Tavë me thjerrëza dhe perime$s$,
  $s$Thjerrëza jeshile të pjekura me domate, speca dhe qepë.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 15, 40,
  $s$4 porcione$s$, 1,
  $s$[{"name":"Thjerrëza jeshile","amount":200,"unit":"g","food_key":null},{"name":"Domate të grira","amount":300,"unit":"g","food_key":null},{"name":"Spec","amount":2,"unit":"copë","food_key":null},{"name":"Qepë","amount":1,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":500,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej thjerrëzat 15 minuta.$s$,
    $s$Kaurdis qepën dhe specat, shto domatet.$s$,
    $s$Përziej me thjerrëzat në tavë dhe piqi në 190 °C për 25 minuta.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'folate', 'fiber', 'protein']::text[], true,
  $s$Deri në 3 ditë në frigorifer.$s$,
  $s$Deri në 3 muaj.$s$,
  $s$Në furrë ose tigan.$s$,
  $s$$s$,
  $s$Me një lugë kos sipër bëhet edhe më e butë.$s$,
  array[]::text[], false, null, 'draft', false, 3240, 'editor',
  'preconception', array['woman', 'man']::text[]
),
(
  $s$pule-qiqra-domate$s$, 'sq', $s$Pulë me qiqra dhe domate$s$,
  $s$Copa pule të ziera në salcë domatesh me qiqra dhe erëza.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 30,
  $s$3 porcione$s$, 1,
  $s$[{"name":"Kofshë pule pa kocka","amount":400,"unit":"g","food_key":null},{"name":"Qiqra të ziera","amount":250,"unit":"g","food_key":null},{"name":"Domate të grira","amount":400,"unit":"g","food_key":null},{"name":"Qepë","amount":1,"unit":"copë","food_key":null},{"name":"Paprika","amount":1,"unit":"lugë çaji","food_key":null},{"name":"Vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Skuq pulën dhe qepën në vaj.$s$,
    $s$Shto paprikën, domatet dhe qiqrat.$s$,
    $s$Ziej me kapak 20–25 minuta, derisa pula të gatuhet plotësisht.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'zinc', 'fiber', 'iron']::text[], true,
  $s$Deri në 2 ditë në frigorifer.$s$,
  $s$Deri në 2 muaj.$s$,
  $s$Ngroh derisa të vlojë.$s$,
  $s$Mishi i pulës gatuhet plotësisht, pa pjesë rozë.$s$,
  $s$Shoqëroje me oriz ose bukë integrale.$s$,
  array[]::text[], false, null, 'draft', false, 3250, 'editor',
  'preconception', array['woman', 'man']::text[]
),
(
  $s$qull-tershere-fara-kungulli$s$, 'sq', $s$Qull tërshëre me fara kungulli dhe mjedra$s$,
  $s$Qull tërshëre me qumësht, fara kungulli dhe mjedra.$s$,
  216, 216, 'family', array[]::text[], array['breakfast']::text[], 3, 7,
  $s$1 porcion$s$, 1,
  $s$[{"name":"Tërshërë","amount":50,"unit":"g","food_key":null},{"name":"Qumësht","amount":250,"unit":"ml","food_key":null},{"name":"Fara kungulli","amount":1,"unit":"lugë gjelle","food_key":null},{"name":"Mjedra","amount":80,"unit":"g","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej tërshërën në qumësht për 5–7 minuta.$s$,
    $s$Hidhe në tas dhe shto mjedrat dhe farat e kungullit.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'egg_free', 'nut_free']::text[], array['zinc', 'fiber', 'iron']::text[], false,
  $s$Hahet i ngrohtë.$s$,
  $s$$s$,
  $s$$s$,
  $s$$s$,
  $s$Mjedrat e ngrira shkojnë njësoj: shtoji në qullin e nxehtë.$s$,
  array[]::text[], false, null, 'draft', false, 3260, 'editor',
  'preconception', array['woman', 'man']::text[]
),
(
  $s$omelete-speca-qepe$s$, 'sq', $s$Omëletë me speca dhe qepë$s$,
  $s$Omëletë me speca të kuq, qepë të njomë dhe pak djathë.$s$,
  216, 216, 'family', array[]::text[], array['breakfast', 'dinner']::text[], 5, 10,
  $s$1 porcion$s$, 1,
  $s$[{"name":"Vezë","amount":2,"unit":"copë","food_key":null},{"name":"Spec i kuq","amount":0.5,"unit":"copë","food_key":null},{"name":"Qepë e njomë","amount":1,"unit":"copë","food_key":null},{"name":"Djathë i bardhë","amount":30,"unit":"g","food_key":null},{"name":"Vaj ulliri","amount":1,"unit":"lugë çaji","food_key":null}]$s$::jsonb,
  array[
    $s$Kaurdis specin dhe qepën në vaj për 3 minuta.$s$,
    $s$Shto vezët e rrahura dhe djathin.$s$,
    $s$Gatuaje derisa të forcohet.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk', 'egg']::text[], array['vegetarian', 'gluten_free', 'nut_free']::text[], array['protein', 'vitamin_c']::text[], false,
  $s$Hahet menjëherë.$s$,
  $s$$s$,
  $s$$s$,
  $s$$s$,
  $s$Me një fetë bukë integrale bëhet mëngjes i plotë.$s$,
  array[]::text[], false, null, 'draft', false, 3270, 'editor',
  'preconception', array['woman', 'man']::text[]
),
(
  $s$kos-arra-kumbulla$s$, 'sq', $s$Kos me arra dhe kumbulla$s$,
  $s$Kos i trashë me kumbulla të prera dhe arra.$s$,
  216, 216, 'family', array[]::text[], array['breakfast', 'snack']::text[], 5, 0,
  $s$1 porcion$s$, 1,
  $s$[{"name":"Kos","amount":200,"unit":"g","food_key":null},{"name":"Kumbulla","amount":2,"unit":"copë","food_key":null},{"name":"Arra","amount":20,"unit":"g","food_key":null}]$s$::jsonb,
  array[
    $s$Laj dhe pre kumbullat.$s$,
    $s$Vendosi mbi kos dhe shto arrat e thyera.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk', 'tree_nut']::text[], array['vegetarian', 'gluten_free', 'egg_free']::text[], array['calcium', 'omega3', 'protein']::text[], false,
  $s$Hahet menjëherë.$s$,
  $s$$s$,
  $s$$s$,
  $s$$s$,
  $s$Jashtë stinës përdor kumbulla të thata të njomura.$s$,
  array[]::text[], false, null, 'draft', false, 3280, 'editor',
  'preconception', array['woman', 'man']::text[]
),
(
  $s$speca-pjekur-gjize$s$, 'sq', $s$Speca të pjekur me gjizë$s$,
  $s$Speca të pjekur të mbushur me gjizë, hudhër dhe majdanoz.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'snack']::text[], 10, 20,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Speca të kuq","amount":4,"unit":"copë","food_key":null},{"name":"Gjizë","amount":200,"unit":"g","food_key":null},{"name":"Hudhër","amount":1,"unit":"copë","food_key":null},{"name":"Majdanoz","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Piq specat në 220 °C për 15 minuta dhe qëroji.$s$,
    $s$Përziej gjizën me hudhrën dhe majdanozin.$s$,
    $s$Mbush specat dhe spërkat vajin.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'calcium', 'protein']::text[], false,
  $s$Deri në 2 ditë në frigorifer.$s$,
  $s$$s$,
  $s$$s$,
  $s$$s$,
  $s$Mund t'i përgatitësh që në mbrëmje dhe t'i hash të ftohtë.$s$,
  array[]::text[], true, null, 'draft', false, 3290, 'editor',
  'preconception', array['woman', 'man']::text[]
),
(
  $s$sallate-thjerreza-panxhar$s$, 'sq', $s$Sallatë me thjerrëza dhe panxhar$s$,
  $s$Thjerrëza të ziera me panxhar të pjekur, rukolë dhe portokall.$s$,
  216, 216, 'family', array[]::text[], array['lunch']::text[], 10, 25,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Thjerrëza jeshile","amount":120,"unit":"g","food_key":null},{"name":"Panxhar i zier","amount":2,"unit":"copë","food_key":null},{"name":"Rukolë","amount":50,"unit":"g","food_key":null},{"name":"Portokall","amount":1,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Uthull","amount":1,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej thjerrëzat 20–25 minuta dhe kulloji.$s$,
    $s$Pre panxharin dhe portokallin në kubikë.$s$,
    $s$Përziej me rukolën, vajin dhe uthullën.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['folate', 'iron', 'fiber', 'vitamin_c']::text[], false,
  $s$Deri në 1 ditë në frigorifer, pa rukolën.$s$,
  $s$$s$,
  $s$$s$,
  $s$$s$,
  $s$Panxhari i zier në vakum gjendet gati në shumë dyqane.$s$,
  array[]::text[], false, null, 'draft', false, 3300, 'editor',
  'preconception', array['woman']::text[]
),
(
  $s$brokoli-veze-djathe$s$, 'sq', $s$Brokoli me vezë dhe djathë në furrë$s$,
  $s$Brokoli i pjekur me vezë dhe djathë, si një tavë e lehtë.$s$,
  216, 216, 'family', array[]::text[], array['breakfast', 'dinner']::text[], 10, 20,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Brokoli","amount":300,"unit":"g","food_key":null},{"name":"Vezë","amount":3,"unit":"copë","food_key":null},{"name":"Djathë i bardhë","amount":60,"unit":"g","food_key":null},{"name":"Qumësht","amount":50,"unit":"ml","food_key":null},{"name":"Vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej brokolin 3 minuta dhe vendose në tavë të lyer me vaj.$s$,
    $s$Rrih vezët me qumështin dhe djathin e thërrmuar.$s$,
    $s$Hidhi sipër brokolit dhe piqe në 190 °C për 18–20 minuta.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['milk', 'egg']::text[], array['vegetarian', 'gluten_free', 'nut_free']::text[], array['folate', 'calcium', 'protein', 'vitamin_c']::text[], false,
  $s$Deri në 2 ditë në frigorifer.$s$,
  $s$$s$,
  $s$Në furrë 10 minuta.$s$,
  $s$$s$,
  $s$Mund ta shtosh edhe me spinaq ose shpargull.$s$,
  array[]::text[], false, null, 'draft', false, 3310, 'editor',
  'preconception', array['woman']::text[]
),
(
  $s$supe-spinaq-oriz$s$, 'sq', $s$Supë me spinaq dhe oriz$s$,
  $s$Supë e lehtë me spinaq, oriz dhe limon.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 25,
  $s$3 porcione$s$, 1,
  $s$[{"name":"Spinaq","amount":300,"unit":"g","food_key":null},{"name":"Oriz","amount":60,"unit":"g","food_key":null},{"name":"Qepë e njomë","amount":3,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":1000,"unit":"ml","food_key":null},{"name":"Lëng limoni","amount":2,"unit":"lugë gjelle","food_key":null}]$s$::jsonb,
  array[
    $s$Kaurdis qepën e njomë në vaj.$s$,
    $s$Shto ujin dhe orizin; ziej 15 minuta.$s$,
    $s$Shto spinaqin e prerë dhe ziej 5 minuta; shto limonin në fund.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['folate', 'iron', 'vitamin_c']::text[], true,
  $s$Deri në 2 ditë në frigorifer.$s$,
  $s$Deri në 2 muaj.$s$,
  $s$Ngroh derisa të vlojë.$s$,
  $s$$s$,
  $s$Spinaqi i ngrirë shkon njësoj.$s$,
  array[]::text[], true, null, 'draft', false, 3320, 'editor',
  'preconception', array['woman']::text[]
),
(
  $s$fasule-gjelbra-domate$s$, 'sq', $s$Fasule të gjelbra me domate$s$,
  $s$Fasule të gjelbra të ziera ngadalë me domate dhe qepë.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 35,
  $s$3 porcione$s$, 1,
  $s$[{"name":"Fasule të gjelbra","amount":500,"unit":"g","food_key":null},{"name":"Domate të grira","amount":300,"unit":"g","food_key":null},{"name":"Qepë","amount":1,"unit":"copë","food_key":null},{"name":"Hudhër","amount":2,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":3,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":150,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Kaurdis qepën dhe hudhrën në vaj.$s$,
    $s$Shto fasulet, domatet dhe ujin.$s$,
    $s$Ziej me kapak dhe zjarr të ulët për 30 minuta.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['folate', 'vitamin_c', 'fiber']::text[], true,
  $s$Deri në 3 ditë në frigorifer.$s$,
  $s$Deri në 3 muaj.$s$,
  $s$Ngroh në tigan.$s$,
  $s$$s$,
  $s$E mirë edhe e ftohtë, me pak kos anash.$s$,
  array[]::text[], true, null, 'draft', false, 3330, 'editor',
  'preconception', array['woman']::text[]
),
(
  $s$buke-avokado-qiqra$s$, 'sq', $s$Bukë integrale me avokado dhe qiqra$s$,
  $s$Bukë e thekur me avokado të shtypur, qiqra dhe domate.$s$,
  216, 216, 'family', array[]::text[], array['breakfast', 'snack']::text[], 10, 0,
  $s$1 porcion$s$, 1,
  $s$[{"name":"Bukë integrale","amount":2,"unit":"copë","food_key":null},{"name":"Avokado","amount":0.5,"unit":"copë","food_key":null},{"name":"Qiqra të ziera","amount":60,"unit":"g","food_key":null},{"name":"Domate","amount":1,"unit":"copë","food_key":null},{"name":"Lëng limoni","amount":1,"unit":"lugë çaji","food_key":null}]$s$::jsonb,
  array[
    $s$Shtyp avokadon me qiqrat dhe limonin.$s$,
    $s$Lyeje mbi bukën e thekur.$s$,
    $s$Shto sipër domaten e prerë.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['wheat']::text[], array['vegetarian', 'dairy_free', 'egg_free', 'nut_free']::text[], array['folate', 'fiber', 'protein']::text[], false,
  $s$Hahet menjëherë.$s$,
  $s$$s$,
  $s$$s$,
  $s$$s$,
  $s$Pak spec djegës sipër, për kë e do.$s$,
  array[]::text[], false, null, 'draft', false, 3340, 'editor',
  'preconception', array['woman']::text[]
),
(
  $s$biftek-vici-patate-sallate$s$, 'sq', $s$Biftek viçi me patate të pjekura$s$,
  $s$Biftek viçi në tigan me patate të pjekura dhe sallatë domatesh.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 35,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Biftek viçi","amount":300,"unit":"g","food_key":null},{"name":"Patate","amount":400,"unit":"g","food_key":null},{"name":"Domate","amount":2,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Rozmarinë","amount":1,"unit":"lugë çaji","food_key":null}]$s$::jsonb,
  array[
    $s$Pre patatet, përzieji me vaj dhe rozmarinë dhe piqi 30 minuta në 210 °C.$s$,
    $s$Piq biftekun në tigan shumë të nxehtë, 3–4 minuta nga çdo anë, dhe lëre 5 minuta të pushojë.$s$,
    $s$Servir me patatet dhe domatet e prera.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['zinc', 'iron', 'protein']::text[], false,
  $s$Deri në 1 ditë në frigorifer.$s$,
  $s$$s$,
  $s$$s$,
  $s$$s$,
  $s$Mishi i kuq jep zink dhe hekur; mjafton 2–3 herë në javë.$s$,
  array[]::text[], false, null, 'draft', false, 3350, 'editor',
  'preconception', array['man']::text[]
),
(
  $s$skumbri-zgare-sallate$s$, 'sq', $s$Skumbri në zgarë me sallatë domatesh$s$,
  $s$Skumbri i pjekur në zgarë ose tigan, me sallatë domatesh dhe qepë.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 10, 12,
  $s$2 porcione$s$, 1,
  $s$[{"name":"Skumbri të pastruar","amount":2,"unit":"copë","food_key":null},{"name":"Domate","amount":3,"unit":"copë","food_key":null},{"name":"Qepë e kuqe","amount":0.5,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Limon","amount":1,"unit":"copë","food_key":null}]$s$::jsonb,
  array[
    $s$Lyej peshkun me vaj dhe piqe në zgarë ose tigan 5–6 minuta nga çdo anë.$s$,
    $s$Pre domatet dhe qepën, shto vaj dhe limon.$s$,
    $s$Servir peshkun me sallatën.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['omega3', 'protein']::text[], false,
  $s$Deri në 1 ditë në frigorifer.$s$,
  $s$$s$,
  $s$$s$,
  $s$Peshku gatuhet derisa të ndahet lehtë me pirun.$s$,
  $s$Skumbri është ndër peshqit më të pasur me omega-3 dhe gjendet lirë.$s$,
  array[]::text[], false, null, 'draft', false, 3360, 'editor',
  'preconception', array['man']::text[]
),
(
  $s$qiqra-pjekura-fara-kungulli$s$, 'sq', $s$Qiqra të pjekura me fara kungulli$s$,
  $s$Meze krokante me qiqra dhe fara kungulli të pjekura me erëza.$s$,
  216, 216, 'family', array[]::text[], array['snack']::text[], 5, 30,
  $s$4 porcione$s$, 1,
  $s$[{"name":"Qiqra të ziera","amount":400,"unit":"g","food_key":null},{"name":"Fara kungulli","amount":50,"unit":"g","food_key":null},{"name":"Vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":null},{"name":"Paprika","amount":1,"unit":"lugë çaji","food_key":null},{"name":"Qimnon","amount":0.5,"unit":"lugë çaji","food_key":null}]$s$::jsonb,
  array[
    $s$Thaji mirë qiqrat me peshqir.$s$,
    $s$Përzieji me vajin dhe erëzat dhe piqi 25 minuta në 200 °C.$s$,
    $s$Shto farat e kungullit dhe piqi edhe 5 minuta.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['zinc', 'protein', 'fiber']::text[], false,
  $s$Deri në 4 ditë, në kavanoz të mbyllur.$s$,
  $s$$s$,
  $s$$s$,
  $s$$s$,
  $s$Ruaji në kavanoz të mbyllur që të mbeten krokante.$s$,
  array[]::text[], false, null, 'draft', false, 3370, 'editor',
  'preconception', array['man']::text[]
),
(
  $s$pule-salce-arrash$s$, 'sq', $s$Pulë me salcë arrash$s$,
  $s$Gjoks pule i zier, me salcë të trashë arrash dhe hudhre.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 15, 25,
  $s$3 porcione$s$, 1,
  $s$[{"name":"Gjoks pule","amount":400,"unit":"g","food_key":null},{"name":"Arra","amount":80,"unit":"g","food_key":null},{"name":"Hudhër","amount":2,"unit":"copë","food_key":null},{"name":"Bukë e njomur","amount":1,"unit":"copë","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":800,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej pulën në ujë për 20–25 minuta, derisa të gatuhet plotësisht; ruaj pak lëng.$s$,
    $s$Blendo arrat, hudhrën, bukën dhe vajin me pak lëng pule, derisa të bëhet salcë.$s$,
    $s$Grije pulën dhe përziej me salcën.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array['wheat', 'tree_nut']::text[], array['dairy_free', 'egg_free']::text[], array['protein', 'zinc', 'omega3']::text[], false,
  $s$Deri në 2 ditë në frigorifer.$s$,
  $s$$s$,
  $s$Hahet e ftohtë ose pak e ngrohtë.$s$,
  $s$Mishi i pulës gatuhet plotësisht, pa pjesë rozë.$s$,
  $s$Shoqëroje me sallatë jeshile ose oriz.$s$,
  array[]::text[], false, null, 'draft', false, 3380, 'editor',
  'preconception', array['man']::text[]
),
(
  $s$tave-mish-vici-fasule$s$, 'sq', $s$Tavë me mish viçi dhe fasule$s$,
  $s$Mish viçi i zier me fasule, qepë dhe domate, i pjekur në tavë.$s$,
  216, 216, 'family', array[]::text[], array['lunch', 'dinner']::text[], 15, 90,
  $s$4 porcione$s$, 1,
  $s$[{"name":"Mish viçi në kubikë","amount":400,"unit":"g","food_key":null},{"name":"Fasule të ziera","amount":400,"unit":"g","food_key":null},{"name":"Qepë","amount":2,"unit":"copë","food_key":null},{"name":"Domate të grira","amount":300,"unit":"g","food_key":null},{"name":"Vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":null},{"name":"Ujë","amount":500,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Skuq mishin në vaj, shto qepën.$s$,
    $s$Shto domatet dhe ujin; ziej 60 minuta me kapak.$s$,
    $s$Përziej me fasulet në tavë dhe piqi në 190 °C për 25 minuta.$s$
  ]::text[],
  $s${}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['zinc', 'iron', 'protein', 'fiber']::text[], true,
  $s$Deri në 3 ditë në frigorifer.$s$,
  $s$Deri në 3 muaj.$s$,
  $s$Në furrë ose tenxhere.$s$,
  $s$$s$,
  $s$Bëje me shumicë dhe ngrije në porcione.$s$,
  array[]::text[], true, null, 'draft', false, 3390, 'editor',
  'preconception', array['man']::text[]
)
on conflict (slug) do nothing;
