import AsyncStorage from "@react-native-async-storage/async-storage";
import { REGION_NAMES, firstListGroups, foldName, usedInRegion } from "@/lib/parent/regionNames";

/**
 * Emra për bebe, me kuptimin në të dyja gjuhët. Vetëm emra që kuptimin e kanë të qartë (fjalë shqipe, figura dhe vende
 * të njohura, ose origjinë e dokumentuar); kur origjina është e diskutueshme, emri s'është në listë.
 */
export type NameGender = "f" | "m";
export type NameOrigin = "sq" | "la" | "gr" | "he" | "ar" | "de" | "fa" | "tr" | "en" | "cel" | "nor" | "fi" | "sl" | "hu";
export type BabyName = { name: string; gender: NameGender; sq: string; en: string; origin: NameOrigin; groups: string[] };

const ROWS: [string, NameGender, string, string, NameOrigin][] = [
  ["Alba", "f", "agim, bardhësi", "dawn, whiteness", "la"],
  ["Albana", "f", "nga Albani, banorja e Arbrit", "from Alban, an Albanian", "sq"],
  ["Albulena", "f", "lumë dhe vendi i betejës së Skënderbeut më 1457", "a river, site of Skanderbeg's 1457 battle", "sq"],
  ["Amelia", "f", "punë, zell", "work, effort", "de"],
  ["Amina", "f", "e besueshme", "trustworthy", "ar"],
  ["Ana", "f", "hir, mirësi", "grace", "he"],
  ["Arbëresha", "f", "nga Arbëria, emri i vjetër i vendit tonë", "from Arbëria, the old name of Albania", "sq"],
  ["Ardita", "f", "ditë e artë", "golden day", "sq"],
  ["Arjeta", "f", "jetë e artë", "golden life", "sq"],
  ["Arta", "f", "e artë", "golden", "sq"],
  ["Aurora", "f", "agim", "dawn", "la"],
  ["Besa", "f", "besë, fjalë e dhënë", "word of honor", "sq"],
  ["Besarta", "f", "besë e artë", "golden promise", "sq"],
  ["Blerina", "f", "gjelbërim", "greenery", "sq"],
  ["Blerta", "f", "e gjelbër", "green", "sq"],
  ["Bora", "f", "borë", "snow", "sq"],
  ["Dafina", "f", "dafinë", "laurel", "sq"],
  ["Dardana", "f", "nga Dardania", "from Dardania", "sq"],
  ["Diellza", "f", "diell i vogël", "little sun", "sq"],
  ["Dita", "f", "ditë", "day", "sq"],
  ["Donika", "f", "gruaja e Skënderbeut, Donika Kastrioti", "Skanderbeg's wife, Donika Kastrioti", "sq"],
  ["Drita", "f", "dritë", "light", "sq"],
  ["Dhurata", "f", "dhuratë", "gift", "sq"],
  ["Elira", "f", "e lirë", "free", "sq"],
  ["Emma", "f", "e tërë, e plotë", "whole", "de"],
  ["Era", "f", "erë", "wind", "sq"],
  ["Eva", "f", "jetë", "life", "he"],
  ["Fatbardha", "f", "me fat të bardhë", "fortunate", "sq"],
  ["Fjolla", "f", "fjollë bore", "snowflake", "sq"],
  ["Flaka", "f", "flakë", "flame", "sq"],
  ["Flora", "f", "perëndesha e luleve", "goddess of flowers", "la"],
  ["Flutura", "f", "flutur", "butterfly", "sq"],
  ["Genta", "f", "nga Genti, mbreti ilir", "from Gent, the Illyrian king", "sq"],
  ["Hana", "f", "hënë", "moon", "sq"],
  ["Ilira", "f", "ilire", "Illyrian", "sq"],
  ["Iris", "f", "ylber", "rainbow", "gr"],
  ["Jasmina", "f", "jasemin", "jasmine", "fa"],
  ["Jehona", "f", "jehonë", "echo", "sq"],
  ["Jeta", "f", "jetë", "life", "sq"],
  ["Kaltrina", "f", "e kaltër", "blue", "sq"],
  ["Klea", "f", "lavdi", "glory", "gr"],
  ["Lejla", "f", "natë", "night", "ar"],
  ["Lira", "f", "e lirë", "free", "sq"],
  ["Liridona", "f", "që e do lirinë", "one who loves freedom", "sq"],
  ["Luljeta", "f", "lule e jetës", "flower of life", "sq"],
  ["Lumnije", "f", "lumturi", "happiness", "sq"],
  ["Majlinda", "f", "e lindur në maj", "born in May", "sq"],
  ["Manushaqe", "f", "manushaqe", "violet", "sq"],
  ["Melisa", "f", "bletë", "honey bee", "gr"],
  ["Mimoza", "f", "lulja mimozë", "mimosa flower", "sq"],
  ["Mirjeta", "f", "jetë e mirë", "good life", "sq"],
  ["Mirlinda", "f", "e lindur mbarë", "well born", "sq"],
  ["Mjellma", "f", "mjellmë", "swan", "sq"],
  ["Nura", "f", "dritë", "light", "ar"],
  ["Olivia", "f", "ulli", "olive tree", "la"],
  ["Pranvera", "f", "pranverë", "spring", "sq"],
  ["Qëndresa", "f", "qëndresë", "resilience", "sq"],
  ["Rina", "f", "rini", "youth", "sq"],
  ["Rrezarta", "f", "rreze e artë", "golden ray", "sq"],
  ["Rudina", "f", "rudinë, livadh mali", "mountain meadow", "sq"],
  ["Sara", "f", "princeshë", "princess", "he"],
  ["Shega", "f", "shegë", "pomegranate", "sq"],
  ["Shpresa", "f", "shpresë", "hope", "sq"],
  ["Sofia", "f", "urtësi", "wisdom", "gr"],
  ["Stela", "f", "yll", "star", "la"],
  ["Teuta", "f", "mbretëresha ilire", "the Illyrian queen", "sq"],
  ["Trëndafile", "f", "trëndafil", "rose", "sq"],
  ["Valbona", "f", "lumi Valbonë", "the Valbona river", "sq"],
  ["Vera", "f", "verë, stina", "summer", "sq"],
  ["Vesa", "f", "vesë", "dew", "sq"],
  ["Vjollca", "f", "vjollcë", "violet", "sq"],
  ["Vlora", "f", "qyteti i Vlorës", "the city of Vlora", "sq"],
  ["Yllka", "f", "yll", "star", "sq"],
  ["Zana", "f", "zanë mali", "mountain fairy", "sq"],
  ["Adrian", "m", "nga Adria", "from Adria", "la"],
  ["Agim", "m", "agim", "dawn", "sq"],
  ["Agron", "m", "mbreti ilir", "the Illyrian king", "sq"],
  ["Alban", "m", "banor i Arbrit", "an Albanian", "sq"],
  ["Aleksandër", "m", "mbrojtës i njerëzve", "defender of people", "gr"],
  ["Altin", "m", "ar, flori", "gold", "tr"],
  ["Amir", "m", "princ, prijës", "prince, commander", "ar"],
  ["Andrea", "m", "burrëror", "manly", "gr"],
  ["Arbër", "m", "emri i vjetër i shqiptarëve", "the old name of the Albanians", "sq"],
  ["Arben", "m", "nga Arbri", "from Arbër", "sq"],
  ["Ardian", "m", "nga Ardianët, fis ilir", "from the Ardiaei, an Illyrian tribe", "sq"],
  ["Ardit", "m", "ditë e artë", "golden day", "sq"],
  ["Artan", "m", "i artë", "golden", "sq"],
  ["Bardhyl", "m", "mbreti ilir, yll i bardhë", "the Illyrian king, white star", "sq"],
  ["Bashkim", "m", "bashkim", "unity", "sq"],
  ["Besim", "m", "besim", "belief", "sq"],
  ["Besnik", "m", "besnik", "loyal", "sq"],
  ["Blerim", "m", "gjelbërim", "greenery", "sq"],
  ["Bujar", "m", "bujar", "generous", "sq"],
  ["Burim", "m", "burim", "spring, source", "sq"],
  ["Butrint", "m", "qyteti antik", "the ancient city", "sq"],
  ["Daniel", "m", "Zoti është gjykatësi im", "God is my judge", "he"],
  ["Dardan", "m", "nga Dardania", "from Dardania", "sq"],
  ["David", "m", "i dashur", "beloved", "he"],
  ["Diell", "m", "diell", "sun", "sq"],
  ["Drin", "m", "lumi Drin", "the Drin river", "sq"],
  ["Dritan", "m", "dritë", "light", "sq"],
  ["Driton", "m", "ndriçon", "he shines", "sq"],
  ["Emin", "m", "i besueshëm", "trustworthy", "ar"],
  ["Endrit", "m", "që ndrit", "shining", "sq"],
  ["Fatmir", "m", "fat i mirë", "good luck", "sq"],
  ["Fatos", "m", "trim", "brave", "sq"],
  ["Feliks", "m", "i lumtur", "happy", "la"],
  ["Fisnik", "m", "fisnik", "noble", "sq"],
  ["Flamur", "m", "flamur", "flag", "sq"],
  ["Gent", "m", "mbreti ilir", "the Illyrian king", "sq"],
  ["Gëzim", "m", "gëzim", "joy", "sq"],
  ["Gjergj", "m", "Gjergj Kastrioti; punëtor i tokës", "Gjergj Kastrioti; farmer", "gr"],
  ["Gjon", "m", "Zoti është i mëshirshëm", "God is gracious", "he"],
  ["Ilir", "m", "ilir", "Illyrian", "sq"],
  ["Jetmir", "m", "jetë e mirë", "good life", "sq"],
  ["Jeton", "m", "jeton", "he lives", "sq"],
  ["Karim", "m", "bujar", "generous", "ar"],
  ["Kastriot", "m", "mbiemri i Skënderbeut", "Skanderbeg's family name", "sq"],
  ["Korab", "m", "mali më i lartë në Shqipëri", "the highest mountain in Albania", "sq"],
  ["Krenar", "m", "krenar", "proud", "sq"],
  ["Kreshnik", "m", "hero i këngëve epike", "hero of the epic songs", "sq"],
  ["Kushtrim", "m", "kushtrim", "call to arms", "sq"],
  ["Lavdim", "m", "lavdi", "glory", "sq"],
  ["Leka", "m", "nga Lekë Dukagjini, Aleksandër", "from Lekë Dukagjini, Alexander", "sq"],
  ["Leon", "m", "luan", "lion", "gr"],
  ["Liam", "m", "mbrojtës i vendosur", "resolute protector", "de"],
  ["Liridon", "m", "që e do lirinë", "one who loves freedom", "sq"],
  ["Lirim", "m", "çlirim", "liberation", "sq"],
  ["Lis", "m", "lis", "oak", "sq"],
  ["Luan", "m", "luan", "lion", "sq"],
  ["Lulzim", "m", "lulëzim", "blooming", "sq"],
  ["Malik", "m", "sundues", "king", "ar"],
  ["Noah", "m", "prehje, qetësi", "rest, comfort", "he"],
  ["Pëllumb", "m", "pëllumb", "dove", "sq"],
  ["Petrit", "m", "petrit, shpend grabitqar", "falcon", "sq"],
  ["Pirro", "m", "mbreti i Epirit", "the king of Epirus", "gr"],
  ["Rilind", "m", "rilindje", "rebirth", "sq"],
  ["Rinor", "m", "rinor", "youthful", "sq"],
  ["Rron", "m", "rron, jeton", "he lives", "sq"],
  ["Shkëlzen", "m", "majë në Alpet shqiptare", "a peak in the Albanian Alps", "sq"],
  ["Shpend", "m", "shpend", "bird", "sq"],
  ["Shpëtim", "m", "shpëtim", "rescue", "sq"],
  ["Skënder", "m", "nga Skënderbeu, Aleksandër", "from Skanderbeg, Alexander", "sq"],
  ["Sokol", "m", "sokol", "falcon", "sq"],
  ["Taulant", "m", "nga Taulantët, fis ilir", "from the Taulantii, an Illyrian tribe", "sq"],
  ["Tomor", "m", "mali i Tomorit", "Mount Tomorr", "sq"],
  ["Trim", "m", "trim", "brave", "sq"],
  ["Urim", "m", "urim", "good wish", "sq"],
  ["Viktor", "m", "fitues", "winner", "la"],
  ["Yll", "m", "yll", "star", "sq"],
  ["Ylber", "m", "ylber", "rainbow", "sq"],
];

