-- Mëso: përmbajtja e parë e publikuar (12 dhjetor 2026).
--
-- Burimet (lexuar më 12 dhjetor 2026):
--   * Javët 4–40: NHS, "Pregnancy week by week"
--       https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/
--       https://www.nhs.uk/pregnancy/week-by-week/
--   * Muajt pas lindjes: CDC, "Milestones" (2, 4, 6, 9 dhe 12 muaj)
--       https://www.cdc.gov/act-early/milestones/index.html
--   * Shenjat e rrezikut: NHS (gjakderdhja, preeklampsia, lëvizjet e bebës, shenjat e lindjes,
--     trupi pas lindjes, psikoza pas lindjes) dhe CDC/ACOG (Urgent Maternal Warning Signs).
--     Numri i urgjencës te app-i është 112 (në vend të 999 të Britanisë).
--
-- KUJDES: tekstet janë përkthim dhe përmbledhje e faqeve të mësipërme, jo të kontrolluara nga mjeku.
-- `verified_by` mbetet bosh deri sa t'i lexojë një mjek ose mami.
--
-- Mund të ekzekutohet dy herë: çdo rresht futet vetëm kur s'ekziston. Asgjë nuk fshihet.
-- Kthimi mbrapa: supabase/rollbacks/20261212090000_learn_content_nhs_rollback.sql

