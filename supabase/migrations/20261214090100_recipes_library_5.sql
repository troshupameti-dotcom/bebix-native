-- 100 receta të reja (14 dhjetor 2026): 30 për 6 muaj, 25 për 9 muaj, 27 për 12 muaj, 18 për 2 vjeç e lart.
-- Përdorin edhe 100 ushqimet e reja: ekzekuto më parë 20261214090000_foods_library_4.sql. Fotot janë në app (assets/recipes/photos).
-- Kthimi mbrapsht: delete from public.recipes where slug in (...) me 100 slug-et e këtij skedari.
-- I sigurt për t'u ekzekutuar dy herë: recetat që ekzistojnë (sipas slug) nuk preken, as ndryshimet e adminit.
-- Nuk fshin asgjë. Kërkon migrimin 20261110090000_recipes.sql.

insert into public.recipes (slug, language, title, summary, age_min_months, age_max_months, stage, feeding_style, meal_types, prep_minutes, cook_minutes, yield_note, family_factor, ingredients, steps, serve_by_age, allergens, diet_tags, nutrients, freezer_friendly, storage_note, freezer_note, reheat_note, choking_note, family_tip, season, is_albanian, cover_key, status, featured, sort_order, source)
values
(
  $s$pure-guave-me-banane$s$, 'sq', $s$Pure guave me banane$s$,
  $s$Guavë e pjekur pa fara me banane: pure e ëmbël me shumë vitaminë C.$s$,
  6, 24, 'pure', array['puree', 'blw']::text[], array['breakfast', 'snack']::text[], 10, 0,
  $s$2 porcione bebe$s$, 2,
  $s$[{"name":"guavë e pjekur","amount":1,"unit":"copë","food_key":"guava"},{"name":"banane e pjekur","amount":1,"unit":"copë","food_key":"banana"}]$s$::jsonb,
  array[
    $s$Qëroje guavën, prite përgjysmë dhe hiq me lugë të gjitha farat e forta.$s$,
    $s$Shtype tulin me bananen me pirun ose bluaji deri sa të bëhet pure e lëmuar.$s$,
    $s$Kaloje purenë në sitë nëse ka mbetur ndonjë farë.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun, me pak tërshërë.","12+":"Copa të buta pa fara, ose mbi kos."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'vitamin_c']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Farat e guavës janë të forta: kontrollo që s'ka mbetur asnjë.$s$,
  $s$Të rriturit e hanë guavën të prerë mbi kos me granola.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-pink', 'published', false, 1010, 'editor'
),
(
  $s$pure-kungull-dimri-me-dardhe$s$, 'sq', $s$Pure kungull dimri me dardhë$s$,
  $s$Kungull dimri i pjekur me dardhë: pure e butë dhe e ëmbël natyrshëm.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 40,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"kungull dimri (acorn)","amount":1,"unit":"copë","food_key":"acorn_squash"},{"name":"dardhë e pjekur","amount":1,"unit":"copë","food_key":"pear"}]$s$::jsonb,
  array[
    $s$Prije kungullin përgjysmë, hiq farat dhe piqe me lëkurë në 190 °C për 35–40 minuta, deri sa të zbutet.$s$,
    $s$Qëroje dardhën, prite në copa dhe ziej 5 minuta në pak ujë.$s$,
    $s$Nxirr tulin e kungullit me lugë dhe bluaje me dardhën deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Kungull i pjekur në copa, me dardhë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Pure e lëmuar, pa fije të forta.$s$,
  $s$Të rriturit e hanë kungullin e pjekur me vaj ulliri dhe trumzë.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-orange', 'published', false, 1020, 'editor'
),
(
  $s$pure-selino-rrenje-me-patate$s$, 'sq', $s$Pure selino rrënjë me patate$s$,
  $s$Selino rrënjë dhe patate të ziera bashkë: pure e butë me shije të lehtë.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"selino rrënjë","amount":150,"unit":"g","food_key":"celeriac"},{"name":"patate","amount":1,"unit":"copë","food_key":"potato"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Qëroje selinon dhe pataten, prite në kubikë të vegjël.$s$,
    $s$Ziej 18–20 minuta deri sa të shtypen lehtë me pirun.$s$,
    $s$Bluaji me pak nga uji i zierjes dhe vajin e ullirit deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Pure si anësore pranë mishit ose peshkut."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array[]::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Pure e lëmuar, pa copa të forta.$s$,
  $s$Të rriturit e hanë si pure me piper të zi pranë mishit.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-white', 'published', false, 1030, 'editor'
),
(
  $s$pure-jam-me-molle$s$, 'sq', $s$Pure jam me mollë$s$,
  $s$Jam i zier me mollë: pure e ngrohtë dhe e ëmbël, pa sheqer të shtuar.$s$,
  6, 24, 'pure', array['puree']::text[], array['breakfast', 'snack']::text[], 10, 25,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"jam (yam)","amount":200,"unit":"g","food_key":"yam"},{"name":"mollë","amount":1,"unit":"copë","food_key":"apple"},{"name":"kanellë","amount":0.25,"unit":"lugë çaji","food_key":"cinnamon","optional":true}]$s$::jsonb,
  array[
    $s$Qëroje jamin dhe mollën, prite në kubikë.$s$,
    $s$Ziej jamin 15 minuta, shto mollën dhe ziej edhe 8–10 minuta deri sa të zbuten të dyja.$s$,
    $s$Bluaji me kanellën deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun, me tërshërë.","12+":"Copa të buta ose pure mbi kos."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Molla gatuhet deri sa të shtypet me gishta.$s$,
  $s$Të rriturit e hanë jamin e pjekur me kanellë si anësore.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-orange', 'published', false, 1040, 'editor'
),
(
  $s$pure-bizele-te-thata-me-karote$s$, 'sq', $s$Pure bizele të thata me karotë$s$,
  $s$Bizele të thata që ziejnë vetë deri në pure, me karotë: vakt i ngopur me hekur.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 45,
  $s$5 porcione bebe$s$, 3,
  $s$[{"name":"bizele të thata","amount":100,"unit":"g","food_key":"split_peas"},{"name":"karotë","amount":1,"unit":"copë","food_key":"carrot"},{"name":"qepë e vogël","amount":0.5,"unit":"copë","food_key":"onion"}]$s$::jsonb,
  array[
    $s$Shpëlaji bizelet dhe ziej në 600 ml ujë për 30 minuta.$s$,
    $s$Shto karotën dhe qepën e prera imët, ziej edhe 15 minuta deri sa gjithçka të shpërbëhet.$s$,
    $s$Bluaje me pak ujë deri sa të bëhet pure e lëmuar.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"Pure e trashë ose supë.","12+":"Supë e trashë me bukë të thekur."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'protein', 'fiber']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Pure e lëmuar, pa lëvozhga.$s$,
  $s$Të rriturit e bëjnë supë me hudhër, trumzë dhe vaj ulliri.$s$,
  array['autumn', 'winter', 'spring']::text[], false, 'bowl-green', 'published', false, 1050, 'editor'
),
(
  $s$pure-tilapie-me-patate-te-embel$s$, 'sq', $s$Pure tilapie me patate të ëmbël$s$,
  $s$Tilapia e butë me patate të ëmbël: peshk me pak merkur, në pure të lëmuar.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"fileto tilapie pa kocka","amount":100,"unit":"g","food_key":"tilapia"},{"name":"patate e ëmbël","amount":1,"unit":"copë","food_key":"sweet_potato"}]$s$::jsonb,
  array[
    $s$Qëroje pataten e ëmbël, prite në kubikë dhe ziej 12 minuta.$s$,
    $s$Shto tilapien sipër dhe gatuaje 6–8 minuta, deri sa të jetë gatuar plotësisht dhe të ndahet lehtë.$s$,
    $s$Kontrollo me gishta që s'ka mbetur asnjë kockë.$s$,
    $s$Bluaji me pak nga uji i zierjes deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Peshk në copa me patate të ëmbël të pjekur."}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kontrollo dy herë për kocka; peshku jepet gjithmonë i gatuar plotësisht.$s$,
  $s$Të rriturit e hanë tilapien me limon dhe sallatë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-orange', 'published', false, 1060, 'editor'
),
(
  $s$pure-shojze-me-kungull$s$, 'sq', $s$Pure shojzë me kungull$s$,
  $s$Shojzë e butë me kungull: peshku i parë që ndahet lehtë.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"fileto shojze pa kocka","amount":100,"unit":"g","food_key":"flounder"},{"name":"kungull","amount":200,"unit":"g","food_key":"butternut_squash"},{"name":"kopër","amount":1,"unit":"lugë çaji","food_key":"dill"}]$s$::jsonb,
  array[
    $s$Qëroje kungullin, prite në kubikë dhe ziej në avull 12 minuta.$s$,
    $s$Shto shojzën dhe gatuaje 6 minuta, deri sa të jetë gatuar plotësisht.$s$,
    $s$Kontrollo për kocka, shto koprën e grirë imët dhe bluaji deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Peshk në copa me kungull të pjekur."}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'protein', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kontrollo dy herë për kocka; peshku jepet gjithmonë i gatuar plotësisht.$s$,
  $s$Të rriturit e hanë shojzën në furrë me limon.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-yellow', 'published', false, 1070, 'editor'
),
(
  $s$qull-amaranthi-me-dardhe$s$, 'sq', $s$Qull amaranthi me dardhë$s$,
  $s$Amaranth i zier si qull, me dardhë të shtypur: mëngjes i butë pa gluten.$s$,
  6, 24, 'pure', array['puree']::text[], array['breakfast']::text[], 5, 25,
  $s$3 porcione bebe$s$, 2,
  $s$[{"name":"amaranth","amount":50,"unit":"g","food_key":"amaranth"},{"name":"dardhë e pjekur","amount":1,"unit":"copë","food_key":"pear"},{"name":"ujë","amount":250,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Shpëlaje amaranthin dhe ziej në ujë me zjarr të ulët 20–25 minuta, duke e përzier, deri sa të trashet.$s$,
    $s$Qëroje dardhën, griji ose shtype dhe përzieje me qullin.$s$,
    $s$Bluaje nëse bebi do qull krejt të lëmuar.$s$
  ]::text[],
  $s${"6-8":"Qull i lëmuar, me lugë.","9-11":"Qull i trashë me dardhë të shtypur.","12+":"Qull me fruta në copa."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Qull i butë, pa topa.$s$,
  $s$Të rriturit e hanë me qumësht, arra dhe fruta.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-yellow', 'published', false, 1080, 'editor'
),
(
  $s$qull-tefi-me-banane$s$, 'sq', $s$Qull tefi me banane$s$,
  $s$Tef i zier me banane: qull i butë me hekur, pa gluten.$s$,
  6, 24, 'pure', array['puree']::text[], array['breakfast']::text[], 5, 15,
  $s$2 porcione bebe$s$, 2,
  $s$[{"name":"tef","amount":40,"unit":"g","food_key":"teff"},{"name":"banane e pjekur","amount":1,"unit":"copë","food_key":"banana"},{"name":"ujë","amount":250,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Ziej tefin në ujë me zjarr të ulët 15 minuta, duke e përzier shpesh.$s$,
    $s$Shtype bananen dhe përzieje me qullin.$s$,
    $s$Lëre të ftohet pak para se ta japësh.$s$
  ]::text[],
  $s${"6-8":"Qull i lëmuar, me lugë.","9-11":"Qull i trashë me banane.","12+":"Qull me fruta dhe pak kos."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'iron']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Qull i butë dhe i ngrohtë, jo i nxehtë.$s$,
  $s$Të rriturit e hanë me qumësht dhe kakao.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-brown', 'published', false, 1090, 'editor'
),
(
  $s$pure-gjethe-panxhari-me-patate$s$, 'sq', $s$Pure gjethe panxhari me patate$s$,
  $s$Gjethet e panxharit, që zakonisht hidhen, me patate: pure e gjelbër dhe e butë.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"gjethe panxhari","amount":80,"unit":"g","food_key":"beet_greens"},{"name":"patate","amount":2,"unit":"copë","food_key":"potato"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Lani mirë gjethet dhe hiqni kërcellin e trashë.$s$,
    $s$Ziej pataten e prerë 15 minuta, shto gjethet dhe ziej edhe 4 minuta.$s$,
    $s$Bluaji me vajin e ullirit dhe pak ujë zierjeje deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Pure si anësore, ose me vezë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Gjethet bluhen mirë, pa fije.$s$,
  $s$Të rriturit i hanë gjethet të kaurdisura me hudhër.$s$,
  array['summer', 'autumn']::text[], false, 'bowl-green', 'published', false, 1100, 'editor'
),
(
  $s$pure-hithra-me-patate$s$, 'sq', $s$Pure hithra me patate$s$,
  $s$Hithra të reja pranverore me patate: pure e gjelbër me shije të butë.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 15, 20,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"hithra të reja (vetëm gjethet)","amount":60,"unit":"g","food_key":"nettles"},{"name":"patate","amount":2,"unit":"copë","food_key":"potato"},{"name":"qepë e njomë","amount":1,"unit":"copë","food_key":"spring_onion"}]$s$::jsonb,
  array[
    $s$Me doreza, lani gjethet e hithrës dhe hiqni kërcellin.$s$,
    $s$Ziej pataten dhe qepën e njomë 15 minuta, shto hithrat dhe ziej edhe 5 minuta: pas zierjes nuk djegin më.$s$,
    $s$Bluaji me pak ujë zierjeje deri sa të bëhet pure e lëmuar.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Pure ose supë me bukë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'calcium', 'iron']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Hithrat jepen vetëm të ziera mirë dhe të bluara.$s$,
  $s$Të rriturit e bëjnë supë hithrash me vezë.$s$,
  array['spring']::text[], true, 'bowl-green', 'published', false, 1110, 'editor'
),
(
  $s$pure-lepuri-me-karote$s$, 'sq', $s$Pure lepuri me karotë$s$,
  $s$Mish lepuri i butë me karotë: pure me proteina dhe hekur.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 15, 50,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"mish lepuri pa kocka","amount":120,"unit":"g","food_key":"rabbit"},{"name":"karotë","amount":2,"unit":"copë","food_key":"carrot"},{"name":"patate","amount":1,"unit":"copë","food_key":"potato"}]$s$::jsonb,
  array[
    $s$Ziej mishin në ujë me zjarr të ulët 35 minuta.$s$,
    $s$Shto karotat dhe pataten e prera, ziej edhe 15 minuta, deri sa mishi të jetë gatuar plotësisht dhe të shpërbëhet.$s$,
    $s$Kontrollo me gishta për kocka të vogla.$s$,
    $s$Bluaji me lëngun e zierjes deri sa të bëhet pure e lëmuar.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur, me copa shumë të vogla mishi.","12+":"Mish i grirë me perime."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Mishi i lepurit ka kocka të vogla: kontrolloje mirë para se ta bluash.$s$,
  $s$Të rriturit e hanë lepurin në tavë me perime.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-brown', 'published', false, 1120, 'editor'
),
(
  $s$pure-vici-me-rutabage$s$, 'sq', $s$Pure viçi me rutabagë$s$,
  $s$Mish viçi i grirë me rutabagë dhe patate: pure me hekur.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 25,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"mish viçi i grirë","amount":100,"unit":"g","food_key":"veal"},{"name":"rutabagë","amount":150,"unit":"g","food_key":"rutabaga"},{"name":"patate","amount":1,"unit":"copë","food_key":"potato"}]$s$::jsonb,
  array[
    $s$Qëroje rutabagën dhe pataten, prite në kubikë dhe ziej 15 minuta.$s$,
    $s$Gatuaje mishin në pak ujë, duke e thyer me lugë, deri sa të jetë gatuar plotësisht, pa pjesë rozë.$s$,
    $s$Bluaji bashkë me lëngun deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Mish i grirë me perime në copa."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'protein', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Mishi bluhet krejt; asnjë copë e fortë.$s$,
  $s$Të rriturit e bëjnë me qofte dhe pure rutabage.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-brown', 'published', false, 1130, 'editor'
),
(
  $s$pure-fasule-mung-me-oriz$s$, 'sq', $s$Pure fasule mung me oriz$s$,
  $s$Fasule mung dhe oriz të ziera bashkë: pure e butë si khichdi, pa erëza të forta.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 35,
  $s$5 porcione bebe$s$, 3,
  $s$[{"name":"fasule mung të njomura","amount":60,"unit":"g","food_key":"mung_beans"},{"name":"oriz","amount":40,"unit":"g","food_key":"rice"},{"name":"shafran i Indisë","amount":0.25,"unit":"lugë çaji","food_key":"turmeric","optional":true},{"name":"karotë","amount":1,"unit":"copë","food_key":"carrot"}]$s$::jsonb,
  array[
    $s$Njomi fasulet 4 orë dhe shpëlaji.$s$,
    $s$Ziej fasulet, orizin dhe karotën e prerë në 600 ml ujë për 30–35 minuta, deri sa të shpërbëhen.$s$,
    $s$Shto shafranin e Indisë dhe bluaje deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E trashë, e shtypur lehtë.","12+":"Si gjellë me lugë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Pure e lëmuar, pa fasule të plota.$s$,
  $s$Të rriturit shtojnë xhenxhefil, qimnon dhe pak gjalpë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-yellow', 'published', false, 1140, 'editor'
),
(
  $s$pure-kajote-me-kungulleshke$s$, 'sq', $s$Pure kajote me kungulleshkë$s$,
  $s$Kajotë dhe kungulleshkë të ziera në avull: pure e lehtë e verës.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 15,
  $s$3 porcione bebe$s$, 2,
  $s$[{"name":"kajotë","amount":1,"unit":"copë","food_key":"chayote"},{"name":"kungulleshkë","amount":1,"unit":"copë","food_key":"zucchini"},{"name":"borzilok","amount":2,"unit":"lugë çaji","food_key":"basil"}]$s$::jsonb,
  array[
    $s$Qëroje kajotën, hiq farën në mes dhe prite në kubikë.$s$,
    $s$Gatuaji kajotën dhe kungulleshkën në avull 12–15 minuta.$s$,
    $s$Bluaji me borzilokun e grirë imët deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Perime në copa të buta."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Pure e lëmuar.$s$,
  $s$Të rriturit e hanë kajotën të kaurdisur me hudhër.$s$,
  array['summer']::text[], false, 'bowl-green', 'published', false, 1150, 'editor'
),
(
  $s$pure-bathe-me-mender$s$, 'sq', $s$Pure bathë me mendër$s$,
  $s$Bathë të qëruara me patate dhe pak mendër: pure e gjelbër e pranverës.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 20, 15,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"bathë të freskëta ose të ngrira","amount":120,"unit":"g","food_key":"fava_beans"},{"name":"patate","amount":1,"unit":"copë","food_key":"potato"},{"name":"mendër e freskët","amount":1,"unit":"lugë çaji","food_key":"mint"}]$s$::jsonb,
  array[
    $s$Nëse në familje ka favizëm (mungesë e G6PD), pyet mjekun para se t'ia japësh bathë.$s$,
    $s$Ziej bathët 5 minuta, ftohi dhe hiq lëkurën e hollë të secilës.$s$,
    $s$Ziej pataten e prerë 12 minuta, shto bathët e qëruara për 3 minuta.$s$,
    $s$Bluaji me mendrën e grirë imët deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Pure e lyer mbi bukë të thekur."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'protein', 'iron']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Bathët qërohen dhe bluhen; asnjë kokërr e plotë.$s$,
  $s$Të rriturit e bëjnë pure bathësh me limon, hudhër dhe vaj ulliri.$s$,
  array['spring']::text[], false, 'bowl-green', 'published', false, 1160, 'editor'
),
(
  $s$pure-taro-me-kungull$s$, 'sq', $s$Pure taro me kungull$s$,
  $s$Taro e zier mirë me kungull: pure e butë dhe kremoze.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 15, 25,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"taro","amount":150,"unit":"g","food_key":"taro"},{"name":"kungull","amount":150,"unit":"g","food_key":"butternut_squash"}]$s$::jsonb,
  array[
    $s$Qëroje taron me doreza dhe prite në kubikë.$s$,
    $s$Ziej taron 20–25 minuta, deri sa të jetë krejt e butë; shto kungullin pas 10 minutash.$s$,
    $s$Bluaji me pak ujë zierjeje deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Copa të buta të ziera."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Taroja jepet vetëm e gatuar mirë, kurrë e gjallë.$s$,
  $s$Të rriturit e hanë taron të pjekur pas zierjes.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-orange', 'published', false, 1170, 'editor'
),
(
  $s$plantain-i-pjekur-me-avokado$s$, 'sq', $s$Plantain i pjekur me avokado$s$,
  $s$Banane gatimi e pjekur dhe avokado e shtypur: vakt i butë me energji.$s$,
  6, 24, 'mashed', array['puree', 'blw']::text[], array['breakfast', 'snack']::text[], 5, 25,
  $s$3 porcione bebe$s$, 2,
  $s$[{"name":"banane gatimi (plantain) e pjekur","amount":1,"unit":"copë","food_key":"plantain"},{"name":"avokado e pjekur","amount":0.5,"unit":"copë","food_key":"avocado"}]$s$::jsonb,
  array[
    $s$Piqe plantain-in me lëkurë në 200 °C për 20–25 minuta, deri sa të jetë krejt i butë.$s$,
    $s$Qëroje dhe shtype me avokadon me pirun.$s$,
    $s$Për bebet që hanë vetë, prit plantain-in në shirita sa gishti.$s$
  ]::text[],
  $s${"6-8":"E shtypur, ose shirita të butë sa gishti.","9-11":"Copa të buta, ose e shtypur.","12+":"Copa ose feta, me avokado."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'fiber']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Plantain-i hahet vetëm i gatuar dhe i butë.$s$,
  $s$Të rriturit e hanë plantain-in e pjekur me fasule.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-yellow', 'published', false, 1180, 'editor'
),
(
  $s$pjeper-i-bardhe-me-kos$s$, 'sq', $s$Pjepër i bardhë me kos$s$,
  $s$Pjepër i ëmbël i shtypur në kos: rostiçeri e freskët e verës.$s$,
  6, 36, 'mashed', array['puree', 'blw']::text[], array['snack']::text[], 5, 0,
  $s$2 porcione bebe$s$, 2,
  $s$[{"name":"pjepër i bardhë i pjekur","amount":150,"unit":"g","food_key":"honeydew"},{"name":"kos i plotë natyral","amount":100,"unit":"g","food_key":"yogurt"}]$s$::jsonb,
  array[
    $s$Laje lëvozhgën e pjeprit para se ta presësh.$s$,
    $s$Hiq lëkurën dhe farat, shtype tulin me pirun.$s$,
    $s$Përzieje me kosin, ose jepe pjeprin në shirita të gjerë pranë kosit.$s$
  ]::text[],
  $s${"6-8":"E shtypur në kos, ose shirita të gjerë sa gishti.","9-11":"Copa të vogla me kos.","12+":"Copa pjepri me kos."}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'calcium', 'protein']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Pjepri jepet i pjekur dhe i butë; shiritat të gjerë, jo kubikë të vegjël të fortë.$s$,
  $s$Të rriturit e hanë me kos grek dhe mendër.$s$,
  array['summer']::text[], false, 'bowl-white', 'published', false, 1190, 'editor'
),
(
  $s$pure-haddock-me-brokoli$s$, 'sq', $s$Pure haddock me brokoli$s$,
  $s$Peshk haddock me brokoli dhe patate: pure e butë me proteina.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"fileto haddock pa kocka","amount":100,"unit":"g","food_key":"haddock"},{"name":"brokoli","amount":80,"unit":"g","food_key":"broccoli"},{"name":"patate","amount":1,"unit":"copë","food_key":"potato"}]$s$::jsonb,
  array[
    $s$Ziej pataten e prerë 10 minuta.$s$,
    $s$Shto brokolin dhe peshkun sipër, gatuaji 7–8 minuta, deri sa peshku të jetë gatuar plotësisht.$s$,
    $s$Kontrollo për kocka dhe bluaji deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Peshk në copa me perime."}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'vitamin_c', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kontrollo dy herë për kocka; peshku jepet gjithmonë i gatuar plotësisht.$s$,
  $s$Të rriturit e hanë haddock-un në furrë me patate.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-green', 'published', false, 1200, 'editor'
),
(
  $s$qull-orizi-integral-me-dardhe$s$, 'sq', $s$Qull orizi integral me dardhë$s$,
  $s$Oriz integral i zier shumë butë me dardhë: qull i ngrohtë me fibra.$s$,
  6, 24, 'pure', array['puree']::text[], array['breakfast']::text[], 5, 45,
  $s$4 porcione bebe$s$, 2,
  $s$[{"name":"oriz integral","amount":60,"unit":"g","food_key":"brown_rice"},{"name":"dardhë","amount":1,"unit":"copë","food_key":"pear"},{"name":"ujë","amount":500,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Shpëlaje orizin dhe ziej në ujë me zjarr të ulët 40–45 minuta, deri sa të çahet.$s$,
    $s$Shto dardhën e grirë në 5 minutat e fundit.$s$,
    $s$Bluaje me pak ujë deri sa të bëhet qull i lëmuar.$s$
  ]::text[],
  $s${"6-8":"Qull i lëmuar, me lugë.","9-11":"Qull më i trashë.","12+":"Oriz me fruta, me lugë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Qull i butë, pa kokrra të forta.$s$,
  $s$Të rriturit e hanë si pudding orizi me kanellë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-white', 'published', false, 1210, 'editor'
),
(
  $s$pure-merluci-te-vogel-me-patate-dhe-trumze$s$, 'sq', $s$Pure merluci të vogël me patate dhe trumzë$s$,
  $s$Peshk i bardhë me patate dhe pak trumzë: pure e butë me aromë.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"fileto merluci të vogël (whiting) pa kocka","amount":100,"unit":"g","food_key":"whiting"},{"name":"patate","amount":2,"unit":"copë","food_key":"potato"},{"name":"trumzë e freskët","amount":1,"unit":"lugë çaji","food_key":"thyme"}]$s$::jsonb,
  array[
    $s$Ziej patatet e prera 12 minuta.$s$,
    $s$Shto peshkun dhe gjethet e trumzës, gatuaje 6 minuta deri sa të jetë gatuar plotësisht.$s$,
    $s$Kontrollo për kocka të vogla dhe bluaji deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Peshk në copa me patate."}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kontrollo dy herë për kocka; peshku jepet gjithmonë i gatuar plotësisht.$s$,
  $s$Të rriturit e hanë me patate të pjekura dhe limon.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-white', 'published', false, 1220, 'editor'
),
(
  $s$pure-melci-vici-me-patate-te-embel$s$, 'sq', $s$Pure mëlçi viçi me patate të ëmbël$s$,
  $s$Pak mëlçi viçi me patate të ëmbël: pure me shumë hekur, një herë në javë.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"mëlçi viçi","amount":40,"unit":"g","food_key":"beef_liver"},{"name":"patate e ëmbël","amount":1,"unit":"copë","food_key":"sweet_potato"},{"name":"qepë e vogël","amount":0.5,"unit":"copë","food_key":"onion"}]$s$::jsonb,
  array[
    $s$Ziej pataten e ëmbël dhe qepën 12 minuta.$s$,
    $s$Prite mëlçinë në copa të vogla dhe gatuaje në ujë 6–8 minuta, deri sa të jetë gatuar plotësisht, pa pjesë rozë.$s$,
    $s$Bluaji bashkë deri sa të bëhet pure e lëmuar.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Mëlçi e grirë me pure."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'vitamin_c', 'protein']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Mëlçia bluhet krejt. Mos e jep më shumë se një herë në javë, për shkak të vitaminës A.$s$,
  $s$Të rriturit e hanë mëlçinë me qepë të kaurdisur.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-brown', 'published', false, 1230, 'editor'
),
(
  $s$qull-tershere-me-fiq-te-thate$s$, 'sq', $s$Qull tërshëre me fiq të thatë$s$,
  $s$Tërshërë e zier me fiq të thatë të zbutur: qull i ëmbël pa sheqer të shtuar.$s$,
  6, 24, 'pure', array['puree']::text[], array['breakfast']::text[], 10, 10,
  $s$2 porcione bebe$s$, 2,
  $s$[{"name":"tërshërë e imët","amount":40,"unit":"g","food_key":"oats"},{"name":"fiq të thatë","amount":2,"unit":"copë","food_key":"dried_figs"},{"name":"ujë","amount":250,"unit":"ml","food_key":null}]$s$::jsonb,
  array[
    $s$Njomi fiqtë në ujë të nxehtë 10 minuta, hiq bishtin dhe griji shumë imët ose bluaji.$s$,
    $s$Ziej tërshërën në ujë 5–7 minuta, duke e përzier.$s$,
    $s$Shto fiqtë e bluar dhe përzieje mirë.$s$
  ]::text[],
  $s${"6-8":"Qull i lëmuar, me lugë.","9-11":"Qull i trashë.","12+":"Qull me fruta të freskëta."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'egg_free', 'nut_free']::text[], array['fiber', 'iron']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Fiqtë bluhen krejt, se ngjiten në qiellzë.$s$,
  $s$Të rriturit e hanë me qumësht dhe arra të grira.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-brown', 'published', false, 1240, 'editor'
),
(
  $s$pure-fasule-adzuki-me-kungull$s$, 'sq', $s$Pure fasule adzuki me kungull$s$,
  $s$Fasule adzuki me kungull: pure e ëmbël natyrshëm me hekur dhe fibra.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 60,
  $s$5 porcione bebe$s$, 3,
  $s$[{"name":"fasule adzuki të njomura","amount":70,"unit":"g","food_key":"adzuki_beans"},{"name":"kungull","amount":200,"unit":"g","food_key":"butternut_squash"}]$s$::jsonb,
  array[
    $s$Njomi fasulet një natë dhe shpëlaji.$s$,
    $s$Ziej fasulet 45 minuta, shto kungullin e prerë dhe ziej edhe 15 minuta, deri sa fasulet të shtypen me gishta.$s$,
    $s$Bluaji me ujë zierjeje deri sa të bëhet pure e lëmuar.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Gjellë me oriz."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'protein', 'iron']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Fasulet bluhen krejt; asnjë kokërr e plotë.$s$,
  $s$Të rriturit e hanë si gjellë me oriz dhe xhenxhefil.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-red', 'published', false, 1250, 'editor'
),
(
  $s$pure-kerpudha-me-patate$s$, 'sq', $s$Pure kërpudha me patate$s$,
  $s$Kërpudha të gatuara mirë me patate: pure e butë me shije të thellë.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"kërpudha pleurotus","amount":80,"unit":"g","food_key":"oyster_mushrooms"},{"name":"patate","amount":2,"unit":"copë","food_key":"potato"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"},{"name":"trumzë","amount":0.5,"unit":"lugë çaji","food_key":"thyme","optional":true}]$s$::jsonb,
  array[
    $s$Ziej patatet e prera 15 minuta.$s$,
    $s$Grij kërpudhat imët dhe gatuaji në vajin e ullirit me pak ujë 8 minuta, deri sa të zbuten mirë.$s$,
    $s$Bluaji me patatet dhe pak trumzë deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Pure ose kërpudha të grira me oriz."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array[]::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Kërpudhat jepen gjithmonë të gatuara dhe të bluara.$s$,
  $s$Të rriturit i hanë kërpudhat të pjekura me hudhër.$s$,
  array['autumn']::text[], false, 'bowl-brown', 'published', false, 1260, 'editor'
),
(
  $s$pure-boronica-te-kuqe-me-molle$s$, 'sq', $s$Pure boronica të kuqe me mollë$s$,
  $s$Boronica të kuqe të gatuara me mollë: pure e thartë-ëmbël pa sheqer.$s$,
  6, 24, 'pure', array['puree']::text[], array['breakfast', 'snack']::text[], 5, 15,
  $s$4 porcione bebe$s$, 2,
  $s$[{"name":"boronica të kuqe të freskëta","amount":60,"unit":"g","food_key":"cranberries"},{"name":"mollë","amount":2,"unit":"copë","food_key":"apple"}]$s$::jsonb,
  array[
    $s$Qëroji mollët dhe prite në copa.$s$,
    $s$Ziej mollët dhe boronicat me pak ujë 12–15 minuta, deri sa boronicat të çahen.$s$,
    $s$Bluaji dhe kaloji në sitë që të hiqen lëkurat.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"Mbi qull ose kos.","12+":"Si salcë mbi kos, petulla ose mish."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'fiber']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Boronicat gatuhen dhe bluhen; asnjë kokërr e plotë.$s$,
  $s$Të rriturit e përdorin si salcë pranë gjelit të detit.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-red', 'published', false, 1270, 'editor'
),
(
  $s$pure-pollock-me-bizele$s$, 'sq', $s$Pure pollock me bizele$s$,
  $s$Peshk pollock me bizele dhe patate: pure e gjelbër me proteina.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"fileto pollock pa kocka","amount":100,"unit":"g","food_key":"pollock"},{"name":"bizele","amount":80,"unit":"g","food_key":"peas"},{"name":"patate","amount":1,"unit":"copë","food_key":"potato"}]$s$::jsonb,
  array[
    $s$Ziej pataten e prerë 10 minuta.$s$,
    $s$Shto bizelet dhe peshkun, gatuaji 7 minuta deri sa peshku të jetë gatuar plotësisht.$s$,
    $s$Kontrollo për kocka dhe bluaji deri sa të bëhet pure e lëmuar.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Peshk në copa me bizele të shtypura."}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Bizelet bluhen ose shtypen; kontrollo dy herë për kocka.$s$,
  $s$Të rriturit e bëjnë peshk me bizele dhe patate të skuqura në furrë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-green', 'published', false, 1280, 'editor'
),
(
  $s$pure-rose-me-molle-dhe-patate$s$, 'sq', $s$Pure rose me mollë dhe patate$s$,
  $s$Mish rose pa lëkurë me mollë dhe patate: pure e butë me hekur.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 15, 35,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"gjoks rose pa lëkurë","amount":100,"unit":"g","food_key":"duck"},{"name":"mollë","amount":1,"unit":"copë","food_key":"apple"},{"name":"patate","amount":1,"unit":"copë","food_key":"potato"}]$s$::jsonb,
  array[
    $s$Hiq lëkurën dhe yndyrën e rosës, prite në kubikë.$s$,
    $s$Ziej mishin 20 minuta, shto mollën dhe pataten e prera dhe ziej edhe 12 minuta, deri sa mishi të jetë gatuar plotësisht.$s$,
    $s$Bluaji me lëngun deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur, me mish shumë të grirë.","12+":"Mish i grirë me mollë të pjekur."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Mishi bluhet krejt; pa lëkurë e pa yndyrë.$s$,
  $s$Të rriturit e hanë rosën e pjekur me salcë molle.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-brown', 'published', false, 1290, 'editor'
),
(
  $s$pure-daikon-me-karote$s$, 'sq', $s$Pure daikon me karotë$s$,
  $s$Rrepë daikon e zier me karotë: pure e butë me shije të ëmbël.$s$,
  6, 24, 'pure', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$3 porcione bebe$s$, 2,
  $s$[{"name":"rrepë daikon","amount":150,"unit":"g","food_key":"daikon"},{"name":"karotë","amount":2,"unit":"copë","food_key":"carrot"}]$s$::jsonb,
  array[
    $s$Qëroje daikon-in dhe karotat, prite në rrathë.$s$,
    $s$Ziej 18–20 minuta, deri sa të shtypen lehtë.$s$,
    $s$Bluaji me pak ujë zierjeje deri sa të bëhet pure.$s$
  ]::text[],
  $s${"6-8":"Pure e lëmuar, me lugë.","9-11":"E shtypur me pirun.","12+":"Copa të buta të ziera."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'fiber']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Rrepa dhe karota gatuhen deri sa të shtypen me gishta.$s$,
  $s$Të rriturit e hanë daikon-in në supë me mish.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-orange', 'published', false, 1300, 'editor'
),
(
  $s$qofte-tilapie-me-patate-dhe-koper$s$, 'sq', $s$Qofte tilapie me patate dhe kopër$s$,
  $s$Qofte të buta peshku me patate, në furrë: për t'i mbajtur vetë në dorë.$s$,
  9, 60, 'finger', array['blw']::text[], array['lunch', 'dinner']::text[], 15, 25,
  $s$10 qofte të vogla$s$, 2,
  $s$[{"name":"fileto tilapie pa kocka","amount":150,"unit":"g","food_key":"tilapia"},{"name":"patate e zier","amount":2,"unit":"copë","food_key":"potato"},{"name":"kopër","amount":1,"unit":"lugë gjelle","food_key":"dill"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"}]$s$::jsonb,
  array[
    $s$Gatuaje tilapien në avull 8 minuta, deri sa të jetë gatuar plotësisht; kontrollo për kocka.$s$,
    $s$Shtype peshkun me patatet, koprën e grirë dhe vezën e rrahur.$s$,
    $s$Formo qofte të vogla e të sheshta dhe piqi në 190 °C për 15 minuta, deri sa veza të jetë gatuar plotësisht.$s$
  ]::text[],
  $s${"9-11":"Qofte të sheshta, të prera në shirita.","12+":"Qofte të plota me kos."}$s$::jsonb,
  array['egg', 'fish']::text[], array['dairy_free', 'gluten_free', 'nut_free']::text[], array['protein', 'vitamin_c', 'iron']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Qofte të buta brenda; kontrollo dy herë për kocka.$s$,
  $s$Të rriturit i hanë me sallatë dhe salcë kosi me hudhër.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-yellow', 'published', false, 1310, 'editor'
),
(
  $s$shkopinj-plantain-ne-furre$s$, 'sq', $s$Shkopinj plantain në furrë$s$,
  $s$Banane gatimi e pjekur në shkopinj: ushqim dore i ëmbël dhe i butë.$s$,
  9, 60, 'finger', array['blw']::text[], array['snack']::text[], 5, 25,
  $s$12 shkopinj$s$, 2,
  $s$[{"name":"banane gatimi (plantain) shumë e pjekur","amount":1,"unit":"copë","food_key":"plantain"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"},{"name":"kanellë","amount":0.25,"unit":"lugë çaji","food_key":"cinnamon","optional":true}]$s$::jsonb,
  array[
    $s$Qëroje plantain-in dhe prite në shkopinj sa gishti.$s$,
    $s$Lyeji me vaj ulliri dhe pak kanellë.$s$,
    $s$Piqi në 200 °C për 20–25 minuta, duke i kthyer një herë, deri sa të jenë të buta brenda.$s$
  ]::text[],
  $s${"9-11":"Shkopinj të butë sa gishti.","12+":"Shkopinj ose feta."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Duhet të shtypen lehtë mes gishtave; jo të fortë e krokantë.$s$,
  $s$Të rriturit i hanë me fasule të zeza dhe oriz.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-yellow', 'published', false, 1320, 'editor'
),
(
  $s$petulla-amaranthi-me-banane$s$, 'sq', $s$Petulla amaranthi me banane$s$,
  $s$Petulla të buta me miell amaranthi dhe banane, pa sheqer.$s$,
  9, 60, 'finger', array['blw']::text[], array['breakfast', 'snack']::text[], 10, 15,
  $s$10 petulla të vogla$s$, 2,
  $s$[{"name":"banane e pjekur","amount":1,"unit":"copë","food_key":"banana"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"},{"name":"amaranth i bluar (miell)","amount":40,"unit":"g","food_key":"amaranth"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Shtype bananen, shto vezën dhe miellin e amaranthit dhe përziej mirë.$s$,
    $s$Hidh lugë të vogla brumi në tigan me pak vaj.$s$,
    $s$Piqi 2–3 minuta nga çdo anë, deri sa veza të jetë gatuar plotësisht brenda.$s$
  ]::text[],
  $s${"9-11":"Petulla të vogla, të prera në shirita.","12+":"Petulla të plota, me kos ose fruta."}$s$::jsonb,
  array['egg']::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'nut_free']::text[], array['iron', 'fiber', 'protein']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Petullat duhet të jenë të buta brenda.$s$,
  $s$Të rriturit i hanë me kos grek dhe fruta pylli.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-yellow', 'published', false, 1330, 'editor'
),
(
  $s$tempeh-ne-avull-me-perime$s$, 'sq', $s$Tempeh në avull me perime$s$,
  $s$Tempeh i butë i grirë me karotë dhe brokoli: vakt vegjetarian me proteina.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 15,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"tempeh","amount":80,"unit":"g","food_key":"tempeh"},{"name":"karotë","amount":1,"unit":"copë","food_key":"carrot"},{"name":"brokoli","amount":80,"unit":"g","food_key":"broccoli"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Prite tempeh-un në kubikë dhe gatuaje në avull 10 minuta, që të zbutet.$s$,
    $s$Gatuaji karotën dhe brokolin në avull 12 minuta.$s$,
    $s$Grij tempeh-un imët ose shtype, përziej me perimet dhe vajin e ullirit.$s$
  ]::text[],
  $s${"9-11":"I grirë imët me perime të shtypura, ose kubikë të butë.","12+":"Kubikë tempeh me perime."}$s$::jsonb,
  array['soy']::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'protein', 'iron']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Tempeh-u grihet imët për të vegjlit; perimet të buta.$s$,
  $s$Të rriturit e kaurdisin tempeh-un me salcë soje dhe xhenxhefil.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-green', 'published', false, 1340, 'editor'
),
(
  $s$oriz-me-bok-choy-dhe-pule$s$, 'sq', $s$Oriz me bok choy dhe pulë$s$,
  $s$Oriz i butë me pulë të grirë dhe bok choy: gjellë e plotë e lehtë.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 25,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"oriz","amount":60,"unit":"g","food_key":"rice"},{"name":"gjoks pule","amount":100,"unit":"g","food_key":"chicken"},{"name":"bok choy","amount":1,"unit":"copë","food_key":"bok_choy"},{"name":"xhenxhefil i grirë","amount":0.25,"unit":"lugë çaji","food_key":"ginger","optional":true}]$s$::jsonb,
  array[
    $s$Ziej orizin 18 minuta deri sa të jetë shumë i butë.$s$,
    $s$Gatuaje pulën në ujë 15 minuta, deri sa të jetë gatuar plotësisht, pastaj grije imët.$s$,
    $s$Grij bok choy-n imët dhe gatuaje në lëngun e pulës 4 minuta.$s$,
    $s$Përziej të gjitha me pak xhenxhefil.$s$
  ]::text[],
  $s${"9-11":"Oriz i butë me pulë të grirë imët.","12+":"Si te familja, me pulë në copa të vogla."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Pula grihet imët; bok choy pa kërcell të fortë.$s$,
  $s$Të rriturit shtojnë salcë soje dhe qepë të njomë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-green', 'published', false, 1350, 'editor'
),
(
  $s$makarona-integrale-me-salce-kungulli$s$, 'sq', $s$Makarona integrale me salcë kungulli$s$,
  $s$Makarona integrale me salcë kungulli dhe parmixhani.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"makarona integrale të vogla","amount":80,"unit":"g","food_key":"whole_wheat_pasta"},{"name":"kungull","amount":200,"unit":"g","food_key":"butternut_squash"},{"name":"parmixhan i grirë","amount":1,"unit":"lugë gjelle","food_key":"parmesan"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Ziej kungullin e prerë 12 minuta dhe bluaje me vajin e ullirit.$s$,
    $s$Ziej makaronat deri sa të jenë krejt të buta.$s$,
    $s$Përziej makaronat me salcën dhe spërkat pak parmixhan.$s$
  ]::text[],
  $s${"9-11":"Makarona të buta të shtypura pak, me salcë.","12+":"Makarona me salcë, me lugë ose dorë."}$s$::jsonb,
  array['milk', 'wheat']::text[], array['vegetarian', 'egg_free', 'nut_free']::text[], array['fiber', 'protein', 'iron']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Makaronat zihen derisa të jenë të buta; parmixhani vetëm një majë.$s$,
  $s$Të rriturit shtojnë sherebelë dhe më shumë parmixhan.$s$,
  array['autumn', 'winter']::text[], false, 'plate-orange', 'published', false, 1360, 'editor'
),
(
  $s$byrek-i-bute-me-hithra-dhe-gjize$s$, 'sq', $s$Byrek i butë me hithra dhe gjizë$s$,
  $s$Byrek i butë me hithra të ziera dhe gjizë, si në shtëpi.$s$,
  9, 60, 'finger', array['blw']::text[], array['lunch', 'dinner']::text[], 30, 40,
  $s$1 tavë e vogël$s$, 4,
  $s$[{"name":"hithra të reja","amount":150,"unit":"g","food_key":"nettles"},{"name":"gjizë","amount":150,"unit":"g","food_key":"gjize"},{"name":"vezë","amount":2,"unit":"copë","food_key":"egg"},{"name":"peta","amount":6,"unit":"copë","food_key":"filo"},{"name":"vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Me doreza, lani hithrat, ziej 5 minuta, kulloji dhe griji imët.$s$,
    $s$Përziej hithrat me gjizën dhe vezët e rrahura.$s$,
    $s$Shtro petat të lyera me vaj, me mbushjen mes tyre.$s$,
    $s$Piqe në 180 °C për 35–40 minuta, deri sa vezët të jenë gatuar plotësisht dhe byreku të jetë i artë.$s$
  ]::text[],
  $s${"9-11":"Copa të buta nga mesi, pa cepat krokantë.","12+":"Copa byreku me kos."}$s$::jsonb,
  array['egg', 'milk', 'wheat']::text[], array['vegetarian', 'nut_free']::text[], array['calcium', 'iron', 'protein']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Hiq cepat e fortë të petës për të vegjlit.$s$,
  $s$Të rriturit e hanë me kos dhe djathë.$s$,
  array['spring']::text[], true, 'plate-green', 'published', false, 1370, 'editor'
),
(
  $s$omelete-me-veze-shkurte-dhe-spinaq$s$, 'sq', $s$Omëletë me vezë shkurte dhe spinaq$s$,
  $s$Omëletë e butë me vezë shkurte dhe spinaq, e prerë në shirita.$s$,
  9, 60, 'finger', array['blw']::text[], array['breakfast', 'snack']::text[], 10, 10,
  $s$2 porcione bebe$s$, 2,
  $s$[{"name":"vezë shkurte","amount":6,"unit":"copë","food_key":"quail_eggs"},{"name":"spinaq","amount":40,"unit":"g","food_key":"spinach"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Gatuaje spinaqin në avull 2 minuta dhe grije imët.$s$,
    $s$Rrihi vezët dhe përziej me spinaqin.$s$,
    $s$Gatuaje në tigan me zjarr të ulët, të mbuluar, 4–5 minuta, deri sa veza të jetë gatuar plotësisht.$s$
  ]::text[],
  $s${"9-11":"Shirita omëlete sa gishti.","12+":"Copa omëlete, ose në bukë."}$s$::jsonb,
  array['egg']::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'nut_free']::text[], array['iron', 'protein', 'fiber']::text[], false,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Vezët e vogla nuk jepen kurrë të plota; këtu janë të rrahura në omëletë.$s$,
  $s$Të rriturit i hanë vezët e shkurtës të ziera mbi sallatë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-green', 'published', false, 1380, 'editor'
),
(
  $s$fasule-pinto-te-shtypura-me-avokado$s$, 'sq', $s$Fasule pinto të shtypura me avokado$s$,
  $s$Fasule pinto të shtypura me avokado: e lyer mbi bukë të thekur.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 0,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"fasule pinto të ziera (pa kripë)","amount":120,"unit":"g","food_key":"pinto_beans"},{"name":"avokado e pjekur","amount":0.5,"unit":"copë","food_key":"avocado"},{"name":"lëng limeti","amount":1,"unit":"lugë çaji","food_key":"lime"},{"name":"koriandër","amount":1,"unit":"lugë çaji","food_key":"cilantro","optional":true}]$s$::jsonb,
  array[
    $s$Shpëlaji fasulet e ziera dhe shtypi mirë me pirun.$s$,
    $s$Shto avokadon, lëngun e limetit dhe koriandrin e grirë imët dhe shtypi bashkë.$s$,
    $s$Lyeje hollë mbi bukë të thekur ose jepe me lugë.$s$
  ]::text[],
  $s${"9-11":"E shtypur, me lugë ose e lyer mbi bukë të thekur.","12+":"E lyer në tortilla ose bukë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'protein', 'iron']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Fasulet shtypen krejt; asnjë kokërr e plotë për të vegjlit.$s$,
  $s$Të rriturit e bëjnë burrito me oriz dhe djathë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-green', 'published', false, 1390, 'editor'
),
(
  $s$oriz-me-kerpudha-shiitake-dhe-bizele$s$, 'sq', $s$Oriz me kërpudha shiitake dhe bizele$s$,
  $s$Oriz i butë me kërpudha shiitake të grira dhe bizele.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 25,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"oriz","amount":70,"unit":"g","food_key":"rice"},{"name":"kërpudha shiitake","amount":60,"unit":"g","food_key":"shiitake"},{"name":"bizele","amount":60,"unit":"g","food_key":"peas"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Hiq bishtin e fortë të kërpudhave dhe griji imët.$s$,
    $s$Kaurdis kërpudhat në vaj me pak ujë 5 minuta.$s$,
    $s$Shto orizin dhe 300 ml ujë, ziej 15 minuta, shto bizelet dhe ziej edhe 5 minuta.$s$,
    $s$Shtype pak bizelet me pirun.$s$
  ]::text[],
  $s${"9-11":"Oriz i butë me bizele të shtypura.","12+":"Si rizoto, me lugë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Kërpudhat grihen imët dhe gatuhen mirë; bizelet shtypen.$s$,
  $s$Të rriturit shtojnë parmixhan dhe piper.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-brown', 'published', false, 1400, 'editor'
),
(
  $s$halibut-ne-furre-me-patate-te-embel$s$, 'sq', $s$Halibut në furrë me patate të ëmbël$s$,
  $s$Halibut i butë në furrë me shkopinj patate të ëmbël.$s$,
  9, 60, 'finger', array['blw']::text[], array['lunch', 'dinner']::text[], 10, 25,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"fileto halibuti pa kocka","amount":120,"unit":"g","food_key":"halibut"},{"name":"patate e ëmbël","amount":1,"unit":"copë","food_key":"sweet_potato"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"},{"name":"lëng limeti","amount":1,"unit":"lugë çaji","food_key":"lime"}]$s$::jsonb,
  array[
    $s$Prite pataten e ëmbël në shkopinj sa gishti, lyeji me vaj dhe piqi në 200 °C për 15 minuta.$s$,
    $s$Vendos peshkun në tavë, spërkat lëng limeti dhe piqe 10–12 minuta, deri sa të jetë gatuar plotësisht.$s$,
    $s$Ndaje peshkun me pirun dhe kontrollo për kocka.$s$
  ]::text[],
  $s${"9-11":"Copa peshku të ndara dhe shkopinj patateje të butë.","12+":"Peshk në copa me patate."}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kontrollo dy herë për kocka; peshku jepet gjithmonë i gatuar plotësisht. Halibut jo më shumë se një herë në javë.$s$,
  $s$Të rriturit e hanë me salcë kosi me kopër.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-orange', 'published', false, 1410, 'editor'
),
(
  $s$buke-integrale-me-gjalpe-bajameje-dhe-banane$s$, 'sq', $s$Bukë integrale me gjalpë bajameje dhe banane$s$,
  $s$Shirita buke të thekur me gjalpë bajameje të holluar dhe banane të shtypur.$s$,
  9, 60, 'finger', array['blw']::text[], array['breakfast', 'snack']::text[], 5, 3,
  $s$2 porcione bebe$s$, 2,
  $s$[{"name":"bukë integrale","amount":1,"unit":"copë","food_key":"whole_wheat_bread"},{"name":"gjalpë bajameje","amount":1,"unit":"lugë çaji","food_key":"almond_butter"},{"name":"banane e pjekur","amount":0.5,"unit":"copë","food_key":"banana"}]$s$::jsonb,
  array[
    $s$Theke lehtë bukën dhe hiq koren nëse është e fortë.$s$,
    $s$Përziej gjalpin e bajames me bananen e shtypur, që të hollohet.$s$,
    $s$Lyeje hollë mbi bukë dhe prite në shirita sa gishti.$s$
  ]::text[],
  $s${"9-11":"Shirita të hollë, me shtresë të hollë.","12+":"Feta ose shirita."}$s$::jsonb,
  array['tree_nut', 'wheat']::text[], array['vegetarian', 'dairy_free', 'egg_free']::text[], array['fiber', 'protein', 'iron']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Gjalpi i bajames jepet i holluar me banane, në shtresë të hollë; kurrë me lugë.$s$,
  $s$Të rriturit shtojnë fara chia dhe pak kanellë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-brown', 'published', false, 1420, 'editor'
),
(
  $s$qofte-vici-me-kungulleshke-dhe-rigon$s$, 'sq', $s$Qofte viçi me kungulleshkë dhe rigon$s$,
  $s$Qofte të buta viçi me kungulleshkë të grirë, në furrë.$s$,
  9, 60, 'finger', array['blw']::text[], array['lunch', 'dinner']::text[], 15, 25,
  $s$12 qofte të vogla$s$, 3,
  $s$[{"name":"mish viçi i grirë","amount":250,"unit":"g","food_key":"veal"},{"name":"kungulleshkë e grirë","amount":1,"unit":"copë","food_key":"zucchini"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"},{"name":"rigon i thatë","amount":0.25,"unit":"lugë çaji","food_key":"oregano","optional":true},{"name":"tërshërë e imët","amount":2,"unit":"lugë gjelle","food_key":"oats"}]$s$::jsonb,
  array[
    $s$Shtrydhe ujin nga kungulleshka e grirë.$s$,
    $s$Përziej mishin, kungulleshkën, vezën, tërshërën dhe rigonin.$s$,
    $s$Formo qofte të vogla e të zgjatura dhe piqi në 190 °C për 20–25 minuta, deri sa të jenë gatuar plotësisht, pa pjesë rozë.$s$
  ]::text[],
  $s${"9-11":"Qofte të zgjatura, të prera përgjysmë.","12+":"Qofte të plota me salcë domatesh."}$s$::jsonb,
  array['egg']::text[], array['dairy_free', 'nut_free']::text[], array['protein', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Qoftet duhet të jenë të buta; prit në shirita për të vegjlit.$s$,
  $s$Të rriturit i hanë me pure dhe sallatë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-brown', 'published', false, 1430, 'editor'
),
(
  $s$fasule-me-sy-te-zi-me-kungull-dhe-spinaq$s$, 'sq', $s$Fasule me sy të zi me kungull dhe spinaq$s$,
  $s$Fasule me sy të zi të ziera butë me kungull dhe spinaq.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 60,
  $s$5 porcione bebe$s$, 3,
  $s$[{"name":"fasule me sy të zi të njomura","amount":100,"unit":"g","food_key":"black_eyed_peas"},{"name":"kungull","amount":150,"unit":"g","food_key":"butternut_squash"},{"name":"spinaq","amount":50,"unit":"g","food_key":"spinach"},{"name":"vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Ziej fasulet e njomura rreth 45 minuta.$s$,
    $s$Shto kungullin e prerë dhe ziej edhe 12 minuta; shto spinaqin në 2 minutat e fundit.$s$,
    $s$Shtypi lehtë dhe hidh vajin e ullirit.$s$
  ]::text[],
  $s${"9-11":"E shtypur lehtë, me lugë.","12+":"Gjellë me bukë ose oriz."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'iron', 'protein']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Fasulet shtypen deri sa të mos mbetet asnjë e plotë për të vegjlit.$s$,
  $s$Të rriturit e hanë me qepë të kuqe dhe limon si sallatë.$s$,
  array['autumn', 'winter']::text[], true, 'bowl-orange', 'published', false, 1440, 'editor'
),
(
  $s$oriz-integral-me-mish-keci-dhe-perime$s$, 'sq', $s$Oriz integral me mish keci dhe perime$s$,
  $s$Mish keci i gatuar ngadalë me oriz integral dhe karotë.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 15, 90,
  $s$5 porcione bebe$s$, 3,
  $s$[{"name":"mish keci pa kocka","amount":200,"unit":"g","food_key":"goat"},{"name":"oriz integral","amount":80,"unit":"g","food_key":"brown_rice"},{"name":"karotë","amount":2,"unit":"copë","food_key":"carrot"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"}]$s$::jsonb,
  array[
    $s$Prite mishin në kubikë dhe ziej me qepën në 800 ml ujë për 60 minuta me zjarr të ulët.$s$,
    $s$Shto orizin dhe karotat e prera, ziej edhe 30 minuta, deri sa mishi të jetë gatuar plotësisht dhe të shpërbëhet.$s$,
    $s$Grije mishin imët dhe përzieje me orizin.$s$
  ]::text[],
  $s${"9-11":"Mish i grirë imët me oriz të butë.","12+":"Gjellë me copa të vogla mishi."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Mishi gatuhet derisa shpërbëhet dhe grihet imët.$s$,
  $s$Të rriturit e hanë me kos dhe sallatë.$s$,
  array['autumn', 'winter']::text[], true, 'bowl-brown', 'published', false, 1450, 'editor'
),
(
  $s$petulla-me-djathe-cottage-dhe-ribizla$s$, 'sq', $s$Petulla me djathë cottage dhe ribizla$s$,
  $s$Petulla të buta me djathë cottage, me ribizla të kuqe të shtypura sipër.$s$,
  9, 60, 'finger', array['blw']::text[], array['breakfast', 'snack']::text[], 10, 15,
  $s$10 petulla të vogla$s$, 2,
  $s$[{"name":"djathë cottage","amount":100,"unit":"g","food_key":"cottage_cheese"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"},{"name":"miell gruri","amount":40,"unit":"g","food_key":"wheat_flour"},{"name":"ribizla të kuqe","amount":30,"unit":"g","food_key":"red_currants"}]$s$::jsonb,
  array[
    $s$Përziej djathin, vezën dhe miellin deri sa brumi të jetë i lëmuar.$s$,
    $s$Piq lugë të vogla brumi në tigan me pak vaj, 2–3 minuta nga çdo anë, deri sa veza të jetë gatuar plotësisht.$s$,
    $s$Shtypi ribizlat me pirun dhe vendosi sipër.$s$
  ]::text[],
  $s${"9-11":"Petulla të prera në shirita, ribizla të shtypura.","12+":"Petulla me ribizla të shtypura lehtë."}$s$::jsonb,
  array['egg', 'milk', 'wheat']::text[], array['vegetarian', 'nut_free']::text[], array['protein', 'iron', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Ribizlat shtypen gjithmonë; asnjë kokërr e plotë.$s$,
  $s$Të rriturit i hanë me kos grek.$s$,
  array['summer']::text[], false, 'plate-pink', 'published', false, 1460, 'editor'
),
(
  $s$tortilla-misri-me-fasule-dhe-cedar$s$, 'sq', $s$Tortilla misri me fasule dhe çedar$s$,
  $s$Tortilla misri e ngrohtë me fasule të shtypura dhe çedar të shkrirë.$s$,
  9, 60, 'finger', array['blw']::text[], array['lunch', 'dinner']::text[], 10, 5,
  $s$2 porcione bebe$s$, 2,
  $s$[{"name":"tortilla misri","amount":1,"unit":"copë","food_key":"corn_tortilla"},{"name":"fasule pinto të ziera (pa kripë)","amount":60,"unit":"g","food_key":"pinto_beans"},{"name":"çedar i grirë","amount":15,"unit":"g","food_key":"cheddar"}]$s$::jsonb,
  array[
    $s$Shtypi fasulet me pirun.$s$,
    $s$Lyeji mbi gjysmën e tortillës, spërkat djathin dhe paloje.$s$,
    $s$Ngrohe në tigan 2 minuta nga çdo anë, deri sa djathi të shkrihet; prite në shirita.$s$
  ]::text[],
  $s${"9-11":"Shirita të butë.","12+":"Copa trekëndëshe."}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber', 'iron']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Ftohe pak: djathi i shkrirë mban nxehtësi.$s$,
  $s$Të rriturit shtojnë avokado, domate dhe salcë djegëse.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-orange', 'published', false, 1470, 'editor'
),
(
  $s$selino-rrenje-ne-furre-me-trumze$s$, 'sq', $s$Selino rrënjë në furrë me trumzë$s$,
  $s$Shkopinj të butë selino rrënjë dhe karote në furrë.$s$,
  9, 60, 'finger', array['blw']::text[], array['lunch', 'dinner']::text[], 10, 35,
  $s$3 porcione bebe$s$, 3,
  $s$[{"name":"selino rrënjë","amount":200,"unit":"g","food_key":"celeriac"},{"name":"karotë","amount":2,"unit":"copë","food_key":"carrot"},{"name":"vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":"olive_oil"},{"name":"trumzë","amount":0.5,"unit":"lugë çaji","food_key":"thyme","optional":true}]$s$::jsonb,
  array[
    $s$Prite selinon dhe karotat në shkopinj sa gishti.$s$,
    $s$Lyeji me vaj dhe trumzë dhe vendosi në tavë të mbuluar me letër alumini.$s$,
    $s$Piqi në 200 °C për 35 minuta, deri sa të shtypen lehtë.$s$
  ]::text[],
  $s${"9-11":"Shkopinj të butë sa gishti.","12+":"Si anësore pranë mishit."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Shkopinjtë duhet të shtypen me gishta; jo krokantë.$s$,
  $s$Të rriturit e hanë me salcë kosi dhe hudhre.$s$,
  array['autumn', 'winter']::text[], false, 'plate-orange', 'published', false, 1480, 'editor'
),
(
  $s$fasule-lima-me-domate-dhe-borzilok$s$, 'sq', $s$Fasule lima me domate dhe borzilok$s$,
  $s$Fasule lima të buta në salcë domatesh me borzilok.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 25,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"fasule lima të ngrira","amount":150,"unit":"g","food_key":"lima_beans"},{"name":"domate","amount":2,"unit":"copë","food_key":"tomato"},{"name":"borzilok","amount":4,"unit":"copë","food_key":"basil"},{"name":"vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Ziej fasulet 15 minuta deri sa të jenë të buta.$s$,
    $s$Qëroji domatet, griji dhe gatuaji me vaj 10 minuta.$s$,
    $s$Shto fasulet dhe borzilokun e grirë, shtypi lehtë.$s$
  ]::text[],
  $s${"9-11":"E shtypur, me lugë ose me bukë.","12+":"Gjellë me bukë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'iron', 'protein']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Fasulet shtypen; lëkura e fortë hiqet nëse bebi s'e përtyp.$s$,
  $s$Të rriturit e hanë me djathë feta sipër.$s$,
  array['summer']::text[], false, 'bowl-red', 'published', false, 1490, 'editor'
),
(
  $s$oriz-me-midhje-dhe-domate$s$, 'sq', $s$Oriz me midhje dhe domate$s$,
  $s$Oriz i butë me midhje të grira imët dhe domate.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 20, 25,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"midhje të freskëta","amount":300,"unit":"g","food_key":"mussels"},{"name":"oriz","amount":80,"unit":"g","food_key":"rice"},{"name":"domate","amount":1,"unit":"copë","food_key":"tomato"},{"name":"qepë e njomë","amount":1,"unit":"copë","food_key":"spring_onion"}]$s$::jsonb,
  array[
    $s$Pastroji midhjet dhe hidh ato që janë të hapura para gatimit.$s$,
    $s$Gatuaji me pak ujë, të mbuluara, 6–8 minuta; hidh ato që s'hapen. Midhjet duhet të jenë gatuar plotësisht.$s$,
    $s$Nxirri nga guaska dhe griji shumë imët.$s$,
    $s$Ziej orizin me domaten e grirë, qepën dhe lëngun e kulluar të midhjeve 18 minuta; përziej midhjet.$s$
  ]::text[],
  $s${"9-11":"Oriz i butë me midhje të grira imët.","12+":"Oriz me midhje të prera në copa."}$s$::jsonb,
  array['shellfish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'protein', 'iron']::text[], false,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Midhjet grihen imët; frutat e detit janë alergjen, provoji në mëngjes.$s$,
  $s$Të rriturit e bëjnë me verë të bardhë dhe majdanoz.$s$,
  array['summer', 'autumn']::text[], false, 'bowl-red', 'published', false, 1500, 'editor'
),
(
  $s$krap-ne-furre-me-perime$s$, 'sq', $s$Krap në furrë me perime$s$,
  $s$Krap i pjekur me karota dhe patate, me kujdes të madh për kockat.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 20, 30,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"fileto krapi","amount":200,"unit":"g","food_key":"carp"},{"name":"patate","amount":2,"unit":"copë","food_key":"potato"},{"name":"karotë","amount":1,"unit":"copë","food_key":"carrot"},{"name":"vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Prit patatet dhe karotën në copa dhe piqi me vaj në 200 °C për 15 minuta.$s$,
    $s$Shto peshkun sipër dhe piqe 15 minuta, deri sa të jetë gatuar plotësisht.$s$,
    $s$Ndaje mishin me gishta dhe hiq çdo kockë të vogël; shtype me perimet.$s$
  ]::text[],
  $s${"9-11":"Peshk i shtypur me perime.","12+":"Copa peshku pa kocka me perime."}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Krapi ka shumë kocka të vogla: kontrolloje mishin me gishta, dy herë.$s$,
  $s$Të rriturit e hanë krapin me lakër turshi.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], true, 'plate-white', 'published', false, 1510, 'editor'
),
(
  $s$kos-me-pure-guave-dhe-tershere$s$, 'sq', $s$Kos me pure guave dhe tërshërë$s$,
  $s$Kos i plotë me pure guave dhe tërshërë: mëngjes i shpejtë.$s$,
  9, 36, 'mashed', array['puree']::text[], array['breakfast', 'snack']::text[], 5, 0,
  $s$2 porcione bebe$s$, 2,
  $s$[{"name":"kos i plotë natyral","amount":150,"unit":"g","food_key":"yogurt"},{"name":"guavë e pjekur","amount":1,"unit":"copë","food_key":"guava"},{"name":"tërshërë e imët","amount":2,"unit":"lugë gjelle","food_key":"oats"}]$s$::jsonb,
  array[
    $s$Hiq farat e guavës dhe shtype tulin.$s$,
    $s$Përziej kosin me tërshërën dhe lëre 10 minuta që tërshëra të zbutet.$s$,
    $s$Hidh guavën sipër dhe përziej.$s$
  ]::text[],
  $s${"9-11":"Me lugë.","12+":"Me lugë; fëmija mund ta hajë vetë."}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'egg_free', 'nut_free']::text[], array['fiber', 'calcium', 'protein']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Farat e guavës hiqen të gjitha.$s$,
  $s$Të rriturit shtojnë arra të grira dhe fara.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-pink', 'published', false, 1520, 'editor'
),
(
  $s$gjethe-panxhari-me-oriz-dhe-kos$s$, 'sq', $s$Gjethe panxhari me oriz dhe kos$s$,
  $s$Gjethe panxhari të grira me oriz dhe kos: si jani i bardhë.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 25,
  $s$4 porcione bebe$s$, 3,
  $s$[{"name":"gjethe panxhari","amount":120,"unit":"g","food_key":"beet_greens"},{"name":"oriz","amount":60,"unit":"g","food_key":"rice"},{"name":"qepë e njomë","amount":1,"unit":"copë","food_key":"spring_onion"},{"name":"kos i plotë","amount":100,"unit":"g","food_key":"yogurt"}]$s$::jsonb,
  array[
    $s$Lani gjethet, hiq kërcellin e trashë dhe griji imët.$s$,
    $s$Kaurdis qepën me pak vaj dhe ujë, shto gjethet dhe orizin me 300 ml ujë.$s$,
    $s$Ziej 18–20 minuta deri sa orizi të jetë shumë i butë; shërbeje me kos.$s$
  ]::text[],
  $s${"9-11":"Oriz i butë me gjethe, me kos.","12+":"Si te familja, me kos."}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'fiber', 'iron']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Gjethet grihen imët.$s$,
  $s$Të rriturit e hanë me kos me hudhër.$s$,
  array['summer', 'autumn']::text[], true, 'bowl-green', 'published', false, 1530, 'editor'
),
(
  $s$kubike-tofu-me-susam-te-bluar$s$, 'sq', $s$Kubikë tofu me susam të bluar$s$,
  $s$Tofu i pjekur në kubikë të butë me susam të bluar.$s$,
  9, 60, 'finger', array['blw']::text[], array['lunch', 'dinner']::text[], 10, 20,
  $s$3 porcione bebe$s$, 2,
  $s$[{"name":"tofu i fortë","amount":150,"unit":"g","food_key":"tofu"},{"name":"susam i bluar","amount":1,"unit":"lugë çaji","food_key":"ground_sesame"},{"name":"vaj ulliri","amount":1,"unit":"lugë çaji","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Thaje tofun me peshqir dhe prite në shkopinj sa gishti.$s$,
    $s$Lyeje me vaj dhe rrotulloje në susamin e bluar.$s$,
    $s$Piqe në 200 °C për 20 minuta, duke e kthyer një herë.$s$
  ]::text[],
  $s${"9-11":"Shkopinj të butë sa gishti.","12+":"Kubikë, me perime."}$s$::jsonb,
  array['sesame', 'soy']::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['calcium', 'iron', 'protein']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Susami jepet i bluar; tofu i butë brenda.$s$,
  $s$Të rriturit e hanë me salcë soje dhe oriz.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-yellow', 'published', false, 1540, 'editor'
),
(
  $s$supe-e-trashe-me-pule-dhe-kajote$s$, 'sq', $s$Supë e trashë me pulë dhe kajotë$s$,
  $s$Supë e trashë pule me kajotë dhe patate, e shtypur lehtë.$s$,
  9, 36, 'mashed', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 15, 35,
  $s$5 porcione bebe$s$, 3,
  $s$[{"name":"kofshë pule pa lëkurë e pa kocka","amount":150,"unit":"g","food_key":"chicken"},{"name":"kajotë","amount":1,"unit":"copë","food_key":"chayote"},{"name":"patate","amount":1,"unit":"copë","food_key":"potato"},{"name":"majdanoz","amount":1,"unit":"lugë gjelle","food_key":"parsley"}]$s$::jsonb,
  array[
    $s$Ziej pulën në 800 ml ujë për 20 minuta.$s$,
    $s$Shto kajotën dhe pataten e prera dhe ziej edhe 15 minuta, deri sa pula të jetë gatuar plotësisht.$s$,
    $s$Grije pulën imët, shtypi lehtë perimet dhe shto majdanozin.$s$
  ]::text[],
  $s${"9-11":"Supë e trashë, me lugë.","12+":"Supë me copa të vogla."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'protein', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në kallëpe akulli ose enë të vogla, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Pula grihet imët; perimet të buta.$s$,
  $s$Të rriturit shtojnë limon dhe piper.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-yellow', 'published', false, 1550, 'editor'
),
(
  $s$tave-me-rose-dhe-kungull-dimri$s$, 'sq', $s$Tavë me rosë dhe kungull dimri$s$,
  $s$Rosë pa lëkurë e pjekur ngadalë me kungull dimri dhe qepë.$s$,
  12, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 15, 60,
  $s$4 porcione$s$, 3,
  $s$[{"name":"gjoks rose pa lëkurë","amount":250,"unit":"g","food_key":"duck"},{"name":"kungull dimri (acorn)","amount":1,"unit":"copë","food_key":"acorn_squash"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"},{"name":"trumzë","amount":0.5,"unit":"lugë çaji","food_key":"thyme","optional":true}]$s$::jsonb,
  array[
    $s$Prite rosën në kubikë dhe kungullin në copa, pa farat.$s$,
    $s$Vendosi në tavë me qepën, trumzën dhe 150 ml ujë, të mbuluara.$s$,
    $s$Piqi në 180 °C për 55–60 minuta, deri sa mishi të jetë gatuar plotësisht dhe i butë.$s$
  ]::text[],
  $s${"12+":"Mish në copa të vogla me kungull të shtypur."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Mishi pritet në copa të vogla, pa yndyrë.$s$,
  $s$Të rriturit shtojnë portokall dhe piper të zi.$s$,
  array['autumn', 'winter']::text[], false, 'plate-brown', 'published', false, 1560, 'editor'
),
(
  $s$qofte-dreri-me-pure-selinoje$s$, 'sq', $s$Qofte dreri me pure selinoje$s$,
  $s$Qofte të buta dreri me pure selino rrënjë dhe patate.$s$,
  12, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 20, 30,
  $s$4 porcione$s$, 3,
  $s$[{"name":"mish dreri i grirë","amount":250,"unit":"g","food_key":"venison"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"},{"name":"bukë e thekur e grirë","amount":2,"unit":"lugë gjelle","food_key":"bread"},{"name":"selino rrënjë","amount":200,"unit":"g","food_key":"celeriac"},{"name":"patate","amount":2,"unit":"copë","food_key":"potato"}]$s$::jsonb,
  array[
    $s$Përziej mishin me vezën dhe bukën, formo qofte të vogla.$s$,
    $s$Piqi në 190 °C për 20–25 minuta, deri sa të jenë gatuar plotësisht.$s$,
    $s$Ziej selinon dhe patatet 20 minuta dhe shtypi në pure me pak vaj ulliri.$s$
  ]::text[],
  $s${"12+":"Qofte të prera përgjysmë me pure."}$s$::jsonb,
  array['egg', 'wheat']::text[], array['dairy_free', 'nut_free']::text[], array['protein', 'iron']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Qoftet duhet të jenë të buta; pritu në copa.$s$,
  $s$Të rriturit i hanë me salcë boronicash të kuqe.$s$,
  array['autumn', 'winter']::text[], false, 'plate-brown', 'published', false, 1570, 'editor'
),
(
  $s$fileto-derri-me-molle-ne-furre$s$, 'sq', $s$Fileto derri me mollë në furrë$s$,
  $s$Fileto derri e butë me mollë dhe qepë në furrë.$s$,
  12, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 15, 35,
  $s$4 porcione$s$, 3,
  $s$[{"name":"fileto derri","amount":300,"unit":"g","food_key":"pork"},{"name":"mollë","amount":2,"unit":"copë","food_key":"apple"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"},{"name":"vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Prit mollët dhe qepën në feta dhe shtroji në tavë me vaj.$s$,
    $s$Vendos filetën sipër dhe piqe në 190 °C për 30–35 minuta, deri sa të jetë gatuar plotësisht, pa pjesë rozë në mes.$s$,
    $s$Lëre 5 minuta të pushojë dhe prite në feta të holla.$s$
  ]::text[],
  $s${"12+":"Feta të holla mishi, mollë të buta."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Mishi pritet në shirita të hollë kundër fijeve.$s$,
  $s$Të rriturit shtojnë mustardë dhe rozmarinë.$s$,
  array['autumn', 'winter']::text[], false, 'plate-brown', 'published', false, 1580, 'editor'
),
(
  $s$spageti-kungulli-me-salce-domatesh$s$, 'sq', $s$Spageti kungulli me salcë domatesh$s$,
  $s$Kungull spageti i pjekur, me salcë domatesh dhe borzilok.$s$,
  12, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 45,
  $s$4 porcione$s$, 3,
  $s$[{"name":"kungull spageti","amount":1,"unit":"copë","food_key":"spaghetti_squash"},{"name":"domate","amount":4,"unit":"copë","food_key":"tomato"},{"name":"borzilok","amount":6,"unit":"copë","food_key":"basil"},{"name":"parmixhan i grirë","amount":1,"unit":"lugë gjelle","food_key":"parmesan"}]$s$::jsonb,
  array[
    $s$Prite kungullin përgjysmë, hiq farat dhe piqe me faqen poshtë në 190 °C për 40 minuta.$s$,
    $s$Gatuaj domatet e grira me pak vaj ulliri 15 minuta dhe shto borzilokun.$s$,
    $s$Ndaje tulin e kungullit në fije me pirun, hidh salcën dhe pak parmixhan.$s$
  ]::text[],
  $s${"12+":"Fije kungulli me salcë, të prera shkurt."}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'calcium', 'protein']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Fijet priten shkurt për të vegjlit.$s$,
  $s$Të rriturit e hanë me qofte.$s$,
  array['autumn']::text[], false, 'plate-red', 'published', false, 1590, 'editor'
),
(
  $s$gjelle-me-fasule-pinto-dhe-miser$s$, 'sq', $s$Gjellë me fasule pinto dhe misër$s$,
  $s$Fasule pinto me misër, speca dhe domate: gjellë e ngrohtë.$s$,
  12, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 30,
  $s$5 porcione$s$, 3,
  $s$[{"name":"fasule pinto të ziera (pa kripë)","amount":250,"unit":"g","food_key":"pinto_beans"},{"name":"misër","amount":80,"unit":"g","food_key":"corn"},{"name":"spec i kuq","amount":1,"unit":"copë","food_key":"pepper"},{"name":"domate","amount":2,"unit":"copë","food_key":"tomato"},{"name":"piper i kuq i ëmbël","amount":0.5,"unit":"lugë çaji","food_key":"paprika","optional":true}]$s$::jsonb,
  array[
    $s$Kaurdis specin e grirë me pak vaj 5 minuta.$s$,
    $s$Shto domatet e grira, piperin e kuq dhe fasulet, ziej 20 minuta.$s$,
    $s$Shto misrin dhe ziej edhe 5 minuta; shtype pak për të vegjlit.$s$
  ]::text[],
  $s${"12+":"E shtypur lehtë, me oriz ose tortilla."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'vitamin_c', 'protein']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Misri dhe fasulet shtypen lehtë për fëmijët nën 2 vjeç.$s$,
  $s$Të rriturit shtojnë djegës dhe koriandër.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-red', 'published', false, 1600, 'editor'
),
(
  $s$buke-pita-me-pule-dhe-kos-me-mender$s$, 'sq', $s$Bukë pita me pulë dhe kos me mendër$s$,
  $s$Pita e mbushur me pulë të pjekur, kastravec dhe salcë kosi me mendër.$s$,
  12, 60, 'family', array['blw']::text[], array['lunch']::text[], 15, 20,
  $s$3 porcione$s$, 3,
  $s$[{"name":"bukë pita","amount":2,"unit":"copë","food_key":"pita"},{"name":"gjoks pule","amount":200,"unit":"g","food_key":"chicken"},{"name":"kos i plotë","amount":100,"unit":"g","food_key":"yogurt"},{"name":"kastravec","amount":0.5,"unit":"copë","food_key":"cucumber"},{"name":"mendër","amount":1,"unit":"lugë çaji","food_key":"mint"}]$s$::jsonb,
  array[
    $s$Piqe pulën në tigan 6–7 minuta nga çdo anë, deri sa të jetë gatuar plotësisht; prite në shirita të hollë.$s$,
    $s$Përziej kosin me mendrën e grirë dhe kastravecin e grirë.$s$,
    $s$Mbushe pitën me pulë dhe salcë; për të vegjlit prite në shirita.$s$
  ]::text[],
  $s${"12+":"Shirita pite me pulë të grirë."}$s$::jsonb,
  array['milk', 'wheat']::text[], array['egg_free', 'nut_free']::text[], array['protein', 'iron', 'calcium']::text[], false,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Pula pritet në shirita të hollë; kastraveci i grirë.$s$,
  $s$Të rriturit shtojnë qepë të kuqe dhe djegës.$s$,
  array['summer', 'spring']::text[], false, 'plate-white', 'published', false, 1610, 'editor'
),
(
  $s$petulla-me-kungull-spageti-dhe-cedar$s$, 'sq', $s$Petulla me kungull spageti dhe çedar$s$,
  $s$Petulla të buta me fije kungulli, vezë dhe çedar.$s$,
  12, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 15, 15,
  $s$12 petulla$s$, 2,
  $s$[{"name":"kungull spageti i pjekur (tul)","amount":200,"unit":"g","food_key":"spaghetti_squash"},{"name":"vezë","amount":2,"unit":"copë","food_key":"egg"},{"name":"çedar i grirë","amount":40,"unit":"g","food_key":"cheddar"},{"name":"miell gruri","amount":40,"unit":"g","food_key":"wheat_flour"}]$s$::jsonb,
  array[
    $s$Shtrydhe ujin nga tuli i kungullit.$s$,
    $s$Përziej kungullin, vezët, djathin dhe miellin.$s$,
    $s$Piq lugë brumi në tigan me pak vaj, 3 minuta nga çdo anë, deri sa veza të jetë gatuar plotësisht.$s$
  ]::text[],
  $s${"12+":"Petulla të prera në shirita."}$s$::jsonb,
  array['egg', 'milk', 'wheat']::text[], array['vegetarian', 'nut_free']::text[], array['protein', 'iron', 'calcium']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Petullat duhet të jenë të buta brenda.$s$,
  $s$Të rriturit i hanë me salcë kosi.$s$,
  array['autumn']::text[], false, 'plate-yellow', 'published', false, 1620, 'editor'
),
(
  $s$supe-me-fasule-mung-dhe-spinaq$s$, 'sq', $s$Supë me fasule mung dhe spinaq$s$,
  $s$Supë e ngrohtë me fasule mung, karotë dhe spinaq.$s$,
  12, 60, 'family', array['puree']::text[], array['lunch', 'dinner']::text[], 10, 40,
  $s$5 porcione$s$, 3,
  $s$[{"name":"fasule mung të njomura","amount":100,"unit":"g","food_key":"mung_beans"},{"name":"karotë","amount":1,"unit":"copë","food_key":"carrot"},{"name":"spinaq","amount":60,"unit":"g","food_key":"spinach"},{"name":"xhenxhefil i grirë","amount":0.5,"unit":"lugë çaji","food_key":"ginger","optional":true}]$s$::jsonb,
  array[
    $s$Ziej fasulet dhe karotën e prerë në 1 litër ujë për 35 minuta.$s$,
    $s$Shto spinaqin dhe xhenxhefilin, ziej edhe 3 minuta.$s$,
    $s$Bluaje gjysmën e supës dhe përziej përsëri.$s$
  ]::text[],
  $s${"12+":"Supë e trashë, me lugë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'protein', 'iron']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Fasulet duhet të jenë krejt të buta.$s$,
  $s$Të rriturit shtojnë limon dhe qimnon.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-green', 'published', false, 1630, 'editor'
),
(
  $s$sallate-orizi-te-eger-me-pule$s$, 'sq', $s$Sallatë orizi të egër me pulë$s$,
  $s$Oriz i egër me pulë, rrush të thatë të zbutur dhe majdanoz.$s$,
  12, 60, 'family', array['blw']::text[], array['lunch']::text[], 15, 50,
  $s$4 porcione$s$, 3,
  $s$[{"name":"oriz i egër","amount":80,"unit":"g","food_key":"wild_rice"},{"name":"gjoks pule","amount":200,"unit":"g","food_key":"chicken"},{"name":"rrush i thatë","amount":1,"unit":"lugë gjelle","food_key":"raisins"},{"name":"majdanoz","amount":1,"unit":"lugë gjelle","food_key":"parsley"},{"name":"vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Ziej orizin e egër 45–50 minuta, deri sa kokrrat të çahen.$s$,
    $s$Gatuaje pulën në ujë 15 minuta, deri sa të jetë gatuar plotësisht; grije imët.$s$,
    $s$Njomi rrushin e thatë në ujë të ngrohtë 10 minuta dhe grije.$s$,
    $s$Përziej të gjitha me majdanozin dhe vajin.$s$
  ]::text[],
  $s${"12+":"Oriz me pulë të grirë, me lugë."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'protein', 'fiber']::text[], false,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Rrushi i thatë njomet dhe grihet.$s$,
  $s$Të rriturit shtojnë arra dhe portokall.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-green', 'published', false, 1640, 'editor'
),
(
  $s$merluc-i-vogel-me-salce-domatesh$s$, 'sq', $s$Merluc i vogël me salcë domatesh$s$,
  $s$Peshk i bardhë i gatuar në salcë domatesh me ullinj të grirë.$s$,
  12, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 25,
  $s$4 porcione$s$, 3,
  $s$[{"name":"fileto merluci të vogël (whiting)","amount":250,"unit":"g","food_key":"whiting"},{"name":"domate","amount":3,"unit":"copë","food_key":"tomato"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"},{"name":"rigon","amount":0.25,"unit":"lugë çaji","food_key":"oregano","optional":true}]$s$::jsonb,
  array[
    $s$Kaurdis qepën e grirë me pak vaj ulliri 5 minuta.$s$,
    $s$Shto domatet e grira dhe rigonin, ziej 10 minuta.$s$,
    $s$Vendos peshkun në salcë, mbuloje dhe gatuaje 8–10 minuta, deri sa të jetë gatuar plotësisht.$s$,
    $s$Ndaje peshkun dhe kontrollo për kocka.$s$
  ]::text[],
  $s${"12+":"Copa peshku pa kocka me salcë dhe oriz."}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kontrollo dy herë për kocka.$s$,
  $s$Të rriturit shtojnë ullinj, kaperi dhe djegës.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-red', 'published', false, 1650, 'editor'
),
(
  $s$harenge-e-fresket-ne-furre-me-patate$s$, 'sq', $s$Harengë e freskët në furrë me patate$s$,
  $s$Harengë e freskët e pjekur me patate dhe kopër: peshk me shumë omega-3.$s$,
  12, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 15, 30,
  $s$4 porcione$s$, 3,
  $s$[{"name":"fileto harenge e freskët","amount":250,"unit":"g","food_key":"herring"},{"name":"patate","amount":3,"unit":"copë","food_key":"potato"},{"name":"kopër","amount":1,"unit":"lugë gjelle","food_key":"dill"},{"name":"vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Prit patatet në feta të holla, lyeji me vaj dhe piqi në 200 °C për 15 minuta.$s$,
    $s$Vendos filetat sipër, spërkat koprën dhe piqi 12–15 minuta, deri sa të jenë gatuar plotësisht.$s$,
    $s$Hiq çdo kockë të vogël me kujdes.$s$
  ]::text[],
  $s${"12+":"Copa peshku pa kocka me patate."}$s$::jsonb,
  array['fish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['omega3', 'protein', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Harenga ka kocka të holla: kontrolloje me gishta. Vetëm e freskët, jo e kripur ose e tymosur.$s$,
  $s$Të rriturit e hanë me qepë të kuqe dhe mustardë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-white', 'published', false, 1660, 'editor'
),
(
  $s$gjelle-me-bizele-te-thata-dhe-mish-vici$s$, 'sq', $s$Gjellë me bizele të thata dhe mish viçi$s$,
  $s$Bizele të thata të ziera me copa të vogla viçi dhe karota.$s$,
  12, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 15, 70,
  $s$6 porcione$s$, 3,
  $s$[{"name":"bizele të thata","amount":150,"unit":"g","food_key":"split_peas"},{"name":"mish viçi","amount":200,"unit":"g","food_key":"veal"},{"name":"karotë","amount":2,"unit":"copë","food_key":"carrot"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"},{"name":"gjethe dafine","amount":1,"unit":"copë","food_key":null,"optional":true}]$s$::jsonb,
  array[
    $s$Prite mishin në kubikë të vegjël dhe ziej me qepën në 1,2 litra ujë për 30 minuta.$s$,
    $s$Shto bizelet, karotat dhe dafinën, ziej edhe 40 minuta deri sa bizelet të shpërbëhen dhe mishi të jetë gatuar plotësisht.$s$,
    $s$Hiq dafinën para se ta shërbesh.$s$
  ]::text[],
  $s${"12+":"Gjellë e trashë me copa të vogla mishi."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Mishi pritet në copa të vogla dhe të buta; dafina hiqet.$s$,
  $s$Të rriturit e hanë me bukë thekre.$s$,
  array['autumn', 'winter']::text[], true, 'bowl-green', 'published', false, 1670, 'editor'
),
(
  $s$buke-thekre-me-djathe-cottage-dhe-kastravec$s$, 'sq', $s$Bukë thekre me djathë cottage dhe kastravec$s$,
  $s$Bukë thekre e thekur me djathë cottage dhe kastravec të grirë.$s$,
  12, 60, 'family', array['blw']::text[], array['breakfast', 'snack']::text[], 5, 3,
  $s$2 porcione$s$, 2,
  $s$[{"name":"bukë thekre","amount":1,"unit":"copë","food_key":"rye_bread"},{"name":"djathë cottage","amount":50,"unit":"g","food_key":"cottage_cheese"},{"name":"kastravec","amount":0.25,"unit":"copë","food_key":"cucumber"},{"name":"kopër","amount":1,"unit":"lugë çaji","food_key":"dill","optional":true}]$s$::jsonb,
  array[
    $s$Theke bukën lehtë.$s$,
    $s$Përziej djathin me kastravecin e grirë dhe koprën.$s$,
    $s$Lyeje mbi bukë dhe prite në shirita.$s$
  ]::text[],
  $s${"12+":"Shirita buke me shtresë të hollë."}$s$::jsonb,
  array['milk', 'wheat']::text[], array['vegetarian', 'egg_free', 'nut_free']::text[], array['protein', 'fiber', 'iron']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Buka e thekur lehtë, jo e fortë; kastraveci i grirë.$s$,
  $s$Të rriturit shtojnë rrepka dhe piper.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-white', 'published', false, 1680, 'editor'
),
(
  $s$edamame-te-shtypura-mbi-buke-te-thekur$s$, 'sq', $s$Edamame të shtypura mbi bukë të thekur$s$,
  $s$Edamame të shtypura me limetë dhe vaj ulliri, mbi bukë integrale.$s$,
  12, 60, 'family', array['blw']::text[], array['snack']::text[], 10, 5,
  $s$3 porcione$s$, 2,
  $s$[{"name":"edamame të qëruara të ngrira","amount":100,"unit":"g","food_key":"edamame"},{"name":"bukë integrale","amount":2,"unit":"copë","food_key":"whole_wheat_bread"},{"name":"lëng limeti","amount":1,"unit":"lugë çaji","food_key":"lime"},{"name":"vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Ziej edamamet 5 minuta dhe kulloji.$s$,
    $s$Shtypi me pirun me limetën dhe vajin deri sa të mos mbetet asnjë kokërr e plotë.$s$,
    $s$Lyeji mbi bukë të thekur dhe prite në shirita.$s$
  ]::text[],
  $s${"12+":"Shirita buke me edamame të shtypura."}$s$::jsonb,
  array['soy', 'wheat']::text[], array['vegetarian', 'dairy_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber', 'iron']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Kokrrat e edamames shtypen krejt: të plota zënë fytin.$s$,
  $s$Të rriturit shtojnë djegës dhe fara susami.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-green', 'published', false, 1690, 'editor'
),
(
  $s$makarona-orizi-me-perime-dhe-veze$s$, 'sq', $s$Makarona orizi me perime dhe vezë$s$,
  $s$Makarona orizi me karotë, bok choy dhe vezë të përzier.$s$,
  12, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 10, 15,
  $s$3 porcione$s$, 3,
  $s$[{"name":"makarona orizi","amount":100,"unit":"g","food_key":"rice_noodles"},{"name":"vezë","amount":2,"unit":"copë","food_key":"egg"},{"name":"karotë","amount":1,"unit":"copë","food_key":"carrot"},{"name":"bok choy","amount":1,"unit":"copë","food_key":"bok_choy"},{"name":"xhenxhefil i grirë","amount":0.25,"unit":"lugë çaji","food_key":"ginger","optional":true}]$s$::jsonb,
  array[
    $s$Njomi ose ziej makaronat sipas paketës dhe prite shkurt.$s$,
    $s$Kaurdis karotën e grirë dhe bok choy-n me pak vaj 5 minuta.$s$,
    $s$Shto vezët e rrahura dhe përziej deri sa të jenë gatuar plotësisht.$s$,
    $s$Përziej makaronat dhe xhenxhefilin.$s$
  ]::text[],
  $s${"12+":"Makarona të prera shkurt me perime të buta."}$s$::jsonb,
  array['egg']::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'nut_free']::text[], array['protein', 'iron', 'fiber']::text[], false,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Makaronat priten shkurt që të mos thithen të gjata.$s$,
  $s$Të rriturit shtojnë salcë soje dhe kikirikë të grirë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-yellow', 'published', false, 1700, 'editor'
),
(
  $s$tilapia-me-kore-tershere$s$, 'sq', $s$Tilapia me kore tërshëre$s$,
  $s$Shkopinj tilapie me kore tërshëre në furrë, me salcë kosi.$s$,
  12, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 15, 15,
  $s$4 porcione$s$, 3,
  $s$[{"name":"fileto tilapie","amount":250,"unit":"g","food_key":"tilapia"},{"name":"tërshërë e imët","amount":40,"unit":"g","food_key":"oats"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"},{"name":"kos i plotë","amount":100,"unit":"g","food_key":"yogurt"},{"name":"kopër","amount":1,"unit":"lugë çaji","food_key":"dill"}]$s$::jsonb,
  array[
    $s$Prite peshkun në shkopinj, kaloji në vezë të rrahur dhe pastaj në tërshërë.$s$,
    $s$Piqi në 200 °C për 12–15 minuta, deri sa peshku të jetë gatuar plotësisht.$s$,
    $s$Përziej kosin me koprën për salcë.$s$
  ]::text[],
  $s${"12+":"Shkopinj peshku me salcë kosi."}$s$::jsonb,
  array['egg', 'fish', 'milk']::text[], array['nut_free']::text[], array['protein', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kontrollo për kocka; korja duhet të jetë e butë, jo e fortë.$s$,
  $s$Të rriturit shtojnë limon dhe sallatë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-yellow', 'published', false, 1710, 'editor'
),
(
  $s$oriz-integral-me-kerpudha-dhe-gjethe-mustarde$s$, 'sq', $s$Oriz integral me kërpudha dhe gjethe mustarde$s$,
  $s$Oriz integral me kërpudha të kaurdisura dhe gjethe mustarde të gatuara.$s$,
  12, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 45,
  $s$4 porcione$s$, 3,
  $s$[{"name":"oriz integral","amount":100,"unit":"g","food_key":"brown_rice"},{"name":"kërpudha shiitake","amount":80,"unit":"g","food_key":"shiitake"},{"name":"gjethe mustarde","amount":60,"unit":"g","food_key":"mustard_greens"},{"name":"hudhër","amount":1,"unit":"copë","food_key":"garlic"}]$s$::jsonb,
  array[
    $s$Ziej orizin 40 minuta deri sa të zbutet.$s$,
    $s$Kaurdis kërpudhat e grira dhe hudhrën me pak vaj 6 minuta.$s$,
    $s$Shto gjethet e grira imët dhe gatuaji 4 minuta; përziej me orizin.$s$
  ]::text[],
  $s${"12+":"Oriz me perime të grira, me lugë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'calcium']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Gjethet dhe kërpudhat grihen imët.$s$,
  $s$Të rriturit shtojnë salcë soje dhe vezë të skuqur.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-brown', 'published', false, 1720, 'editor'
),
(
  $s$mish-keci-me-patate-ne-tave$s$, 'sq', $s$Mish keci me patate në tavë$s$,
  $s$Mish keci i pjekur ngadalë me patate dhe qepë, si në fshat.$s$,
  12, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 15, 120,
  $s$6 porcione$s$, 3,
  $s$[{"name":"mish keci","amount":400,"unit":"g","food_key":"goat"},{"name":"patate","amount":4,"unit":"copë","food_key":"potato"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"},{"name":"rigon","amount":0.5,"unit":"lugë çaji","food_key":"oregano","optional":true}]$s$::jsonb,
  array[
    $s$Vendos mishin në tavë me qepën, rigonin dhe 300 ml ujë; mbuloje me letër alumini.$s$,
    $s$Piqe në 170 °C për 90 minuta.$s$,
    $s$Shto patatet e prera dhe piqe edhe 30 minuta pa letër, deri sa mishi të jetë gatuar plotësisht dhe të ndahet nga kocka.$s$,
    $s$Për fëmijën hiq kockat dhe grije mishin.$s$
  ]::text[],
  $s${"12+":"Mish i grirë pa kocka me patate të shtypura."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Hiq çdo kockë dhe dhjamë; mishi i grirë.$s$,
  $s$Të rriturit e hanë me kos dhe sallatë jeshile.$s$,
  array['spring']::text[], true, 'plate-brown', 'published', false, 1730, 'editor'
),
(
  $s$kos-me-fruta-pasioni-dhe-banane$s$, 'sq', $s$Kos me fruta pasioni dhe banane$s$,
  $s$Kos i plotë me tul fruti pasioni dhe banane të prerë.$s$,
  12, 60, 'family', array['blw']::text[], array['breakfast', 'snack']::text[], 5, 0,
  $s$2 porcione$s$, 2,
  $s$[{"name":"kos i plotë natyral","amount":150,"unit":"g","food_key":"yogurt"},{"name":"frut pasioni","amount":1,"unit":"copë","food_key":"passion_fruit"},{"name":"banane","amount":1,"unit":"copë","food_key":"banana"}]$s$::jsonb,
  array[
    $s$Prite frutin e pasionit përgjysmë dhe nxirr tulin me lugë.$s$,
    $s$Përziej tulin me kosin.$s$,
    $s$Shto bananen e prerë në copa.$s$
  ]::text[],
  $s${"12+":"Me lugë, me copa banane."}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'calcium', 'protein']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Banania në copa të buta.$s$,
  $s$Të rriturit shtojnë granola.$s$,
  array['summer', 'autumn']::text[], false, 'bowl-yellow', 'published', false, 1740, 'editor'
),
(
  $s$sallate-frutash-me-pomelo-dhe-mango$s$, 'sq', $s$Sallatë frutash me pomelo dhe mango$s$,
  $s$Pomelo, mango dhe kivi të prera, me pak mendër.$s$,
  12, 60, 'family', array['blw']::text[], array['snack']::text[], 10, 0,
  $s$3 porcione$s$, 2,
  $s$[{"name":"pomelo","amount":0.25,"unit":"copë","food_key":"pomelo"},{"name":"mango e pjekur","amount":1,"unit":"copë","food_key":"mango"},{"name":"kivi","amount":1,"unit":"copë","food_key":"kiwi"},{"name":"mendër","amount":1,"unit":"lugë çaji","food_key":"mint","optional":true}]$s$::jsonb,
  array[
    $s$Qëroje pomelon dhe hiq cipat e bardha e farat.$s$,
    $s$Prit mangon dhe kivin në copa të vogla.$s$,
    $s$Përziej me mendrën e grirë.$s$
  ]::text[],
  $s${"12+":"Copa të vogla e të buta."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['vitamin_c', 'fiber']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Pomelo pa cipë dhe pa fara.$s$,
  $s$Të rriturit shtojnë lëng limeti.$s$,
  array['winter', 'spring']::text[], false, 'bowl-yellow', 'published', false, 1750, 'editor'
),
(
  $s$buke-me-banane-dhe-geshtenja$s$, 'sq', $s$Bukë me banane dhe gështenja$s$,
  $s$Kek i butë banane me miell gështenje, pa sheqer.$s$,
  12, 60, 'family', array['blw']::text[], array['breakfast', 'snack']::text[], 15, 40,
  $s$1 kek, rreth 10 feta$s$, 4,
  $s$[{"name":"banane shumë të pjekura","amount":3,"unit":"copë","food_key":"banana"},{"name":"vezë","amount":2,"unit":"copë","food_key":"egg"},{"name":"gështenja të pjekura të bluara","amount":100,"unit":"g","food_key":"chestnuts"},{"name":"miell gruri","amount":100,"unit":"g","food_key":"wheat_flour"},{"name":"vaj ulliri","amount":3,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Shtypi bananet, shto vezët dhe vajin.$s$,
    $s$Përziej gështenjat e bluara dhe miellin.$s$,
    $s$Hidhe në formë dhe piqe në 175 °C për 35–40 minuta, deri sa veza të jetë gatuar plotësisht dhe shkopi të dalë i thatë.$s$
  ]::text[],
  $s${"12+":"Feta të holla."}$s$::jsonb,
  array['egg', 'tree_nut', 'wheat']::text[], array['vegetarian', 'dairy_free']::text[], array['fiber', 'protein', 'iron']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Gështenjat bluhen imët.$s$,
  $s$Të rriturit e hanë me kafe dhe pak gjalpë.$s$,
  array['autumn', 'winter']::text[], false, 'plate-brown', 'published', false, 1760, 'editor'
),
(
  $s$tave-me-oriz-dhe-lepur$s$, 'sq', $s$Tavë me oriz dhe lepur$s$,
  $s$Lepur i gatuar ngadalë me oriz, karota dhe bizele.$s$,
  12, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 20, 80,
  $s$5 porcione$s$, 3,
  $s$[{"name":"mish lepuri","amount":400,"unit":"g","food_key":"rabbit"},{"name":"oriz","amount":120,"unit":"g","food_key":"rice"},{"name":"karotë","amount":2,"unit":"copë","food_key":"carrot"},{"name":"bizele","amount":80,"unit":"g","food_key":"peas"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"}]$s$::jsonb,
  array[
    $s$Ziej lepurin me qepën në 1 litër ujë për 50 minuta.$s$,
    $s$Hiq kockat dhe grije mishin.$s$,
    $s$Ziej orizin, karotat dhe bizelet në lëngun e lepurit 20 minuta, shto mishin dhe gatuaje edhe 5 minuta, deri sa gjithçka të jetë gatuar plotësisht.$s$
  ]::text[],
  $s${"12+":"Oriz me mish të grirë pa kocka."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber', 'iron']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Lepuri ka kocka të vogla: kontrolloje mishin dy herë.$s$,
  $s$Të rriturit e hanë me kos.$s$,
  array['autumn', 'winter']::text[], true, 'bowl-brown', 'published', false, 1770, 'editor'
),
(
  $s$pure-jami-me-kanelle-dhe-kos$s$, 'sq', $s$Pure jami me kanellë dhe kos$s$,
  $s$Jam i pjekur, i shtypur me kos dhe kanellë.$s$,
  12, 60, 'family', array['puree']::text[], array['snack']::text[], 5, 45,
  $s$3 porcione$s$, 2,
  $s$[{"name":"jam","amount":300,"unit":"g","food_key":"yam"},{"name":"kos i plotë","amount":100,"unit":"g","food_key":"yogurt"},{"name":"kanellë","amount":0.25,"unit":"lugë çaji","food_key":"cinnamon"}]$s$::jsonb,
  array[
    $s$Piqe jamin me lëkurë në 200 °C për 45 minuta, deri sa të jetë i butë.$s$,
    $s$Qëroje dhe shtype me kosin.$s$,
    $s$Spërkat kanellë sipër.$s$
  ]::text[],
  $s${"12+":"Me lugë."}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'vitamin_c', 'calcium']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$I shtypur mirë, pa fije të forta.$s$,
  $s$Të rriturit e hanë jamin me gjalpë.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-orange', 'published', false, 1780, 'editor'
),
(
  $s$supe-me-haddock-dhe-miser$s$, 'sq', $s$Supë me haddock dhe misër$s$,
  $s$Supë e trashë me peshk, patate dhe misër.$s$,
  12, 60, 'family', array['puree']::text[], array['lunch', 'dinner']::text[], 15, 25,
  $s$5 porcione$s$, 3,
  $s$[{"name":"fileto haddock","amount":200,"unit":"g","food_key":"haddock"},{"name":"patate","amount":2,"unit":"copë","food_key":"potato"},{"name":"misër","amount":80,"unit":"g","food_key":"corn"},{"name":"qumësht","amount":200,"unit":"ml","food_key":"milk"},{"name":"presh","amount":1,"unit":"copë","food_key":"leek"}]$s$::jsonb,
  array[
    $s$Kaurdis preshin e grirë me pak vaj 5 minuta.$s$,
    $s$Shto patatet e prera dhe 500 ml ujë, ziej 12 minuta.$s$,
    $s$Shto qumështin, misrin dhe peshkun e prerë në kubikë; gatuaje 6–8 minuta, deri sa peshku të jetë gatuar plotësisht.$s$,
    $s$Bluaje gjysmën e supës.$s$
  ]::text[],
  $s${"12+":"Supë e trashë me copa të vogla peshku."}$s$::jsonb,
  array['fish', 'milk']::text[], array['gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber', 'calcium']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kontrollo për kocka; misri bluhet në supë.$s$,
  $s$Të rriturit shtojnë piper dhe majdanoz.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-white', 'published', false, 1790, 'editor'
),
(
  $s$petulla-tefi-me-boronica$s$, 'sq', $s$Petulla tefi me boronica$s$,
  $s$Petulla të buta me miell tefi dhe boronica të shtypura.$s$,
  12, 60, 'family', array['blw']::text[], array['breakfast']::text[], 10, 15,
  $s$10 petulla$s$, 2,
  $s$[{"name":"miell tefi","amount":80,"unit":"g","food_key":"teff"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"},{"name":"qumësht","amount":120,"unit":"ml","food_key":"milk"},{"name":"boronica","amount":60,"unit":"g","food_key":"blueberries"}]$s$::jsonb,
  array[
    $s$Përziej miellin, vezën dhe qumështin deri sa brumi të jetë i lëmuar.$s$,
    $s$Shtypi boronicat dhe shtoji në brumë.$s$,
    $s$Piq lugë brumi në tigan me pak vaj, 2–3 minuta nga çdo anë, deri sa veza të jetë gatuar plotësisht.$s$
  ]::text[],
  $s${"12+":"Petulla të prera në shirita."}$s$::jsonb,
  array['egg', 'milk']::text[], array['vegetarian', 'gluten_free', 'nut_free']::text[], array['iron', 'protein', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Boronicat shtypen.$s$,
  $s$Të rriturit i hanë me kos dhe pak shurup panje.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-pink', 'published', false, 1800, 'editor'
),
(
  $s$gjelle-me-fasule-adzuki-dhe-oriz$s$, 'sq', $s$Gjellë me fasule adzuki dhe oriz$s$,
  $s$Fasule adzuki të ziera me oriz, kungull dhe xhenxhefil.$s$,
  12, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 10, 60,
  $s$5 porcione$s$, 3,
  $s$[{"name":"fasule adzuki të njomura","amount":150,"unit":"g","food_key":"adzuki_beans"},{"name":"oriz","amount":100,"unit":"g","food_key":"rice"},{"name":"kungull","amount":200,"unit":"g","food_key":"butternut_squash"},{"name":"xhenxhefil i grirë","amount":0.5,"unit":"lugë çaji","food_key":"ginger","optional":true}]$s$::jsonb,
  array[
    $s$Ziej fasulet 40 minuta.$s$,
    $s$Shto kungullin e prerë dhe xhenxhefilin, ziej 15 minuta.$s$,
    $s$Ziej orizin veç dhe shërbeje bashkë; shtypi pak fasulet.$s$
  ]::text[],
  $s${"12+":"Oriz me fasule të shtypura lehtë."}$s$::jsonb,
  array[]::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['fiber', 'protein', 'iron']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Fasulet duhet të shtypen lehtë me gishta.$s$,
  $s$Të rriturit shtojnë qepë të njomë dhe susam.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-red', 'published', false, 1810, 'editor'
),
(
  $s$petulla-me-kungull-dimri-dhe-susam$s$, 'sq', $s$Petulla me kungull dimri dhe susam$s$,
  $s$Petulla të buta me kungull dimri të pjekur, vezë dhe susam të bluar.$s$,
  12, 60, 'family', array['blw']::text[], array['breakfast', 'snack']::text[], 10, 15,
  $s$10 petulla$s$, 2,
  $s$[{"name":"kungull dimri i pjekur (tul)","amount":200,"unit":"g","food_key":"acorn_squash"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"},{"name":"miell tërshëre","amount":50,"unit":"g","food_key":"oats"},{"name":"susam i bluar","amount":1,"unit":"lugë çaji","food_key":"ground_sesame"}]$s$::jsonb,
  array[
    $s$Shtype tulin e kungullit dhe përziej me vezën, miellin dhe susamin.$s$,
    $s$Piq lugë brumi në tigan me pak vaj, 3 minuta nga çdo anë, deri sa veza të jetë gatuar plotësisht.$s$,
    $s$Lëri të ftohen pak para se t'i japësh.$s$
  ]::text[],
  $s${"12+":"Petulla të prera në shirita, me kos."}$s$::jsonb,
  array['egg', 'sesame']::text[], array['vegetarian', 'dairy_free', 'nut_free']::text[], array['fiber', 'iron', 'vitamin_c']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Petullat duhet të jenë të buta brenda; susami i bluar.$s$,
  $s$Të rriturit i hanë me kos me hudhër.$s$,
  array['autumn', 'winter']::text[], false, 'plate-orange', 'published', false, 1820, 'editor'
),
(
  $s$sallate-me-spelt-domate-dhe-feta$s$, 'sq', $s$Sallatë me spelt, domate dhe feta$s$,
  $s$Kokrra spelte me domate, kastravec, feta të njomur dhe borzilok.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch']::text[], 15, 45,
  $s$4 porcione$s$, 3,
  $s$[{"name":"spelt","amount":120,"unit":"g","food_key":"spelt"},{"name":"domate qershi","amount":8,"unit":"copë","food_key":"tomato"},{"name":"kastravec","amount":0.5,"unit":"copë","food_key":"cucumber"},{"name":"feta e njomur në ujë","amount":40,"unit":"g","food_key":"feta"},{"name":"borzilok","amount":6,"unit":"copë","food_key":"basil"},{"name":"vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Ziej speltën 40–45 minuta deri sa të jetë e butë; kulloje dhe ftohe.$s$,
    $s$Prit domatet qershi në katërsh dhe kastravecin në kubikë të vegjël.$s$,
    $s$Shkërmoqe fetën e njomur dhe përziej gjithçka me borzilokun dhe vajin.$s$
  ]::text[],
  $s${"12+":"Me lugë, me domate të prera në katërsh."}$s$::jsonb,
  array['milk', 'wheat']::text[], array['vegetarian', 'egg_free', 'nut_free']::text[], array['protein', 'fiber', 'iron']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Domatet qershi priten në katërsh; feta njomet që të ketë më pak kripë.$s$,
  $s$Të rriturit shtojnë ullinj dhe qepë të kuqe.$s$,
  array['summer']::text[], false, 'plate-green', 'published', false, 1830, 'editor'
),
(
  $s$burger-me-fasule-te-zeza-dhe-miser$s$, 'sq', $s$Burger me fasule të zeza dhe misër$s$,
  $s$Burgerë të vegjël me fasule, misër dhe tërshërë, në furrë.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 20, 25,
  $s$8 burgerë të vegjël$s$, 3,
  $s$[{"name":"fasule të zeza të ziera","amount":250,"unit":"g","food_key":"black_beans"},{"name":"misër","amount":60,"unit":"g","food_key":"corn"},{"name":"tërshërë e imët","amount":50,"unit":"g","food_key":"oats"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"},{"name":"piper i kuq i ëmbël","amount":0.5,"unit":"lugë çaji","food_key":"paprika"}]$s$::jsonb,
  array[
    $s$Shtypi fasulet mirë me pirun.$s$,
    $s$Përziej misrin, tërshërën, vezën dhe piperin e kuq.$s$,
    $s$Formo burgerë të vegjël dhe piqi në 190 °C për 20–25 minuta, deri sa veza të jetë gatuar plotësisht.$s$
  ]::text[],
  $s${"12+":"Burger i prerë në copa, në bukë ose me sallatë."}$s$::jsonb,
  array['egg']::text[], array['vegetarian', 'dairy_free', 'nut_free']::text[], array['fiber', 'iron', 'protein']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Burgerët duhet të jenë të butë brenda.$s$,
  $s$Të rriturit i hanë në bukë me avokado dhe salcë.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-brown', 'published', false, 1840, 'editor'
),
(
  $s$tava-me-patate-dhe-djathe-cedar$s$, 'sq', $s$Tava me patate dhe djathë çedar$s$,
  $s$Patate të pjekura me salcë qumështi dhe çedar.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 20, 50,
  $s$6 porcione$s$, 3,
  $s$[{"name":"patate","amount":5,"unit":"copë","food_key":"potato"},{"name":"qumësht","amount":300,"unit":"ml","food_key":"milk"},{"name":"çedar i grirë","amount":80,"unit":"g","food_key":"cheddar"},{"name":"hudhër","amount":1,"unit":"copë","food_key":"garlic"},{"name":"trumzë","amount":0.5,"unit":"lugë çaji","food_key":"thyme","optional":true}]$s$::jsonb,
  array[
    $s$Prit patatet në feta të holla.$s$,
    $s$Ngroh qumështin me hudhrën e shtypur dhe trumzën.$s$,
    $s$Shtro patatet në tavë, hidh qumështin dhe djathin sipër.$s$,
    $s$Piqe në 180 °C për 45–50 minuta, deri sa patatet të jenë të buta.$s$
  ]::text[],
  $s${"12+":"Copa të buta, të ftohura pak."}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['calcium', 'protein']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Ftohe pak: djathi i shkrirë mban nxehtësi.$s$,
  $s$Të rriturit e hanë me mish të pjekur dhe sallatë.$s$,
  array['autumn', 'winter']::text[], false, 'plate-yellow', 'published', false, 1850, 'editor'
),
(
  $s$taco-me-peshk-dhe-laker$s$, 'sq', $s$Taco me peshk dhe lakër$s$,
  $s$Tortilla misri me peshk të pjekur, lakër të grirë dhe salcë kosi me limetë.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 20, 15,
  $s$4 porcione$s$, 3,
  $s$[{"name":"fileto pollock","amount":250,"unit":"g","food_key":"pollock"},{"name":"tortilla misri","amount":4,"unit":"copë","food_key":"corn_tortilla"},{"name":"lakër e grirë hollë","amount":80,"unit":"g","food_key":"cabbage"},{"name":"kos i plotë","amount":100,"unit":"g","food_key":"yogurt"},{"name":"lëng limeti","amount":1,"unit":"lugë gjelle","food_key":"lime"},{"name":"koriandër","amount":1,"unit":"lugë gjelle","food_key":"cilantro","optional":true}]$s$::jsonb,
  array[
    $s$Piqe peshkun në 200 °C për 12 minuta, deri sa të jetë gatuar plotësisht; ndaje dhe kontrollo për kocka.$s$,
    $s$Përziej kosin me limetën dhe koriandrin.$s$,
    $s$Ngroh tortillat dhe mbushi me peshk, lakër dhe salcë.$s$
  ]::text[],
  $s${"12+":"Taco e prerë përgjysmë; lakra e grirë shumë hollë."}$s$::jsonb,
  array['fish', 'milk']::text[], array['gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'fiber', 'vitamin_c']::text[], false,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kontrollo dy herë për kocka; lakra grihet hollë.$s$,
  $s$Të rriturit shtojnë djegës dhe avokado.$s$,
  array['summer', 'spring']::text[], false, 'plate-white', 'published', false, 1860, 'editor'
),
(
  $s$supe-me-hithra-dhe-veze$s$, 'sq', $s$Supë me hithra dhe vezë$s$,
  $s$Supë e gjelbër pranverore me hithra, patate dhe vezë të rrahur.$s$,
  24, 60, 'family', array['puree']::text[], array['lunch', 'dinner']::text[], 15, 25,
  $s$5 porcione$s$, 3,
  $s$[{"name":"hithra të reja","amount":150,"unit":"g","food_key":"nettles"},{"name":"patate","amount":2,"unit":"copë","food_key":"potato"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"},{"name":"kos i plotë","amount":100,"unit":"g","food_key":"yogurt"}]$s$::jsonb,
  array[
    $s$Me doreza, lani hithrat dhe hiqni kërcellin.$s$,
    $s$Ziej qepën dhe patatet në 1 litër ujë 15 minuta, shto hithrat dhe ziej 5 minuta; bluaje.$s$,
    $s$Hidh vezën e rrahur duke përzier dhe ziej edhe 3 minuta, deri sa veza të jetë gatuar plotësisht.$s$,
    $s$Shërbeje me një lugë kos.$s$
  ]::text[],
  $s${"12+":"Me lugë, me bukë."}$s$::jsonb,
  array['egg', 'milk']::text[], array['vegetarian', 'gluten_free', 'nut_free']::text[], array['calcium', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Hithrat jepen vetëm të ziera mirë.$s$,
  $s$Të rriturit shtojnë piper dhe limon.$s$,
  array['spring']::text[], true, 'bowl-green', 'published', false, 1870, 'editor'
),
(
  $s$tofu-i-pjekur-me-perime$s$, 'sq', $s$Tofu i pjekur me perime$s$,
  $s$Shishqebap perimesh me tofu dhe kajotë në furrë, me salcë kosi.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 20, 25,
  $s$4 porcione$s$, 3,
  $s$[{"name":"tofu i fortë","amount":200,"unit":"g","food_key":"tofu"},{"name":"kajotë","amount":1,"unit":"copë","food_key":"chayote"},{"name":"spec i kuq","amount":1,"unit":"copë","food_key":"pepper"},{"name":"kungulleshkë","amount":1,"unit":"copë","food_key":"zucchini"},{"name":"vaj ulliri","amount":2,"unit":"lugë gjelle","food_key":"olive_oil"},{"name":"rigon","amount":0.5,"unit":"lugë çaji","food_key":"oregano"}]$s$::jsonb,
  array[
    $s$Prit tofun dhe perimet në kubikë të mëdhenj.$s$,
    $s$Përziej me vajin dhe rigonin.$s$,
    $s$Piqi në tavë në 200 °C për 25 minuta, duke i kthyer një herë.$s$
  ]::text[],
  $s${"12+":"Copa të buta, pa hell."}$s$::jsonb,
  array['soy']::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'calcium', 'iron']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Hiqi copat nga helli para se t'ia japësh fëmijës.$s$,
  $s$Të rriturit i hanë me bulgur dhe salcë kosi.$s$,
  array['summer']::text[], false, 'plate-green', 'published', false, 1880, 'editor'
),
(
  $s$kuskus-me-qiqra-kajsi-te-thata-dhe-kanelle$s$, 'sq', $s$Kuskus me qiqra, kajsi të thata dhe kanellë$s$,
  $s$Kuskus i ngrohtë me qiqra, kajsi të thata të grira dhe kanellë.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 10, 15,
  $s$4 porcione$s$, 3,
  $s$[{"name":"kuskus","amount":120,"unit":"g","food_key":"couscous"},{"name":"qiqra të ziera","amount":150,"unit":"g","food_key":"chickpeas"},{"name":"kajsi të thata","amount":4,"unit":"copë","food_key":"dried_apricots"},{"name":"kanellë","amount":0.25,"unit":"lugë çaji","food_key":"cinnamon"},{"name":"vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Hidh 150 ml ujë të vluar mbi kuskusin, mbuloje 5 minuta dhe shkrifëroje me pirun.$s$,
    $s$Grij kajsitë imët dhe ngrohi me qiqrat dhe kanellën në vaj 5 minuta.$s$,
    $s$Përziej me kuskusin.$s$
  ]::text[],
  $s${"12+":"Me lugë; qiqrat të shtypura lehtë për fëmijët e vegjël."}$s$::jsonb,
  array['wheat']::text[], array['vegetarian', 'dairy_free', 'egg_free', 'nut_free']::text[], array['fiber', 'iron', 'protein']::text[], true,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Qiqrat shtypen lehtë; kajsitë grihen.$s$,
  $s$Të rriturit shtojnë bajame të grira dhe nenexhik.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-yellow', 'published', false, 1890, 'editor'
),
(
  $s$pule-me-salce-kokosi-dhe-shafran-i-indise$s$, 'sq', $s$Pulë me salcë kokosi dhe shafran i Indisë$s$,
  $s$Pulë e butë në salcë kokosi me shafran i Indisë dhe perime, me oriz.$s$,
  24, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 15, 30,
  $s$5 porcione$s$, 3,
  $s$[{"name":"gjoks pule","amount":300,"unit":"g","food_key":"chicken"},{"name":"qumësht kokosi","amount":200,"unit":"ml","food_key":"coconut_milk"},{"name":"shafran i Indisë","amount":0.5,"unit":"lugë çaji","food_key":"turmeric"},{"name":"karotë","amount":1,"unit":"copë","food_key":"carrot"},{"name":"spinaq","amount":60,"unit":"g","food_key":"spinach"},{"name":"oriz","amount":150,"unit":"g","food_key":"rice"}]$s$::jsonb,
  array[
    $s$Prite pulën në kubikë dhe kaurdise me pak vaj 5 minuta.$s$,
    $s$Shto karotën e grirë, shafranin dhe qumështin e kokosit; ziej 15 minuta, deri sa pula të jetë gatuar plotësisht.$s$,
    $s$Shto spinaqin në 2 minutat e fundit.$s$,
    $s$Shërbeje me oriz të zier.$s$
  ]::text[],
  $s${"12+":"Pulë në copa të vogla me oriz dhe salcë."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'protein', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Pula pritet në copa të vogla.$s$,
  $s$Të rriturit shtojnë xhenxhefil, hudhër dhe djegës.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-yellow', 'published', false, 1900, 'editor'
),
(
  $s$petulla-me-bathe-dhe-gjize$s$, 'sq', $s$Petulla me bathë dhe gjizë$s$,
  $s$Petulla jeshile me bathë të qëruara, gjizë dhe kopër.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 20, 15,
  $s$10 petulla$s$, 3,
  $s$[{"name":"bathë të qëruara","amount":150,"unit":"g","food_key":"fava_beans"},{"name":"gjizë","amount":100,"unit":"g","food_key":"gjize"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"},{"name":"miell gruri","amount":40,"unit":"g","food_key":"wheat_flour"},{"name":"kopër","amount":1,"unit":"lugë gjelle","food_key":"dill"}]$s$::jsonb,
  array[
    $s$Nëse në familje ka favizëm (mungesë e G6PD), pyet mjekun para se t'ia japësh bathë.$s$,
    $s$Ziej bathët 5 minuta, hiq lëkurën e hollë dhe shtypi.$s$,
    $s$Përziej me gjizën, vezën, miellin dhe koprën.$s$,
    $s$Piq lugë brumi në tigan me pak vaj, 3 minuta nga çdo anë, deri sa veza të jetë gatuar plotësisht.$s$
  ]::text[],
  $s${"12+":"Petulla të prera."}$s$::jsonb,
  array['egg', 'milk', 'wheat']::text[], array['vegetarian', 'nut_free']::text[], array['protein', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Bathët shtypen krejt.$s$,
  $s$Të rriturit i hanë me kos me hudhër.$s$,
  array['spring']::text[], false, 'plate-green', 'published', false, 1910, 'editor'
),
(
  $s$ragu-me-mish-dreri-dhe-makarona-integrale$s$, 'sq', $s$Ragu me mish dreri dhe makarona integrale$s$,
  $s$Salcë e trashë me mish dreri dhe perime, me makarona integrale.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 15, 50,
  $s$6 porcione$s$, 3,
  $s$[{"name":"mish dreri i grirë","amount":300,"unit":"g","food_key":"venison"},{"name":"makarona integrale","amount":200,"unit":"g","food_key":"whole_wheat_pasta"},{"name":"domate","amount":4,"unit":"copë","food_key":"tomato"},{"name":"karotë","amount":1,"unit":"copë","food_key":"carrot"},{"name":"selino","amount":1,"unit":"copë","food_key":"celery"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"}]$s$::jsonb,
  array[
    $s$Kaurdis qepën, karotën dhe selinon e grira me pak vaj 8 minuta.$s$,
    $s$Shto mishin dhe gatuaje deri sa të marrë ngjyrë.$s$,
    $s$Shto domatet e grira dhe ziej 35 minuta, deri sa mishi të jetë gatuar plotësisht.$s$,
    $s$Shërbeje me makarona të ziera.$s$
  ]::text[],
  $s${"12+":"Makarona me salcë, të prera shkurt."}$s$::jsonb,
  array['wheat']::text[], array['dairy_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Makaronat zihen derisa të jenë të buta.$s$,
  $s$Të rriturit shtojnë parmixhan dhe verë të kuqe në salcë.$s$,
  array['autumn', 'winter']::text[], false, 'plate-red', 'published', false, 1920, 'editor'
),
(
  $s$muffina-me-banane-dhe-kokos$s$, 'sq', $s$Muffina me banane dhe kokos$s$,
  $s$Muffina të buta me banane, kokos të grirë dhe tërshërë, pa sheqer.$s$,
  24, 60, 'family', array['blw']::text[], array['breakfast', 'snack']::text[], 15, 25,
  $s$12 muffina të vogla$s$, 3,
  $s$[{"name":"banane shumë të pjekura","amount":2,"unit":"copë","food_key":"banana"},{"name":"qumësht kokosi","amount":100,"unit":"ml","food_key":"coconut_milk"},{"name":"kokos i grirë imët","amount":30,"unit":"g","food_key":"coconut"},{"name":"tërshërë","amount":120,"unit":"g","food_key":"oats"},{"name":"vezë","amount":1,"unit":"copë","food_key":"egg"}]$s$::jsonb,
  array[
    $s$Shtypi bananet dhe përziej me qumështin e kokosit dhe vezën.$s$,
    $s$Shto tërshërën dhe kokosin e grirë.$s$,
    $s$Hidhe në forma muffinash dhe piqi në 180 °C për 20–25 minuta, deri sa veza të jetë gatuar plotësisht.$s$
  ]::text[],
  $s${"12+":"Muffina të plota ose të prera përgjysmë."}$s$::jsonb,
  array['egg']::text[], array['vegetarian', 'dairy_free', 'nut_free']::text[], array['fiber', 'iron', 'protein']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kokosi grihet imët; jo copa të forta.$s$,
  $s$Të rriturit shtojnë copa çokollate.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-brown', 'published', false, 1930, 'editor'
),
(
  $s$sallate-me-rukole-dardhe-dhe-parmixhan$s$, 'sq', $s$Sallatë me rukolë, dardhë dhe parmixhan$s$,
  $s$Rukolë, dardhë e prerë hollë dhe parmixhan, me vaj ulliri.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch']::text[], 10, 0,
  $s$3 porcione$s$, 3,
  $s$[{"name":"rukolë","amount":40,"unit":"g","food_key":"arugula"},{"name":"dardhë e pjekur","amount":1,"unit":"copë","food_key":"pear"},{"name":"parmixhan i grirë","amount":1,"unit":"lugë gjelle","food_key":"parmesan"},{"name":"vaj ulliri","amount":1,"unit":"lugë gjelle","food_key":"olive_oil"}]$s$::jsonb,
  array[
    $s$Grije rukolën imët për fëmijët e vegjël.$s$,
    $s$Prite dardhën në feta të holla.$s$,
    $s$Përziej me vajin dhe spërkat parmixhanin.$s$
  ]::text[],
  $s${"12+":"Rukolë e grirë, dardhë në feta të holla."}$s$::jsonb,
  array['milk']::text[], array['vegetarian', 'gluten_free', 'egg_free', 'nut_free']::text[], array['calcium', 'vitamin_c', 'fiber']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Gjethet e rukolës grihen, që të mos ngjiten në qiellzë.$s$,
  $s$Të rriturit shtojnë arra dhe uthull balsamike.$s$,
  array['autumn']::text[], false, 'plate-green', 'published', false, 1940, 'editor'
),
(
  $s$fasule-te-bardha-me-midhje-dhe-domate$s$, 'sq', $s$Fasule të bardha me midhje dhe domate$s$,
  $s$Midhje të gatuara me fasule të bardha në salcë domatesh, me bukë.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 20, 25,
  $s$4 porcione$s$, 3,
  $s$[{"name":"midhje të freskëta","amount":500,"unit":"g","food_key":"mussels"},{"name":"fasule të bardha të ziera","amount":200,"unit":"g","food_key":"white_beans"},{"name":"domate","amount":3,"unit":"copë","food_key":"tomato"},{"name":"hudhër","amount":1,"unit":"copë","food_key":"garlic"},{"name":"majdanoz","amount":1,"unit":"lugë gjelle","food_key":"parsley"}]$s$::jsonb,
  array[
    $s$Pastroji midhjet dhe hidh ato që janë të hapura para gatimit.$s$,
    $s$Kaurdis hudhrën me pak vaj, shto domatet e grira dhe ziej 10 minuta.$s$,
    $s$Shto midhjet, mbuloje dhe gatuaji 6–8 minuta, deri sa të hapen dhe të jenë gatuar plotësisht; hidh ato që s'hapen.$s$,
    $s$Shto fasulet dhe majdanozin; nxirri midhjet nga guaska për fëmijën dhe prite.$s$
  ]::text[],
  $s${"12+":"Midhje të prera me fasule, me bukë."}$s$::jsonb,
  array['shellfish']::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['iron', 'vitamin_c', 'protein']::text[], false,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Midhjet nxirren nga guaska dhe priten në copa të vogla.$s$,
  $s$Të rriturit shtojnë verë të bardhë dhe djegës.$s$,
  array['summer', 'autumn']::text[], false, 'bowl-red', 'published', false, 1950, 'editor'
),
(
  $s$buke-pita-me-humus-dhe-perime-te-pjekura$s$, 'sq', $s$Bukë pita me humus dhe perime të pjekura$s$,
  $s$Pita me humus pa kripë dhe perime të pjekura.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch']::text[], 15, 30,
  $s$4 porcione$s$, 3,
  $s$[{"name":"bukë pita","amount":2,"unit":"copë","food_key":"pita"},{"name":"qiqra të ziera","amount":200,"unit":"g","food_key":"chickpeas"},{"name":"tahini","amount":1,"unit":"lugë gjelle","food_key":"tahini"},{"name":"lëng limoni","amount":1,"unit":"lugë gjelle","food_key":"lemon"},{"name":"spec i kuq","amount":1,"unit":"copë","food_key":"pepper"},{"name":"kungulleshkë","amount":1,"unit":"copë","food_key":"zucchini"}]$s$::jsonb,
  array[
    $s$Piqi specin dhe kungulleshkën e prera me pak vaj në 200 °C për 25 minuta.$s$,
    $s$Bluaj qiqrat me tahinin, limonin dhe pak ujë deri sa humusi të jetë i lëmuar.$s$,
    $s$Lyeje pitën me humus dhe shto perimet.$s$
  ]::text[],
  $s${"12+":"Shirita pite me humus dhe perime të buta."}$s$::jsonb,
  array['sesame', 'wheat']::text[], array['vegetarian', 'dairy_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron', 'vitamin_c']::text[], false,
  $s$Në frigorifer deri në 2 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje dhe përzieje; provoje para se ta japësh.$s$,
  $s$Perimet duhet të jenë të buta.$s$,
  $s$Të rriturit shtojnë djegës dhe ullinj.$s$,
  array['summer']::text[], false, 'plate-orange', 'published', false, 1960, 'editor'
),
(
  $s$supe-me-oriz-te-eger-dhe-kerpudha$s$, 'sq', $s$Supë me oriz të egër dhe kërpudha$s$,
  $s$Supë kremoze me oriz të egër, kërpudha dhe pulë.$s$,
  24, 60, 'family', array['puree']::text[], array['lunch', 'dinner']::text[], 15, 50,
  $s$5 porcione$s$, 3,
  $s$[{"name":"oriz i egër","amount":60,"unit":"g","food_key":"wild_rice"},{"name":"kërpudha pleurotus","amount":150,"unit":"g","food_key":"oyster_mushrooms"},{"name":"gjoks pule","amount":150,"unit":"g","food_key":"chicken"},{"name":"qumësht","amount":200,"unit":"ml","food_key":"milk"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"},{"name":"trumzë","amount":0.5,"unit":"lugë çaji","food_key":"thyme"}]$s$::jsonb,
  array[
    $s$Ziej orizin e egër 45 minuta.$s$,
    $s$Kaurdis qepën dhe kërpudhat e grira me pak vaj 8 minuta.$s$,
    $s$Shto pulën në kubikë dhe 600 ml ujë, ziej 15 minuta, deri sa pula të jetë gatuar plotësisht.$s$,
    $s$Shto orizin, qumështin dhe trumzën dhe ngrohe pa e vluar.$s$
  ]::text[],
  $s${"12+":"Supë me copa të vogla, me lugë."}$s$::jsonb,
  array['milk']::text[], array['gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'iron', 'calcium']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Kërpudhat dhe pula priten imët.$s$,
  $s$Të rriturit shtojnë piper dhe parmixhan.$s$,
  array['autumn', 'winter']::text[], false, 'bowl-white', 'published', false, 1970, 'editor'
),
(
  $s$oriz-i-skuqur-me-perime-dhe-tempeh$s$, 'sq', $s$Oriz i skuqur me perime dhe tempeh$s$,
  $s$Oriz i skuqur lehtë me tempeh, bizele, karotë dhe vezë.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch', 'dinner']::text[], 15, 15,
  $s$4 porcione$s$, 3,
  $s$[{"name":"oriz i zier i ftohtë","amount":300,"unit":"g","food_key":"rice"},{"name":"tempeh","amount":100,"unit":"g","food_key":"tempeh"},{"name":"bizele","amount":80,"unit":"g","food_key":"peas"},{"name":"karotë","amount":1,"unit":"copë","food_key":"carrot"},{"name":"vezë","amount":2,"unit":"copë","food_key":"egg"},{"name":"qepë e njomë","amount":2,"unit":"copë","food_key":"spring_onion"}]$s$::jsonb,
  array[
    $s$Prit tempeh-un në kubikë të vegjël dhe kaurdise me pak vaj 5 minuta.$s$,
    $s$Shto karotën e grirë, bizelet dhe qepën e njomë, gatuaji 5 minuta.$s$,
    $s$Shto orizin, pastaj vezët e rrahura, dhe përziej deri sa vezët të jenë gatuar plotësisht.$s$
  ]::text[],
  $s${"12+":"Me lugë."}$s$::jsonb,
  array['egg', 'soy']::text[], array['vegetarian', 'dairy_free', 'gluten_free', 'nut_free']::text[], array['protein', 'fiber', 'iron']::text[], false,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Tempeh-u pritet në kubikë të vegjël.$s$,
  $s$Të rriturit shtojnë salcë soje dhe susam.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'bowl-yellow', 'published', false, 1980, 'editor'
),
(
  $s$mish-vici-me-laker-dhe-patate$s$, 'sq', $s$Mish viçi me lakër dhe patate$s$,
  $s$Gjellë e ngrohtë me copa viçi, lakër dhe patate.$s$,
  24, 60, 'family', array['puree', 'blw']::text[], array['lunch', 'dinner']::text[], 15, 75,
  $s$6 porcione$s$, 3,
  $s$[{"name":"mish viçi","amount":300,"unit":"g","food_key":"veal"},{"name":"lakër","amount":300,"unit":"g","food_key":"cabbage"},{"name":"patate","amount":3,"unit":"copë","food_key":"potato"},{"name":"qepë","amount":1,"unit":"copë","food_key":"onion"},{"name":"piper i kuq i ëmbël","amount":0.5,"unit":"lugë çaji","food_key":"paprika"}]$s$::jsonb,
  array[
    $s$Prite mishin në kubikë të vegjël dhe kaurdise me qepën me pak vaj.$s$,
    $s$Shto 800 ml ujë dhe piperin e kuq, ziej 45 minuta.$s$,
    $s$Shto lakrën e grirë dhe patatet e prera, ziej edhe 30 minuta, deri sa mishi të jetë gatuar plotësisht dhe i butë.$s$
  ]::text[],
  $s${"12+":"Copa të vogla mishi me perime."}$s$::jsonb,
  array[]::text[], array['dairy_free', 'gluten_free', 'egg_free', 'nut_free']::text[], array['protein', 'vitamin_c', 'fiber']::text[], true,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$Në enë të mbyllur, deri në 1 muaj.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Mishi pritet në copa të vogla dhe të buta.$s$,
  $s$Të rriturit shtojnë djegës dhe bukë misri.$s$,
  array['autumn', 'winter']::text[], true, 'bowl-brown', 'published', false, 1990, 'editor'
),
(
  $s$buke-thekre-me-sardele-dhe-domate$s$, 'sq', $s$Bukë thekre me sardele dhe domate$s$,
  $s$Bukë thekre e thekur me sardele të shtypura dhe domate.$s$,
  24, 60, 'family', array['blw']::text[], array['lunch']::text[], 10, 3,
  $s$2 porcione$s$, 2,
  $s$[{"name":"bukë thekre","amount":2,"unit":"copë","food_key":"rye_bread"},{"name":"sardele në vaj ulliri pa kripë të shtuar","amount":60,"unit":"g","food_key":"sardines"},{"name":"domate","amount":1,"unit":"copë","food_key":"tomato"},{"name":"lëng limoni","amount":1,"unit":"lugë çaji","food_key":"lemon"}]$s$::jsonb,
  array[
    $s$Shtypi sardelet me pirun dhe hiq kockat e mëdha.$s$,
    $s$Theke bukën dhe lyeje me sardele.$s$,
    $s$Shto domaten e prerë hollë dhe pak lëng limoni.$s$
  ]::text[],
  $s${"12+":"Shirita buke me sardele të shtypura."}$s$::jsonb,
  array['fish', 'wheat']::text[], array['dairy_free', 'egg_free', 'nut_free']::text[], array['protein', 'vitamin_c', 'fiber']::text[], false,
  $s$Në frigorifer deri në 1 ditë, në enë të mbyllur.$s$,
  $s$S'ngrihet mirë: gatuaje të freskët.$s$,
  $s$Ngroje mirë derisa të nxehet në mes, pastaj lëre të ftohet pak.$s$,
  $s$Sardelet shtypen mirë; kockat e mëdha hiqen.$s$,
  $s$Të rriturit shtojnë qepë të kuqe dhe piper.$s$,
  array['autumn', 'winter', 'spring', 'summer']::text[], false, 'plate-red', 'published', false, 2000, 'editor'
)
on conflict (slug) do nothing;