/** Çelësi i renditjes llogaritet një herë për emër: me qindra emra, `localeCompare` te çdo krahasim e vonon hapjen. */
export const BABY_NAMES: BabyName[] = [
  ...ROWS.map(([name, gender, sq, en, origin]): BabyName => ({ name, gender, sq, en, origin, groups: firstListGroups(name) })),
  ...REGION_NAMES,
]
  .map((n) => ({ n, key: foldName(n.name) }))
  .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
  .map(({ n }) => n);

export type NameFilter = { gender: NameGender | "all"; query: string; albanianOnly: boolean; region: string | null; saved: ReadonlySet<string> | null };

/** Kërkimi gjen emrin dhe kuptimin, edhe pa "ë/ç". Emrat që nisin me kërkimin dalin të parët.
 * Vendi ngushton vetëm shfletimin: kërkimi dhe të ruajturit shohin gjithë listën, me emrat e vendit përpara. */
export function filterNames(f: NameFilter, lang: "sq" | "en", names: BabyName[] = BABY_NAMES): BabyName[] {
  const q = foldName(f.query);
  const region = f.region;
  const list = names.filter(
    (n) =>
      (f.gender === "all" || n.gender === f.gender) &&
      (!f.albanianOnly || n.origin === "sq") &&
      (!region || !!q || !!f.saved || usedInRegion(n, region)) &&
      (!f.saved || f.saved.has(n.name)) &&
      (!q || foldName(n.name).includes(q) || foldName(n[lang]).includes(q)),
  );
  if (!q) return list;
  const starts = (n: BabyName) => (foldName(n.name).startsWith(q) ? 0 : 2) + (!region || usedInRegion(n, region) ? 0 : 1);
  return [...list].sort((a, b) => starts(a) - starts(b));
}

export const NAMES_KEY = "bebix_baby_names_v1";

export async function loadSavedNames(): Promise<string[]> {
  try {
    const v: unknown = JSON.parse((await AsyncStorage.getItem(NAMES_KEY)) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export async function saveNames(names: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(NAMES_KEY, JSON.stringify(names));
  } catch {
    // Pa ruajtje: zgjedhja mbetet në ekran.
  }
}