-- --- 1) JAVËT 4–40 (NHS) ---------------------------------------------------------------
insert into public.learn_content (kind, phase, lang, week, title, summary, body, source, sort_order, is_published)
select 'week', 'pregnancy', 'sq', v.week, v.title, v.summary, v.body, 'NHS', v.week, true
from (values
(4, 'Sa një farë lulëkuqeje',
 'Embrioni është rreth 2 mm i gjatë.',
 'Embrioni mbrohet nga qesja amniotike, e mbushur me lëng që e mbron nga goditjet. Shtresa e jashtme do të bëhet më vonë placenta, që i sjell oksigjen dhe ushqim.

Testi i shtatzënisë në shtëpi mund ta tregojë shtatzëninë rreth 3 javë e gjysmë pas ngjizjes.

Merr 400 mikrogramë acid folik në ditë, të paktën deri në javën 12.'),
(5, 'Zemra e vogël fillon të formohet',
 'Embrioni është rreth 2 mm, sa një farë susami.',
 'Zemra e vogël po formohet dhe rreth kësaj kohe rreh për herë të parë. Truri dhe palca kurrizore formohen shpejt, dhe po krijohet placenta.

Dëshira të çuditshme për ushqim janë të zakonshme. Nëse të vjen të hash gjëra që s''janë ushqim, si dhe, fol me mjekun ose mamin.

Shqetësimet janë normale. Fol me mjekun ose mamin; ushtrimet e frymëmarrjes mund të ndihmojnë.'),
(6, 'Fillojnë krahët dhe këmbët',
 'Embrioni është rreth 6 mm, sa një kokërr bizele.',
 'Krahët dhe këmbët fillojnë si gunga të vogla. Shihen gropëza të vogla aty ku do të jenë veshët, një gungë te zemra dhe një fryrje aty ku do të jetë koka.

Për të përzierat e mëngjesit: 6 vakte të vogla në ditë, pushim dhe shumë ujë. Xhenxhefili mund të ndihmojë.

Nëse nuk mban dot asgjë në stomak, fol me mjekun ose mamin.'),
(7, 'Truri rritet më shpejt se trupi',
 'Embrioni është rreth 10 mm, sa një kokërr rrushi.',
 'Truri rritet më shpejt se pjesa tjetër e trupit dhe fillojnë të rriten qepallat. Embrioni krijon rreth 100 qeliza të reja truri në minutë.

Vazhdo me acidin folik çdo ditë dhe pi rreth 8 gota lëngje në ditë.

Synimi është 150 minuta lëvizje në javë. Mund të fillosh me 10 minuta në ditë.'),
(8, 'Embrioni bëhet fetus',
 'Rreth 16 mm, sa një mjedër.',
 'Koka e vogël ka filluar të drejtohet, dhe krahët zgjaten më shumë se këmbët. Rreth kësaj kohe embrioni quhet fetus.

Lodhja, të përzierat dhe urinimi i shpeshtë janë të zakonshme. Nëse të prishet gjumi, pi më shumë gjatë ditës dhe më pak në mbrëmje.

Vizita e parë te mamia ose mjeku zakonisht bëhet ndërmjet javëve 8 dhe 12.'),
(9, 'Qepallat mbrojnë sytë',
 'Rreth 22 mm, sa një luleshtrydhe.',
 'Sytë mbrohen nga qepallat dhe gjuha ka sytha të vegjël shijeje. Duart dhe këmbët po zhvillohen, por gishtat ende jo. Organet kryesore po zhvillohen dhe kockat fillojnë të formohen.

Hormonet e shtatzënisë janë në kulm dhe mund të të bëjnë të ndihesh keq. Kjo nuk zgjat përgjithmonë.

Ha pak e shpesh, me ushqime të shëndetshme. Pusho shumë dhe prano ndihmën që të ofrojnë.'),
(10, 'Zemra rreh 180 herë në minutë',
 'Rreth 30 mm, sa një kajsi e vogël.',
 'Zemra rreh rreth 180 herë në minutë, rreth 3 herë më shpejt se e jotja. Po formohen veshët, hunda ka dy vrima të vogla, dhe nofulla ka versione të vogla të dhëmbëve të qumështit.

Për fryrjen e barkut: 6 vakte të vogla në ditë, mos ha vonë në mbrëmje, ha ngadalë dhe ec pak pas ngrënies.

Djegia e stomakut është e zakonshme në shtatzëni.'),
(11, 'Gishtat ndahen',
 'Rreth 41 mm, sa një fik.',
 'Gishtat e duarve dhe të këmbëve po ndahen, me thonj të vegjël. Bebja shkelmon, por ti nuk e ndjen ende për disa javë.

Rreth kësaj kohe ofrohen analizat e gjakut, të urinës dhe matja e tensionit.

Ekografia e parë bëhet ndërmjet javëve 8 dhe 14. Nëse ke dhimbje të forta barku, shko te mjeku ose mamia sa më shpejt.'),
(12, 'Skeleti forcohet',
 'Rreth 5,4 cm, sa një kumbull.',
 'Rrahjet e zemrës shihen në ekografi dhe skeleti po kthehet në kockë. Organet gjenitale janë formuar, por zakonisht gjinia nuk shihet ende në ekografi.

Shumë gra ia tregojnë punëdhënësit pas javës 12.

Mendo ku do të lindësh. Fol me mjekun ose mamin edhe për kontracepsionin pas lindjes.'),
(13, 'Lëvizjet bëhen më të qëllimshme',
 'Rreth 7,4 cm, sa një pjeshkë.',
 'Vezoret ose testikujt janë zhvilluar plotësisht brenda trupit. Lëvizjet bëhen më të qëllimshme, por mund të mos i ndjesh deri rreth javës 17.

Fillo ushtrimet e muskujve të legenit. Ndihmojnë që të mos të rrjedhë urina kur qesh, teshtin ose kollitesh.

Kujdes nga infeksionet: shmang lisë së dhenve dhe rubeolën, lëre dikë tjetër të pastrojë rërën e maces, dhe mos ha mish të papjekur mirë ose djathë të papasterizuar.'),
(14, 'Koka bëhet më e rrumbullakët',
 'Rreth 8,5 cm, sa një kivi.',
 'Koka bëhet më e rrumbullakët dhe më në përpjesëtim me trupin. Bebja gëlltit lëngun amniotik dhe veshkat e nxjerrin si urinë.

Njolla të verdha në sytjena janë zakonisht kolostër, qumështi i parë. Pyet mjekun nëse të shqetësojnë.

Nga java 28, fli në krah. Deri atëherë, edhe gjumi në bark është në rregull.'),
(15, 'Sytë ndiejnë dritën',
 'Rreth 10 cm, sa një mollë.',
 'Mbi trup rritet një qime e butë që quhet lanugo, dhe fillojnë vetullat e qerpikët. Sytë ndiejnë dritën dhe fillon dëgjimi: bebja dëgjon zemrën dhe zhurmat e stomakut tënd.

Është kohë e mirë për ushtrimet e muskujve të legenit.

Mbaj 150 minuta lëvizje në javë. Mund të fillosh me 10 minuta në ditë.'),
(16, 'Krahët dhe këmbët lëvizin',
 'Rreth 11,6 cm, sa një avokado.',
 'Bebja fillon të bëjë grimasa, edhe pse nuk i kontrollon ende muskujt. Sistemi nervor zhvillohet, ndaj lëviz krahët dhe këmbët dhe mund të shtrëngojë grushtat.

Në vizitë të maten tensioni dhe urina, për shenjat e preeklampsisë. Mund ta dëgjosh zemrën e bebës për herë të parë.

Për kapsllëkun: ushqime me fibra, lëvizje dhe shumë ujë.'),
(17, 'Fillojnë thonjtë',
 'Rreth 12 cm, sa një shegë.',
 'Bebja lëviz sytë (qepallat mbeten mbyllur), reagon ndaj zhurmave të forta dhe hap e mbyll gojën. Fillojnë thonjtë, dhe bebja ka gjurmë gishtash që janë vetëm të sajat.

Shumë gra i ndiejnë lëvizjet e para ndërmjet javëve 18 dhe 24. Ndihen si flluska ose flutura.

Vijat e shtrirjes prekin deri në 8 nga 10 gra. Pas lindjes zakonisht zbehen.'),
(18, 'Bebja gëlltit dhe thith',
 'Rreth 14 cm, sa një spec.',
 'Po zhvillohen dëgjimi, ndjesia, refleksi i gëlltitjes dhe i thithjes. Bebja përdridhet dhe lëviz krahët e këmbët.

Ekografia e detajuar ofrohet rreth javëve 18–20. Shikon zhvillimin e bebës, por nuk i zbulon dot të gjitha problemet. Nuk dhemb.

Tensioni mund të jetë më i ulët. Mos u ngri menjëherë nga divani, se mund të të marrë mendja.'),
(19, 'Dhëmbët e përhershëm fillojnë',
 'Rreth 15 cm, sa një domate e madhe.',
 'Fillojnë të rriten dhëmbët e përhershëm, pas dhëmbëve të qumështit. Bebja po shton peshë.

Hormoni relaksinë i liron ligamentet, ndaj vrapimi mund të bëhet i pakëndshëm.

Për gjumin: fli në krah, mbaje barkun me jastëkë dhe vendos një jastëk ndërmjet gjunjëve. Ndaji shqetësimet me mjekun ose mamin.'),
(20, 'Gjysma e rrugës',
 'Rreth 25 cm nga koka te këmbët, sa një banane.',
 'Lëkura mbulohet me vernix, një shtresë e bardhë dhe e yndyrshme që e mbron. Bebja thith gishtin, dhe kështu stërvit thithjen që i duhet për t''u ushqyer pas lindjes.

Mund të kesh ekografinë e detajuar këtë javë. Kontrollohet edhe placenta.

Vaksina e kollës së mirë zakonisht ofrohet rreth javës 20 (nga java 16 deri te 32). E mbron bebën deri te vaksinat e veta.'),
(21, 'Bebja dëgjon zëra nga jashtë',
 'Rreth 27 cm, sa një karotë.',
 'Bebja tani është më e rëndë se placenta. Dëgjon zhurma dhe zëra nga jashtë barkut.

Ekuilibri mund të jetë më i dobët. Nëse rrëzohesh, njofto mjekun ose mamin sa më shpejt.

Ha 5 racione fruta dhe perime në ditë, dhe zgjidh ushqime me drithëra të plota, me pak yndyrë dhe pak sheqer.'),
(22, 'Mushkëritë stërviten',
 'Rreth 28 cm, sa një patate e ëmbël.',
 'Mushkëritë po zhvillohen dhe bebja stërvit frymëmarrjen. Gëlltit pak lëng amniotik, dhe sythat e shijes mund të ndikohen nga ajo që ha ti.

Nëse pi duhan, kërko ndihmë për ta lënë.

Thirr mjekun ose mamin menjëherë nëse ke dhimbje të forta ose gjakderdhje nga vagina.'),
(23, 'Njih ritmin e bebës',
 'Rreth 29 cm, sa një mango e madhe.',
 'Krahët dhe këmbët tani janë në përpjesëtim me trupin. Mëso ritmin e lëvizjeve të bebës. Nëse shkelmat pakësohen, fol me mamin ose mjekun.

Mund të kesh dhimbje te brinjët dhe të të marrë fryma më shpejt. Ndihmon të ngresh këmbët dhe të pushosh.

Përdor krem dielli 15+ dhe mbulohu në orët më të nxehta. Zëvendëso pak çaj e kafe me çajra frutash.'),
(24, 'Bebja mund të mbijetojë me ndihmë',
 'Rreth 30 cm, sa një kalli misri.',
 'Bebja tani konsiderohet e aftë për jetë: nëse lind tani, mund të mbijetojë me ndihmën e duhur. Repartet e të porsalindurve i ndihmojnë bebet e parakohshme të marrin frymë, të ushqehen, të mbahen ngrohtë dhe të luftojnë infeksionet.

Mund të fillosh të shkruash planin e lindjes.

Alkooli kalon te bebja. Rreziqet përfshijnë abortin, lindjen e parakohshme dhe peshën e ulët.'),
(25, 'Hiçka dhe kërcime',
 'Rreth 35 cm, sa një kungulleshë.',
 'Një zhurmë e fortë mund ta bëjë bebën të kërcejë dhe të shkelmojë. Bebja mund të ketë hiçka.

Ënjtja e fytyrës, duarve ose këmbëve zakonisht s''është e rrezikshme, por thuaja mjekut që të të masë tensionin për preeklampsinë.

Thirr mjekun ose mamin për dhimbje koke shumë të fortë, probleme me shikimin ose dhimbje poshtë brinjëve.'),
(26, 'Sytë hapen për herë të parë',
 'Rreth 36 cm, sa një kastravec.',
 'Sytë e bebës hapen për herë të parë dhe ajo mëson të pulsojë. Ngjyra e syve vjen nga gjenet dhe mund të ndryshojë edhe pas lindjes.

Nëse lëvizjet e bebës pakësohen ose ndalen, thirr mjekun ose maternitetin menjëherë.

Ngërçet e këmbëve shpesh vijnë natën. Provo ushtrime për shputën dhe kyçin, ose tërhiq gishtat e këmbës lart.'),
(27, 'Mushkëritë mund të marrin frymë',
 'Rreth 37 cm, sa një lulelakër.',
 'Mushkëritë tani mund të marrin frymë dhe bebja po mbushet. Organet piqen për jetën jashtë barkut.

Gjumi në krah është më mirë se në shpinë. Pas javës 28, gjumi në shpinë lidhet me rrezik më të lartë.

Nëse do të udhëtosh me avion, pyet kompaninë: pas kësaj jave shumë kompani kërkojnë vërtetim nga mjeku.'),
(28, 'Fillon tremujori i tretë',
 'Rreth 37,6 cm, sa një patëllxhan.',
 'Zemra e bebës rreh rreth 140 herë në minutë, dhe në lindje do të jetë rreth 130.

Djegia e stomakut është e zakonshme, dhe mund të ënjten kyçet, këmbët dhe fytyra. Ënjtjen kontrolloje te mjeku, për preeklampsinë.

Vazhdo ushtrimet e muskujve të legenit.'),
(29, 'Bebja është formuar plotësisht',
 'Rreth 38,6 cm, sa një kungull.',
 'Bebja është formuar plotësisht, dhe vernix-i që i mbulonte lëkurën fillon të zhduket.

Pusho në krah, me një jastëk nën bark dhe një tjetër ndërmjet këmbëve.

Bëj vaksinën e kollës së mirë para javës 33, nëse s''e ke bërë. Mund të fillosh planin e lindjes.'),
(30, 'Sytë fokusojnë',
 'Rreth 40 cm, sa një lakër.',
 'Sytë e bebës tani mund të fokusojnë, dhe shikimi vazhdon të zhvillohet brenda dhe jashtë barkut.

Problemet me gjumin dhe ëndrrat e çuditshme ndodhin shpesh. Nëse je nën stres, fol me mjekun ose mamin.

Mendo për rrobat e para të bebës dhe lexo për fazat e lindjes.'),
(31, 'Bebja njeh zërat',
 'Rreth 41 cm, sa një arrë kokosi.',
 'Bebja është shumë aktive dhe fillon të njohë zërat jashtë barkut.

Kontraktimet Braxton Hicks janë normale. Nëse janë të dhimbshme ose të rregullta, thirr mjekun ose mamin.

Mendo si do ta ushqesh bebën. Në krevatin e bebës mos vendos jastëkë ose jorganë.'),
(32, 'Bebja shton peshë',
 'Rreth 42 cm, sa një tufë selinoje.',
 'Bebja është formuar plotësisht, por i duhet të shtojë peshë. Ka shumë mundësi që tani të jetë me kokë poshtë.

Pas lindjes do të të pyesin për vitaminën K për bebën.

Nëse bebja ndalon së lëvizuri, kontakto mjekun ose spitalin sa më shpejt.'),
(33, 'Truri është zhvilluar plotësisht',
 'Rreth 44 cm, sa një ananas.',
 'Truri dhe sistemi nervor janë zhvilluar plotësisht. Kockat e kafkës mbeten të buta dhe të ndara deri rreth 12–18 muajsh.

Vetëm 1 në 20 beba lind në datën e pritur, ndaj përgatit çantën e spitalit.

Ruaj në telefon numrat e spitalit dhe të mjekut.'),
(34, 'Bebja rri e mbledhur',
 'Rreth 45 cm, sa një pjepër.',
 'Bebja rri e mbledhur, me këmbët e përkulura drejt gjoksit. Te djemtë, testikujt zbresin këtë javë.

Rreth kësaj jave ke një vizitë kontrolli.

Vazhdo të flesh në krah.'),
(35, 'Bebja mbushet',
 'Rreth 46 cm, sa një pjepër i madh.',
 'Bebja po bëhet më topolake, dhe kjo e mban ngrohtë pas lindjes. Lëvizjet duhet t''i ndjesh po aq fort dhe rregullisht si më parë.

Nëse lëvizjet ndryshojnë ose ndalen, fol menjëherë me mjekun ose mamin.

Mëso për mundësitë e qetësimit të dhimbjeve gjatë lindjes.'),
(36, 'Mushkëritë janë gati',
 'Rreth 47 cm, sa një sallatë jeshile.',
 'Mushkëritë ka shumë mundësi të jenë gati për të marrë frymë pa ndihmë. Bebja mund të thithë dhe të tretë qumështin e gjirit.

Në vizitë të maten tensioni, urina dhe madhësia e barkut. Mos i lër pas dore.

Kontrollo që çanta të jetë gati dhe shkruaj numrat e rëndësishëm.'),
(37, 'Shumica janë me kokë poshtë',
 'Rreth 49 cm, sa një presh.',
 'Rreth 95% e bebeve tani janë me kokë poshtë. Bebja provon shprehje të fytyrës.

Shenjat e lindjes: kontraktime ose shtrëngime, një rrjedhje me mukozë, dhimbje mesi, nevojë për tualet dhe plasja e ujërave.

Nëse kontraktimet Braxton Hicks bëhen të dhimbshme ose të rregullta, thirr mjekun ose mamin.'),
(38, 'Bebja ruan mekoniumin',
 'Rreth 50 cm.',
 'Bebja ruan në zorrë mekoniumin, jashtëqitjen e parë, që zakonisht del pas lindjes.

Në vizitë të maten barku, tensioni dhe proteina në urinë, për preeklampsinë.

Rreth 1 në 5 lindje fillon me nxitje mjekësore.'),
(39, 'Lëkura forcohet',
 'Rreth 51 cm, sa një shalqi.',
 'Lëkura e bebës merr një shtresë më të fortë dhe mbulohet me vernix.

Telefono spitalin ose mamin kur kontraktimet zgjasin të paktën 60 sekonda dhe vijnë çdo 5 minuta.

Thirr menjëherë nëse ke gjakderdhje, dhimbje koke të tmerrshme që s''kalon, dhimbje poshtë brinjëve, ose nëse bebja ndalon së lëvizuri.'),
(40, 'Data e pritur',
 'Rreth 51 cm, sa një kungull i madh.',
 'Lëvizjet e bebës nuk duhet të ngadalësohen ose të ndalen. Nëse ndodh, mund të jetë shenjë e rëndësishme që diçka nuk shkon: thirr menjëherë.

Nëse është bebja e parë, ke një vizitë këtë javë (tensioni, barku, urina).

Telefono spitalin kur kontraktimet zgjasin 60 sekonda dhe vijnë çdo 5 minuta. Nuk ka mënyra të provuara për ta nxitur lindjen në shtëpi në mënyrë të sigurt.')
) as v(week, title, summary, body)
where not exists (
  select 1 from public.learn_content c
  where c.kind = 'week' and c.week = v.week and c.source = 'NHS' and c.lang = 'sq'
);

-- --- 2) MUAJT PAS LINDJES (CDC) ---------------------------------------------------------
-- CDC: gjëra që i bëjnë shumica e fëmijëve (75% ose më shumë) deri në këtë moshë.
-- Muaji 1 tregon kartën e muajit 2; muajt 3, 5, 7, 8, 10, 11 tregojnë kartën e fundit të arritur.
insert into public.learn_content (kind, phase, lang, month, title, summary, body, source, sort_order, is_published)
select 'month', 'postpartum', 'sq', v.month, v.title, v.summary, v.body, 'CDC', v.month, true
from (values
(2, 'Rreth 2 muajsh',
 'Bebja të shikon në fytyrë dhe qetësohet kur i flet.',
 'Shumica e bebeve deri në 2 muaj:
- qetësohen kur u flet ose kur i merr në krah;
- të shikojnë në fytyrë;
- e mbajnë kokën lart kur janë në bark.

Çdo bebe ka ritmin e vet. Nëse ke shqetësime për zhvillimin, fol me pediatrin.'),
(4, 'Rreth 4 muajsh',
 'Bebja buzëqesh vetë dhe nxjerr tinguj.',
 'Shumica e bebeve deri në 4 muaj:
- buzëqeshin vetë për të të tërhequr vëmendjen;
- nxjerrin tinguj si "uuu" dhe "aaa";
- e mbajnë kokën drejt pa mbështetje kur i mban në krah.

Çdo bebe ka ritmin e vet. Nëse ke shqetësime për zhvillimin, fol me pediatrin.'),
(6, 'Rreth 6 muajsh',
 'Bebja qesh dhe njeh njerëzit e afërt.',
 'Shumica e bebeve deri në 6 muaj:
- njohin njerëzit e afërt;
- qeshin;
- kthehen nga barku në shpinë.

Çdo bebe ka ritmin e vet. Nëse ke shqetësime për zhvillimin, fol me pediatrin.'),
(9, 'Rreth 9 muajsh',
 'Bebja kthehet kur e thërret në emër.',
 'Shumica e bebeve deri në 9 muaj:
- kthehen kur i thërret në emër;
- nxjerrin shumë tinguj si "mamama" dhe "bababa";
- ulen pa mbështetje.

Çdo bebe ka ritmin e vet. Nëse ke shqetësime për zhvillimin, fol me pediatrin.'),
(12, 'Rreth 1 vjeç',
 'Bebja përshëndet me dorë dhe ngrihet në këmbë.',
 'Shumica e fëmijëve deri në 1 vjeç:
- përshëndesin me dorë ("mirupafshim");
- i thërrasin prindit "mama", "baba" ose me një emër të veçantë;
- ngrihen në këmbë duke u mbajtur;
- ecin duke u mbajtur pas mobiljeve.

Çdo fëmijë ka ritmin e vet. Nëse ke shqetësime për zhvillimin, fol me pediatrin.')
) as v(month, title, summary, body)
where not exists (
  select 1 from public.learn_content c
  where c.kind = 'month' and c.month = v.month and c.source = 'CDC' and c.lang = 'sq'
);

-- --- 3) SHENJAT E RREZIKUT --------------------------------------------------------------
insert into public.learn_risk_signs (level, phase, lang, text, source, sort_order, is_published)
select v.level, v.phase, 'sq', v.text, v.source, v.sort_order, true
from (values
  -- Thirr 112 menjëherë
  ('emergency','both','Vështirësi në frymëmarrje','CDC, ACOG',1),
  ('emergency','both','Dhimbje në gjoks','CDC, ACOG',2),
  ('emergency','both','Konvulsione','CDC, ACOG',3),
  ('emergency','both','Mendime për t''i bërë keq vetes ose bebës','CDC, ACOG, NHS',4),
  ('emergency','pregnancy','Gjakderdhje e rëndë, ose gjakderdhje me dhimbje të fortë barku, dhimbje në sup ose të fikët','NHS',5),
  ('emergency','pregnancy','Bebja po vjen tani dhe ke nevojë të fortë për të shtyrë','NHS',6),
  ('emergency','postpartum','Pas lindjes: halucinacione, mendime të çuditshme ose konfuzion i fortë','NHS',7),
  -- Thirr mjekun ose maternitetin sot, pa pritur nesër
  ('doctor_today','pregnancy','Bebja lëviz më pak se zakonisht, ose nuk e ndjen fare','NHS',1),
  ('doctor_today','pregnancy','Gjakderdhje nga vagina, edhe e lehtë','NHS',2),
  ('doctor_today','pregnancy','Të plasin ujërat, sidomos nëse kanë erë ose ngjyrë','NHS',3),
  ('doctor_today','pregnancy','Kontraktime para javës 37','NHS',4),
  ('doctor_today','both','Dhimbje koke e fortë që s''kalon me qetësues, shikim i turbullt ose drita që vezullojnë','NHS',5),
  ('doctor_today','both','Dhimbje poshtë brinjëve, ose ënjtje e papritur e fytyrës, duarve ose këmbëve','NHS',6),
  ('doctor_today','postpartum','Pas lindjes: gjakderdhje e papritur ose shumë e madhe, ose mpiksje të mëdha gjaku','NHS',7),
  ('doctor_today','postpartum','Pas lindjes: temperaturë e lartë dhe bark që dhemb','NHS',8),
  ('doctor_today','both','Dhimbje, ënjtje ose skuqje në pulpën e njërës këmbë','NHS',9)
) as v(level, phase, text, source, sort_order)
where not exists (
  select 1 from public.learn_risk_signs r where r.level = v.level and r.text = v.text
);

-- Tri shenjat e para mund të ekzistojnë si draft nga migrimi i 26 nëntorit: publikohen edhe ato.
update public.learn_risk_signs
set is_published = true
where lang = 'sq' and level = 'emergency' and is_published = false
  and text in ('Vështirësi në frymëmarrje', 'Dhimbje në gjoks', 'Konvulsione');

-- --- 4) PUBLIKO DRAFTET ME BURIM NHS OSE CDC -------------------------------------------
-- Pyetjet "mit apo fakt" dhe "normale apo jo" që kanë si burim NHS ose CDC.
-- Ato me burime të tjera (revista, faqe tregtare) mbeten të papublikuara.
update public.learn_content
set is_published = true
where kind in ('myth_fact','normal_or_not')
  and is_published = false
  and (source ilike '%NHS%' or source ilike '%CDC%');

-- Javët e vjetra pa burim (5, 6, 8, 10, 14 ...) mbeten të papublikuara: i zëvendësojnë javët e NHS-së.
