-- Kthimi mbrapa i 20261212090000_learn_content_nhs.sql.
-- Heq vetëm rreshtat që shtoi ai migrim dhe i kthen draftet në "të papublikuara".

delete from public.learn_content where kind = 'week' and source = 'NHS' and lang = 'sq';
delete from public.learn_content where kind = 'month' and source = 'CDC' and lang = 'sq';

delete from public.learn_risk_signs
where lang = 'sq' and text in (
  'Vështirësi në frymëmarrje',
  'Dhimbje në gjoks',
  'Konvulsione',
  'Mendime për t''i bërë keq vetes ose bebës',
  'Gjakderdhje e rëndë, ose gjakderdhje me dhimbje të fortë barku, dhimbje në sup ose të fikët',
  'Bebja po vjen tani dhe ke nevojë të fortë për të shtyrë',
  'Pas lindjes: halucinacione, mendime të çuditshme ose konfuzion i fortë',
  'Bebja lëviz më pak se zakonisht, ose nuk e ndjen fare',
  'Gjakderdhje nga vagina, edhe e lehtë',
  'Të plasin ujërat, sidomos nëse kanë erë ose ngjyrë',
  'Kontraktime para javës 37',
  'Dhimbje koke e fortë që s''kalon me qetësues, shikim i turbullt ose drita që vezullojnë',
  'Dhimbje poshtë brinjëve, ose ënjtje e papritur e fytyrës, duarve ose këmbëve',
  'Pas lindjes: gjakderdhje e papritur ose shumë e madhe, ose mpiksje të mëdha gjaku',
  'Pas lindjes: temperaturë e lartë dhe bark që dhemb',
  'Dhimbje, ënjtje ose skuqje në pulpën e njërës këmbë'
);

update public.learn_content
set is_published = false
where kind in ('myth_fact','normal_or_not')
  and (source ilike '%NHS%' or source ilike '%CDC%');
