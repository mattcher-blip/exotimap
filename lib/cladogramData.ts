/**
 * Flaches, erweiterbares Datenmodell für das Beispielkladogramm.
 * Zeiten (`mya`) und Kurztexte dienen nur der Darstellung und sind gerundet.
 */

import { attachFamilyFans } from "@/lib/familyFans";
import { EXTRA_NODES, FAMILY_REPARENT } from "@/lib/plantFamilies";
import { searchCladogram } from "@/lib/cladogramSearch";
import { exactSynonym, foldTaxonName } from "@/lib/taxonSynonyms";
import { exactVernacular } from "@/lib/vernacularNames";

export type TaxonRank =
  | "clade"
  | "family"
  | "subfamily"
  | "genus"
  | "subgenus"
  | "section"
  | "species";

/** Auszug aus Darwin Core Taxon, nur die hier gepflegten Felder. */
export type DarwinCoreTaxon = {
  taxonID?: string;
  scientificName?: string;
  scientificNameAuthorship?: string;
  taxonomicStatus?: "accepted" | "synonym";
  acceptedNameUsage?: string;
  nomenclaturalCode?: "ICN";
};

export type UiLang = "de" | "en" | "pt" | "es" | "fr" | "it";
export type LangText = Partial<Record<UiLang, string>>;

export type TaxonNode = {
  id: string;
  name: string;
  rank: TaxonRank;
  parentId: string | null;
  cladeLabel?: string;
  synonyms?: string[];
  commonNames?: LangText;
  origin?: string;
  growthHabit?: string;
  /** Übersetzungen des Wuchses. Ohne Eintrag gilt `growthHabit`. */
  growthHabitByLang?: LangText;
  minTempC?: string;
  fruitNotes?: string;
  /** Übersetzungen der Fruchtnotizen. Ohne Eintrag gilt `fruitNotes`. */
  fruitNotesByLang?: LangText;
  /** Übersetzungen der Kurzbeschreibung. Ohne Eintrag gilt `summary` auf dem Datensatz. */
  descriptions?: LangText;
  graftingNotes?: string;
  /** Lokale Bilddatei oder hinterlegte Bild-URL. Ohne Eintrag bleibt der Platzhalter. */
  image?: string;
  /** Kurzer Merkmals-Hinweis, nur als Verdichtung eines bereits gepflegten Textes. */
  mark?: string;
  /** Restzähler einer Gattung. Kein Taxon, nur der noch nicht geladene Artenrest. */
  remainder?: number;
  /** Art nur im Zähler-Overlay, nicht im Hauptkladogramm. */
  shelf?: boolean;
  markByLang?: LangText;
  dwc?: DarwinCoreTaxon;
};

export function textByLang(locale: UiLang, localized: LangText | undefined, fallback?: string) {
  const pick = (code: UiLang) => localized?.[code]?.trim() || undefined;
  const own = pick(locale);
  if (own) return own;
  if (locale !== "en") {
    const english = pick("en");
    if (english) return english;
  }
  if (locale !== "de") {
    const german = pick("de");
    if (german) return german;
  }
  return fallback?.trim() || undefined;
}

export function commonName(taxon: { name: string; commonNames?: LangText }, locale: UiLang) {
  return textByLang(locale, taxon.commonNames, taxon.name) ?? taxon.name;
}

export function taxonImage(taxon: { image?: string }) {
  const src = taxon.image?.trim();
  return src || undefined;
}

/** Kurz-Tag für den Baum. Greift nur auf bereits gepflegte Felder zurück. */
export function taxonCue(taxon: TaxonRecord, locale: UiLang) {
  const mark = textByLang(locale, taxon.markByLang, taxon.mark);
  if (mark) return mark;
  const fruit = textByLang(locale, taxon.fruitNotesByLang, taxon.fruitNotes);
  if (fruit && fruit.length <= 52) return fruit;
  const growth = textByLang(locale, taxon.growthHabitByLang, taxon.growthHabit);
  if (growth && growth.length <= 46) return growth;
  return undefined;
}

export type GraftingStatus = "proven" | "experimental" | "incompatible";
export type VigorEffect = "dwarfing" | "neutral" | "vigorous";

export type GraftingRelation = {
  scionId: string;
  rootstockId: string;
  status: GraftingStatus;
  vigorEffect?: VigorEffect;
  method?: string;
  notes?: string;
};

/** Didaktische Zusatzfelder für die Zeitachse. Das fachliche Modell bleibt `TaxonNode`. */
export type TaxonRecord = TaxonNode & {
  mya: number;
  summary: string;
};

export const RANK_LABEL: Record<TaxonRank, string> = {
  clade: "Klade",
  family: "Familie",
  subfamily: "Unterfamilie",
  genus: "Gattung",
  subgenus: "Untergattung",
  section: "Sektion",
  species: "Art",
};

export const GRAFT_STATUS_LABEL: Record<GraftingStatus, string> = {
  proven: "Erprobt",
  experimental: "Experimentell",
  incompatible: "Inkompatibel",
};

export const VIGOR_LABEL: Record<VigorEffect, string> = {
  dwarfing: "Wuchs bremsend",
  neutral: "Wuchs neutral",
  vigorous: "Wuchs stark",
};

function eugeniaSpecies(
  epithet: string,
  parentId: string,
  cladeLabel: string,
  summary: string,
  extra: Partial<TaxonRecord> & { author?: string; taxonID?: string } = {},
): TaxonRecord {
  const name = `Eugenia ${epithet}`;
  const { author, taxonID, dwc, ...rest } = extra;
  return {
    id: `eugenia-${epithet}`,
    name,
    rank: "species",
    parentId,
    cladeLabel,
    mya: 0,
    summary,
    ...rest,
    dwc: {
      scientificName: author ? `${name} ${author}` : name,
      scientificNameAuthorship: author,
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
      taxonID,
      ...dwc,
    },
  };
}

function namedSpecies(
  id: string,
  name: string,
  parentId: string,
  summary: string,
  extra: Partial<TaxonRecord> & { author?: string } = {},
): TaxonRecord {
  const { author, dwc, ...rest } = extra;
  return {
    id,
    name,
    rank: "species",
    parentId,
    mya: 0,
    summary,
    ...rest,
    dwc: {
      scientificName: author ? `${name} ${author}` : name,
      scientificNameAuthorship: author,
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
      ...dwc,
    },
  };
}

export const TAXA: TaxonRecord[] = [
  {
    id: "embryophyta",
    name: "Embryophyta",
    rank: "clade",
    parentId: null,
    commonNames: { de: "Landpflanzen", en: "land plants", pt: "plantas terrestres", es: "plantas terrestres", fr: "plantes terrestres", it: "piante terrestri" },
    mya: 475,
    summary: "Hier beginnt die Ansicht: Pflanzen, die das Wasser verlassen und das Festland besiedelt haben.",
  },
  {
    id: "bryophyta",
    name: "Bryophyta",
    rank: "clade",
    parentId: "embryophyta",
    commonNames: { de: "Moose", en: "mosses" },
    mya: 430,
    summary: "Meist kleine Landpflanzen ohne echte Leitbündel. Sie zweigen früh von den Gefäßpflanzen ab.",
  },
  {
    id: "marchantia",
    name: "Marchantia",
    rank: "genus",
    parentId: "bryophyta",
    commonNames: { de: "Brunnenlebermoose", en: "liverworts" },
    mya: 0,
    summary: "Lebermoose feuchter Standorte. Die Gattung steht hier für diese Mooslinie.",
  },
  {
    id: "sphagnum",
    name: "Sphagnum",
    rank: "genus",
    parentId: "bryophyta",
    commonNames: { de: "Torfmoose", en: "peat mosses" },
    mya: 0,
    summary: "Moose, die in Mooren mächtige Torfschichten bilden und viel Wasser speichern.",
  },
  {
    id: "anthoceros",
    name: "Anthoceros",
    rank: "genus",
    parentId: "bryophyta",
    commonNames: { de: "Hornmoose", en: "hornworts" },
    mya: 0,
    summary: "Eine kleine Mooslinie mit hornförmigen Sporenkapseln.",
  },
  {
    id: "tracheophyta",
    name: "Tracheophyta",
    rank: "clade",
    parentId: "embryophyta",
    commonNames: { de: "Gefäßpflanzen", en: "vascular plants" },
    mya: 445,
    summary: "Pflanzen mit Leitgewebe für Wasser und Nährstoffe. Daraus gehen Bärlappe, Farne und Samenpflanzen hervor.",
  },
  {
    id: "lycopodiopsida",
    name: "Lycopodiopsida",
    rank: "clade",
    parentId: "tracheophyta",
    commonNames: { de: "Bärlapppflanzen", en: "lycophytes" },
    mya: 395,
    summary: "Eine alte Linie der Gefäßpflanzen mit kleinen, oft schuppenartigen Blättern.",
  },
  {
    id: "lycopodium",
    name: "Lycopodium",
    rank: "genus",
    parentId: "lycopodiopsida",
    commonNames: { de: "Bärlappe", en: "clubmosses" },
    mya: 0,
    summary: "Sporenpflanzen lichter Wälder und Heiden, kriechend oder aufrecht.",
  },
  {
    id: "selaginella",
    name: "Selaginella",
    rank: "genus",
    parentId: "lycopodiopsida",
    commonNames: { de: "Moosfarne", en: "spikemosses" },
    mya: 0,
    summary: "Zarte Bärlappverwandte. Trotz des deutschen Namens sind es keine Moose.",
  },
  {
    id: "euphyllophyta",
    name: "Euphyllophyta",
    rank: "clade",
    parentId: "tracheophyta",
    commonNames: { de: "Euphyllophyten", en: "euphyllophytes" },
    mya: 410,
    summary: "Gefäßpflanzen mit echten, oft größeren Blättern: Farne und Samenpflanzen.",
  },
  {
    id: "monilophyta",
    name: "Monilophyta",
    rank: "clade",
    parentId: "euphyllophyta",
    commonNames: { de: "Farne und Schachtelhalme", en: "ferns and horsetails" },
    mya: 365,
    summary: "Sporenpflanzen mit gefiederten Wedeln oder gegliederten Sprossen.",
  },
  {
    id: "equisetum",
    name: "Equisetum",
    rank: "genus",
    parentId: "monilophyta",
    commonNames: { de: "Schachtelhalme", en: "horsetails" },
    mya: 0,
    summary: "Hohl gegliederte Sprosse. Heute nur noch eine Gattung, früher sehr formenreich.",
  },
  {
    id: "polypodiidae",
    name: "Polypodiidae",
    rank: "clade",
    parentId: "monilophyta",
    commonNames: { de: "Echte Farne", en: "leptosporangiate ferns" },
    mya: 230,
    summary: "Die artenreiche Gruppe der leptosporangiaten Farne.",
  },
  {
    id: "pteridium",
    name: "Pteridium",
    rank: "genus",
    parentId: "polypodiidae",
    commonNames: { de: "Adlerfarn", en: "bracken" },
    mya: 0,
    summary: "Weit verbreitete Farne mit großen, dreiteilig gegliederten Wedeln.",
  },
  {
    id: "asplenium",
    name: "Asplenium",
    rank: "genus",
    parentId: "polypodiidae",
    commonNames: { de: "Streifenfarne", en: "spleenworts" },
    mya: 0,
    summary: "Farne, die häufig in Mauerfugen und auf Fels wachsen.",
  },
  {
    id: "spermatophyta",
    name: "Spermatophyta",
    rank: "clade",
    parentId: "euphyllophyta",
    commonNames: { de: "Samenpflanzen", en: "seed plants" },
    mya: 355,
    summary: "Pflanzen, die sich über Samen ausbreiten: Nacktsamer und Blütenpflanzen.",
  },
  {
    id: "gymnospermae",
    name: "Gymnospermae",
    rank: "clade",
    parentId: "spermatophyta",
    commonNames: { de: "Nacktsamer", en: "gymnosperms" },
    mya: 305,
    summary: "Die Samenanlagen liegen nicht in einem Fruchtknoten. Dazu gehören Palmfarne, Ginkgo und Nadelbäume.",
  },
  {
    id: "cycas",
    name: "Cycas",
    rank: "genus",
    parentId: "gymnospermae",
    commonNames: { de: "Palmfarne", en: "cycads" },
    mya: 0,
    summary: "Holzige Nacktsamer mit einem Schopf großer Fiederblätter.",
  },
  {
    id: "ginkgo",
    name: "Ginkgo",
    rank: "genus",
    parentId: "gymnospermae",
    commonNames: { de: "Ginkgo", en: "ginkgo" },
    mya: 0,
    summary: "Heute nur noch Ginkgo biloba, der letzte Vertreter seiner Linie.",
  },
  {
    id: "pinales",
    name: "Pinales",
    rank: "clade",
    parentId: "gymnospermae",
    commonNames: { de: "Koniferen", en: "conifers" },
    mya: 170,
    summary: "Zapfentragende Nadelbäume. In diesem Ausschnitt mit Kiefern und Araukarien.",
  },
  {
    id: "pinus",
    name: "Pinus",
    rank: "genus",
    parentId: "pinales",
    commonNames: { de: "Kiefern", en: "pines" },
    mya: 0,
    summary: "Nadelbäume mit Nadeln in Büscheln, weit verbreitet auf der Nordhalbkugel.",
  },
  {
    id: "araucaria",
    name: "Araucaria",
    rank: "genus",
    parentId: "pinales",
    commonNames: { de: "Araukarien", en: "araucarias" },
    mya: 0,
    summary: "Südliche Nadelbäume mit oft steifen, schuppenartigen Blättern.",
  },
  {
    id: "angiospermae",
    name: "Angiospermae",
    rank: "clade",
    parentId: "spermatophyta",
    commonNames: { de: "Bedecktsamer", en: "flowering plants" },
    mya: 160,
    summary: "Blütenpflanzen, deren Samen in einem Fruchtblatt eingeschlossen sind.",
  },
  {
    id: "monocotyledoneae",
    name: "Monocotyledoneae",
    rank: "clade",
    parentId: "angiospermae",
    commonNames: { de: "Einkeimblättrige", en: "monocots" },
    mya: 125,
    summary: "Blütenpflanzen mit einem Keimblatt und oft parallelnervigen Blättern.",
  },
  {
    id: "poaceae",
    name: "Poaceae",
    rank: "family",
    parentId: "monocotyledoneae",
    commonNames: { de: "Süßgräser", en: "grasses" },
    mya: 55,
    summary: "Die Familie der Gräser, zu der auch Getreide wie Reis gehört.",
  },
  {
    id: "oryza",
    name: "Oryza",
    rank: "genus",
    parentId: "poaceae",
    commonNames: { de: "Reis", en: "rice", pt: "arroz" },
    mya: 0,
    summary: "Gräser feuchter Anbaugebiete und ein Grundnahrungsmittel vieler Menschen.",
  },
  {
    id: "orchidaceae",
    name: "Orchidaceae",
    rank: "family",
    parentId: "monocotyledoneae",
    commonNames: { de: "Orchideen", en: "orchids" },
    mya: 70,
    summary: "Eine der artenreichsten Pflanzenfamilien, mit oft komplex gebauten Blüten.",
  },
  {
    id: "vanilla",
    name: "Vanilla",
    rank: "genus",
    parentId: "orchidaceae",
    commonNames: { de: "Vanille", en: "vanilla", pt: "baunilha" },
    mya: 0,
    summary: "Kletternde Orchideen. Die fermentierten Früchte werden als Gewürz genutzt.",
    fruitNotes: "Die aromatischen Schoten entstehen aus den Früchten nach Fermentation.",
  },
  {
    id: "eudicotyledoneae",
    name: "Eudicotyledoneae",
    rank: "clade",
    parentId: "angiospermae",
    commonNames: { de: "Eudikotylen", en: "eudicots" },
    mya: 128,
    summary: "Die große Gruppe der echten Zweikeimblättrigen, meist mit netznervigen Blättern.",
  },
  {
    id: "rosidae",
    name: "Rosidae",
    rank: "clade",
    parentId: "eudicotyledoneae",
    commonNames: { de: "Rosiden", en: "rosids" },
    mya: 112,
    summary: "Eine Hauptlinie der Eudikotylen, unter anderem mit Rosengewächsen und Myrtenartigen.",
  },
  {
    id: "rosales",
    name: "Rosales",
    rank: "clade",
    parentId: "rosidae",
    commonNames: { de: "Rosenartige", en: "rosales" },
    mya: 96,
    summary: "Ordnung mit vielen Gehölzen, darunter die Rosengewächse.",
  },
  {
    id: "rosaceae",
    name: "Rosaceae",
    rank: "family",
    parentId: "rosales",
    commonNames: { de: "Rosengewächse", en: "rose family" },
    mya: 68,
    summary: "Familie von Rose, Apfel, Kirsche und vielen weiteren Obstgehölzen.",
  },
  {
    id: "rosa",
    name: "Rosa",
    rank: "genus",
    parentId: "rosaceae",
    commonNames: { de: "Rosen", en: "roses" },
    mya: 0,
    summary: "Gattung mit zahlreichen Wild- und Gartenarten.",
  },
  {
    id: "malus",
    name: "Malus",
    rank: "genus",
    parentId: "rosaceae",
    commonNames: { de: "Äpfel", en: "apples" },
    mya: 0,
    summary: "Gehölze der Rosengewächse, zu denen der Kulturapfel gehört.",
    fruitNotes: "Kernobst. Der Kulturapfel gehört in diese Gattung.",
  },
  {
    id: "myrtales",
    name: "Myrtales",
    rank: "clade",
    parentId: "rosidae",
    commonNames: { de: "Myrtenartige", en: "myrtales" },
    mya: 96,
    summary: "Ordnung vor allem wärmerer Gebiete, mit der Familie der Myrtengewächse.",
  },
  {
    id: "myrtaceae",
    name: "Myrtaceae",
    rank: "family",
    parentId: "myrtales",
    commonNames: { de: "Myrtengewächse", en: "myrtle family", pt: "mirtáceas", es: "mirtáceas", fr: "myrtacées", it: "mirtacee" },
    descriptions: {
      en: "Family of aromatic woody plants. This branch runs from the two subfamilies through the tribes to Eugenia, Plinia, Myrciaria, Psidium, Campomanesia and Syzygium.",
      pt: "Família de plantas lenhosas aromáticas. Este ramo vai das duas subfamílias pelas tribos até Eugenia, Plinia, Myrciaria, Psidium, Campomanesia e Syzygium.",
      es: "Familia de plantas leñosas aromáticas. Esta rama va de las dos subfamilias, por las tribus, hasta Eugenia, Plinia, Myrciaria, Psidium, Campomanesia y Syzygium.",
      fr: "Famille de plantes ligneuses aromatiques. Cette branche va des deux sous-familles, par les tribus, jusqu’à Eugenia, Plinia, Myrciaria, Psidium, Campomanesia et Syzygium.",
      it: "Famiglia di piante legnose aromatiche. Questo ramo va dalle due sottofamiglie, attraverso le tribù, fino a Eugenia, Plinia, Myrciaria, Psidium, Campomanesia e Syzygium.",
    },
    mya: 72,
    summary:
      "Immergrüne, oft aromatische Gehölze. Die Familie teilt sich in Psiloxyloideae und Myrtoideae, darin die fleischfrüchtigen Myrteae und mehrere holzige Tribus.",
    graftingNotes:
      "Die Veredelungen in diesem Ausschnitt sind didaktische Beispiele, vor allem innerhalb einer Gattung. Sie sind keine Sortenempfehlung.",
    dwc: {
      scientificName: "Myrtaceae Juss.",
      scientificNameAuthorship: "Juss.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "psiloxyloideae",
    name: "Psiloxyloideae",
    rank: "subfamily",
    parentId: "myrtaceae",
    cladeLabel: "Unterfamilie",
    commonNames: { de: "Psiloxylon-Verwandte" },
    mya: 66,
    summary: "Kleine Unterfamilie neben den Myrtoideae, mit trockenen Kapseln statt fleischiger Beeren.",
    mark: "trockene Kapseln",
    markByLang: {
      de: "trockene Kapseln",
      en: "dry capsules",
      pt: "cápsulas secas",
      es: "cápsulas secas",
      fr: "capsules sèches",
      it: "capsule secche",
    },
    dwc: { scientificName: "Psiloxyloideae", taxonomicStatus: "accepted", nomenclaturalCode: "ICN" },
  },
  {
    id: "psiloxylon",
    name: "Psiloxylon",
    rank: "genus",
    parentId: "psiloxyloideae",
    origin: "Maskarenen",
    mya: 18,
    summary: "Gattung mit einer Art auf Mauritius und Réunion.",
    dwc: {
      scientificName: "Psiloxylon Thouars ex Tul.",
      scientificNameAuthorship: "Thouars ex Tul.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  namedSpecies(
    "psiloxylon-mauritianum",
    "Psiloxylon mauritianum",
    "psiloxylon",
    "Zweihäusiger Inselbaum mit kleinen Kapseln. In der Familie ein Gegenstück zu den beerenfrüchtigen Myrten.",
    {
      author: "(Bouton ex Hook.f.) Baill.",
      commonNames: { de: "Psiloxylon", en: "psiloxylon" },
      origin: "Mauritius und Réunion",
      growthHabit: "Kleiner immergrüner Baum",
      fruitNotes: "Trockene Kapseln, keine fleischige Beere.",
    },
  ),
  {
    id: "heteropyxis",
    name: "Heteropyxis",
    rank: "genus",
    parentId: "psiloxyloideae",
    origin: "Südöstliches Afrika",
    mya: 16,
    summary: "Laubwerfende Bäume des südlichen Afrika, aromatisch in Rinde und Blatt.",
    dwc: {
      scientificName: "Heteropyxis Harv.",
      scientificNameAuthorship: "Harv.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  namedSpecies(
    "heteropyxis-natalensis",
    "Heteropyxis natalensis",
    "heteropyxis",
    "Lavendelbaum: sommergrüner Kleinbaum mit duftender Rinde und kleinen Kapseln.",
    {
      author: "Harv.",
      commonNames: { de: "Lavendelbaum", en: "lavender tree" },
      origin: "Östliches Südafrika und Eswatini",
      growthHabit: "Sommergrüner Kleinbaum",
      fruitNotes: "Kleine Kapseln. Das Holz und die Rinde duften lavendelartig.",
    },
  ),
  {
    id: "myrtoideae",
    name: "Myrtoideae",
    rank: "subfamily",
    parentId: "myrtaceae",
    commonNames: { de: "Myrtenähnliche" },
    mya: 64,
    summary: "Große Unterfamilie. Darin die holzigen Tribus Australiens und Asiens und die fleischfrüchtigen Myrteae.",
    mark: "fleischfrüchtige Myrteae",
    markByLang: {
      de: "fleischfrüchtige Myrteae",
      en: "fleshy-fruited Myrteae",
      pt: "Myrteae de fruto carnoso",
      es: "Myrteae de fruto carnoso",
      fr: "Myrteae à fruits charnus",
      it: "Myrteae a frutto carnoso",
    },
    dwc: { scientificName: "Myrtoideae", taxonomicStatus: "accepted", nomenclaturalCode: "ICN" },
  },
  {
    id: "leptospermeae",
    name: "Leptospermeae",
    rank: "clade",
    parentId: "myrtoideae",
    cladeLabel: "Tribus",
    commonNames: { de: "Südseemyrten-Verwandtschaft" },
    mya: 56,
    summary: "Tribus um Leptospermum und Kunzea, vor allem Australien und Neuseeland.",
  },
  {
    id: "leptospermum",
    name: "Leptospermum",
    rank: "genus",
    parentId: "leptospermeae",
    commonNames: { de: "Südseemyrten", en: "tea trees" },
    origin: "Australien und Neuseeland",
    mya: 14,
    summary: "Sträucher und Kleinbäume mit harten Kapseln, darunter der Manuka-Strauch.",
  },
  namedSpecies(
    "leptospermum-scoparium",
    "Leptospermum scoparium",
    "leptospermum",
    "Manuka: dichter Strauch mit kleinen Blättern und harten Kapseln. Der Honig stammt vom Nektar, nicht von einer Frucht.",
    {
      author: "J.R.Forst. & G.Forst.",
      commonNames: { de: "Manuka", en: "manuka" },
      origin: "Neuseeland und Südostaustralien",
      growthHabit: "Immergrüner Strauch",
      minTempC: "Viele Herkünfte vertragen leichten Frost",
      fruitNotes: "Holzige Kapseln. Kein Beerenobst.",
    },
  ),
  {
    id: "kunzea",
    name: "Kunzea",
    rank: "genus",
    parentId: "leptospermeae",
    commonNames: { de: "Kunzea", en: "kunzea" },
    origin: "Australien und Neuseeland",
    mya: 0,
    summary: "Kapseltragende Schwestergattung von Leptospermum, hier ohne einzelne Art aufgelöst.",
    dwc: {
      scientificName: "Kunzea Rchb.",
      scientificNameAuthorship: "Rchb.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "backhousieae",
    name: "Backhousieae",
    rank: "clade",
    parentId: "myrtoideae",
    cladeLabel: "Tribus",
    commonNames: { de: "Zitronenmyrten-Verwandtschaft" },
    mya: 54,
    summary: "Kleine australische Tribus um Backhousia.",
  },
  {
    id: "backhousia",
    name: "Backhousia",
    rank: "genus",
    parentId: "backhousieae",
    commonNames: { de: "Zitronenmyrten", en: "backhousia" },
    origin: "Ostaustralien",
    mya: 12,
    summary: "Aromatische Bäume der Regenwälder, genutzt vor allem als Blattgewürz.",
  },
  namedSpecies(
    "backhousia-citriodora",
    "Backhousia citriodora",
    "backhousia",
    "Zitronenmyrte: das Laub duftet nach Zitrone und wird als Gewürz verwendet. Die Frucht ist eine kleine Kapsel.",
    {
      author: "F.Muell.",
      commonNames: { de: "Zitronenmyrte", en: "lemon myrtle" },
      origin: "Regenwälder Queenslands",
      growthHabit: "Immergrüner Kleinbaum",
      fruitNotes: "Trockene Kapseln. Genutzt werden die Blätter.",
    },
  ),
  {
    id: "metrosidereae",
    name: "Metrosidereae",
    rank: "clade",
    parentId: "myrtoideae",
    cladeLabel: "Tribus",
    commonNames: { de: "Eisenholz-Verwandtschaft" },
    mya: 52,
    summary: "Tribus um Metrosideros, von Neuseeland bis in den Pazifik.",
  },
  {
    id: "metrosideros",
    name: "Metrosideros",
    rank: "genus",
    parentId: "metrosidereae",
    commonNames: { de: "Eisenhölzer", en: "pohutukawa" },
    origin: "Neuseeland und Pazifik",
    mya: 14,
    summary: "Oft küstennahe Bäume mit auffälligen Staubblättern.",
  },
  namedSpecies(
    "metrosideros-excelsa",
    "Metrosideros excelsa",
    "metrosideros",
    "Pohutukawa: Küstenbaum mit roten Blütenbüscheln. Die Kapseln sind holzig.",
    {
      author: "Sol. ex Gaertn.",
      commonNames: { de: "Pohutukawa", en: "pohutukawa" },
      origin: "Nordinsel Neuseelands",
      growthHabit: "Breitkroniger immergrüner Baum",
      minTempC: "Kurzzeitig leichter Frost, in der Jugend schützen",
      fruitNotes: "Holzige Kapseln, kein Beerenobst.",
    },
  ),
  {
    id: "tristanieae",
    name: "Tristanieae",
    rank: "clade",
    parentId: "myrtoideae",
    cladeLabel: "Tribus",
    commonNames: { de: "Bürstenbaum-Verwandtschaft" },
    mya: 50,
    summary: "Tribus um Lophostemon, australische Regenwald- und Savannenbäume.",
  },
  {
    id: "lophostemon",
    name: "Lophostemon",
    rank: "genus",
    parentId: "tristanieae",
    commonNames: { de: "Bürstenbäume", en: "box" },
    origin: "Ostaustralien",
    mya: 12,
    summary: "Kleine Gattung mit ledrigen Blättern und Kapseln.",
  },
  namedSpecies(
    "lophostemon-confertus",
    "Lophostemon confertus",
    "lophostemon",
    "Brush Box: Straßen- und Waldbaum mit glatter Rinde und gebündelten Blättern.",
    {
      author: "(R.Br.) Peter G.Wilson & J.T.Waterh.",
      commonNames: { de: "Brush Box", en: "brush box" },
      origin: "Ostaustralien",
      growthHabit: "Immergrüner Mittelbaum",
      fruitNotes: "Holzige Kapseln.",
    },
  ),
  {
    id: "eucalypteae",
    name: "Eucalypteae",
    rank: "clade",
    parentId: "myrtoideae",
    cladeLabel: "Tribus",
    commonNames: { de: "Eukalypten-Verwandtschaft" },
    mya: 46,
    summary: "Vorwiegend australische Tribus mit Eucalyptus, Corymbia und Angophora.",
  },
  {
    id: "eucalyptus",
    name: "Eucalyptus",
    rank: "genus",
    parentId: "eucalypteae",
    commonNames: { de: "Eukalypten", en: "eucalypts" },
    origin: "Vorwiegend Australien",
    growthHabit: "Bäume oder große Sträucher, oft raschwüchsig",
    mya: 16,
    summary: "Vorwiegend australische Gehölze mit ledrigen Blättern und Kapseln.",
    dwc: {
      scientificName: "Eucalyptus L'Hér.",
      scientificNameAuthorship: "L'Hér.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  namedSpecies("eucalyptus-globulus", "Eucalyptus globulus", "eucalyptus", "Blauer Eukalyptus: raschwüchsiger Baum, dessen Laub nach Cineol duftet.", {
    author: "Labill.",
    commonNames: { de: "Blauer Eukalyptus", en: "tasmanian blue gum" },
    origin: "Tasmanien und Süd-Victoria",
    growthHabit: "Hoher immergrüner Baum",
    fruitNotes: "Holzige Kapseln. Genutzt werden Blatt und Holz, nicht eine Beere.",
  }),
  namedSpecies("eucalyptus-tetragona", "Eucalyptus tetragona", "eucalyptus", "Mallee-Art mit silbrigem Laub und vierkantigen Zweigen.", {
    author: "(R.Br.) F.Muell.",
    commonNames: { en: "tallerack" },
    origin: "Südwestaustralien",
    growthHabit: "Mehrstämmiger Strauch oder Kleinbaum",
    fruitNotes: "Holzige Kapseln.",
  }),
  namedSpecies("eucalyptus-deglupta", "Eucalyptus deglupta", "eucalyptus", "Regenbogen-Eukalyptus: tropischer Baum mit sich schälender, bunter Rinde.", {
    author: "Blume",
    commonNames: { de: "Regenbogen-Eukalyptus", en: "rainbow eucalyptus" },
    origin: "Philippinen, Neuguinea und umliegende Inseln",
    growthHabit: "Hoher immergrüner Regenwaldbaum",
    fruitNotes: "Kleine Kapseln.",
  }),
  {
    id: "corymbia",
    name: "Corymbia",
    rank: "genus",
    parentId: "eucalypteae",
    commonNames: { de: "Corymbia", en: "bloodwoods" },
    origin: "Vorwiegend Australien",
    mya: 0,
    summary: "Von Eucalyptus abgetrennte Gattung, darunter die Bloodwoods. Hier ohne einzelne Art aufgelöst.",
    dwc: {
      scientificName: "Corymbia K.D.Hill & L.A.S.Johnson",
      scientificNameAuthorship: "K.D.Hill & L.A.S.Johnson",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "angophora",
    name: "Angophora",
    rank: "genus",
    parentId: "eucalypteae",
    commonNames: { de: "Angophora", en: "apple gums" },
    origin: "Ostaustralien",
    mya: 0,
    summary: "Schwestergattung von Corymbia und Eucalyptus, mit gegenständigen Blättern. Hier ohne einzelne Art.",
    dwc: {
      scientificName: "Angophora Cav.",
      scientificNameAuthorship: "Cav.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "melaleuceae",
    name: "Melaleuceae",
    rank: "clade",
    parentId: "myrtoideae",
    cladeLabel: "Tribus",
    commonNames: { de: "Myrtenheiden-Verwandtschaft" },
    mya: 44,
    summary: "Tribus um Melaleuca. Callistemon wird in vielen Bearbeitungen in Melaleuca eingeschlossen und hier als eigene Linie gezeigt.",
  },
  {
    id: "melaleuca",
    name: "Melaleuca",
    rank: "genus",
    parentId: "melaleuceae",
    commonNames: { de: "Myrtenheiden", en: "paperbarks" },
    mya: 14,
    summary: "Verwandte des Teebaums, oft mit papierartiger Rinde und Kapseln.",
  },
  namedSpecies("melaleuca-alternifolia", "Melaleuca alternifolia", "melaleuca", "Teebaum: Strauch, aus dessen Laub das Teebaumöl gewonnen wird.", {
    author: "(Maiden & Betche) Cheel",
    commonNames: { de: "Teebaum", en: "tea tree" },
    origin: "Küstennahe Sümpfe von New South Wales und Queensland",
    growthHabit: "Immergrüner Strauch",
    fruitNotes: "Kleine Kapseln entlang der Zweige.",
  }),
  namedSpecies("melaleuca-quinquenervia", "Melaleuca quinquenervia", "melaleuca", "Breitblättriger Papierbaum feuchter Standorte, mit dicker, abblätternder Rinde.", {
    author: "(Cav.) S.T.Blake",
    commonNames: { de: "Papierbaum", en: "broad-leaved paperbark" },
    origin: "Ostaustralien, Neuguinea und Neukaledonien",
    growthHabit: "Immergrüner Baum",
    fruitNotes: "Kapseln, die lange am Zweig bleiben.",
  }),
  {
    id: "callistemon",
    name: "Callistemon",
    rank: "genus",
    parentId: "melaleuceae",
    commonNames: { de: "Zylinderputzer", en: "bottlebrushes" },
    origin: "Australien",
    mya: 12,
    summary: "Zylinderputzer. Viele Arten werden heute zu Melaleuca gestellt; der Ausschnitt behält den vertrauten Gattungsnamen.",
  },
  namedSpecies("callistemon-citrinus", "Callistemon citrinus", "callistemon", "Zitronen-Zylinderputzer mit roten Blütenbürsten. Oft auch als Melaleuca citrina geführt.", {
    author: "(Curtis) Skeels",
    synonyms: ["Melaleuca citrina"],
    commonNames: { de: "Zitronen-Zylinderputzer", en: "crimson bottlebrush" },
    origin: "Ostaustralien",
    growthHabit: "Immergrüner Strauch",
    minTempC: "Kurzzeitig etwa −5 °C",
    fruitNotes: "Holzige Kapseln. Der Zitronenduft sitzt im Laub.",
  }),
  {
    id: "syzygieae",
    name: "Syzygieae",
    rank: "clade",
    parentId: "myrtoideae",
    cladeLabel: "Tribus",
    commonNames: { de: "Nelkenbaum-Verwandtschaft" },
    mya: 42,
    summary: "Tribus von Syzygium, darunter Rosenapfel, Jambusen und die Gewürznelke. Sie steht außerhalb der Myrteae.",
  },
  {
    id: "syzygium",
    name: "Syzygium",
    rank: "genus",
    parentId: "syzygieae",
    commonNames: { de: "Nelkenbäume", en: "syzygium" },
    origin: "Tropen der Alten Welt, Schwerpunkt Asien und Australien",
    growthHabit: "Immergrüne Bäume",
    mya: 20,
    summary: "Große Gattung fleischiger Früchte. Zur Gattung gehört auch die Gewürznelke.",
    fruitNotes: "Beerenartige Früchte mit einem oder wenigen Samen. Die Gewürznelke ist die getrocknete Blütenknospe von Syzygium aromaticum.",
    graftingNotes: "Im Beispiel werden nahe Jambusen untereinander veredelt, nicht auf Eugenia.",
    dwc: {
      scientificName: "Syzygium P.Browne ex Gaertn.",
      scientificNameAuthorship: "P.Browne ex Gaertn.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "syzygium-jambos",
    name: "Syzygium jambos",
    rank: "species",
    parentId: "syzygium",
    cladeLabel: "Syzygieae",
    synonyms: ["Eugenia jambos"],
    commonNames: { de: "Rosenapfel", en: "rose apple", pt: "Jambo", es: "pomarrosa", fr: "pomme rose", it: "mela rosa" },
    origin: "Südostasien, weit in den Tropen gepflanzt",
    growthHabit: "Immergrüner Mittelbaum",
    growthHabitByLang: {
      en: "Evergreen medium tree",
      pt: "Árvore perene de porte médio",
      es: "Árbol perenne de porte medio",
      fr: "Arbre sempervirent de taille moyenne",
      it: "Albero sempreverde di media taglia",
    },
    fruitNotes: "Birnenförmige, hohle Früchte. Der Geschmack ist mild und nach Rose.",
    fruitNotesByLang: {
      en: "Pear-shaped, hollow fruit. The taste is mild and rose-like.",
      pt: "Frutos piriformes e ocos. O sabor é suave e lembra rosa.",
      es: "Frutos piriformes y huecos. El sabor es suave y recuerda a la rosa.",
      fr: "Fruits piriformes et creux. Le goût est doux et rappelle la rose.",
      it: "Frutti piriformi e cavi. Il sapore è delicato e ricorda la rosa.",
    },
    descriptions: {
      en: "Rose apple: a Southeast Asian fruit tree, widely planted in the tropics, with hollow rose-scented fruit.",
      pt: "Jambo: árvore frutífera do Sudeste Asiático, muito plantada nos trópicos, de frutos ocos com aroma de rosa.",
      es: "Pomarrosa: frutal del sudeste asiático, muy plantado en los trópicos, de frutos huecos con aroma de rosa.",
      fr: "Pomme rose : fruitier d’Asie du Sud-Est, très planté sous les tropiques, aux fruits creux parfumés de rose.",
      it: "Mela rosa: albero da frutto del Sud-est asiatico, molto coltivato ai tropici, dai frutti cavi al profumo di rosa.",
    },
    mya: 0,
    summary: "Rosenapfel mit knackigem, rosenartig duftendem Fruchtfleisch und ein bis zwei großen Samen.",
    dwc: {
      scientificName: "Syzygium jambos (L.) Alston",
      scientificNameAuthorship: "(L.) Alston",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  namedSpecies("syzygium-cumini", "Syzygium cumini", "syzygium", "Jambolan: dunkle, adstringierende Früchte an einem weit gepflanzten Tropenbaum.", {
    author: "(L.) Skeels",
    synonyms: ["Eugenia cumini"],
    commonNames: { de: "Jambolan", en: "java plum", pt: "Jamelão" },
    origin: "Südasien, weit in den Tropen verwildert",
    growthHabit: "Immergrüner Mittelbaum",
    fruitNotes: "Eiförmige, violettschwarze Früchte mit einem großen Samen.",
  }),
  namedSpecies("syzygium-malaccense", "Syzygium malaccense", "syzygium", "Malayapfel: glockige rote Früchte mit mildem, saftigem Fleisch.", {
    author: "(L.) Merr. & L.M.Perry",
    commonNames: { de: "Malayapfel", en: "malay apple" },
    origin: "Malesien",
    growthHabit: "Immergrüner Mittelbaum",
    fruitNotes: "Rot glockige Früchte, oft mit einem Samen.",
  }),
  namedSpecies("syzygium-samarangense", "Syzygium samarangense", "syzygium", "Javaapfel: birnenförmige, oft rosa Früchte mit knackigem, süßlichem Fleisch.", {
    author: "(Blume) Merr. & L.M.Perry",
    commonNames: { de: "Javaapfel", en: "wax apple" },
    origin: "Malesien",
    growthHabit: "Immergrüner Kleinbaum",
    fruitNotes: "Wachsige, glockige Früchte. Im Beispiel ein Edelreis auf Syzygium aqueum.",
    graftingNotes: "Im Beispiel ein erprobtes Edelreis auf Syzygium aqueum.",
  }),
  namedSpecies("syzygium-aqueum", "Syzygium aqueum", "syzygium", "Wasserapfel: wässrig-milde, glockige Früchte. Im Beispiel Unterlage für den Javaapfel.", {
    author: "(Burm.f.) Alston",
    commonNames: { de: "Wasserapfel", en: "water apple" },
    origin: "Südasien bis Neuguinea",
    growthHabit: "Immergrüner Kleinbaum",
    fruitNotes: "Dünnschalige, sehr saftige Früchte.",
    graftingNotes: "Dient im Beispiel als Unterlage für Syzygium samarangense.",
  }),
  namedSpecies("syzygium-paniculatum", "Syzygium paniculatum", "syzygium", "Australische Magentakirsche mit kleinen, magenta Früchten.", {
    author: "Gaertn.",
    commonNames: { de: "Magentakirsche", en: "magenta lilly pilly" },
    origin: "Küstenwälder von New South Wales",
    growthHabit: "Immergrüner Strauch oder Kleinbaum",
    fruitNotes: "Kleine magenta Beeren, essbar, mit einem Samen.",
  }),
  namedSpecies("syzygium-australe", "Syzygium australe", "syzygium", "Häufige Hecken-Lilly-Pilly mit kleinen roten Früchten.", {
    author: "(H.L.Wendl. ex Link) B.Hyland",
    commonNames: { en: "brush cherry" },
    origin: "Ostaustralien",
    growthHabit: "Dichter immergrüner Strauch oder Kleinbaum",
    fruitNotes: "Kleine rote Beeren.",
  }),
  namedSpecies("syzygium-corynanthum", "Syzygium corynanthum", "syzygium", "Regenwaldbaum Ostaustraliens mit weißen Blüten und kleinen Früchten.", {
    author: "(F.Muell.) L.A.S.Johnson",
    commonNames: { en: "sour cherry" },
    origin: "Regenwälder Ostaustraliens",
    growthHabit: "Immergrüner Waldbaum",
    fruitNotes: "Kleine, säuerliche Früchte.",
  }),
  {
    id: "myrteae",
    name: "Myrteae",
    rank: "clade",
    parentId: "myrtoideae",
    cladeLabel: "Tribus",
    commonNames: { de: "Myrten-Tribus" },
    mya: 38,
    summary:
      "Fleischfrüchtige Tribus Amerikas und der Alten Welt. Die Untergruppen führen zu Eugenia, Plinia, Myrciaria, Myrcia, Psidium, Campomanesia und Myrtus.",
    dwc: { scientificName: "Myrteae", taxonomicStatus: "accepted", nomenclaturalCode: "ICN" },
  },
  {
    id: "myrtinae",
    name: "Myrtinae",
    rank: "clade",
    parentId: "myrteae",
    cladeLabel: "Subtribus",
    commonNames: { de: "Subtribus Myrtinae" },
    mya: 22,
    summary: "Subtribus um die echte Myrte der Alten Welt.",
  },
  {
    id: "luminae",
    name: "Luminae",
    rank: "clade",
    parentId: "myrteae",
    cladeLabel: "Subtribus",
    commonNames: { de: "Subtribus Luminae" },
    mya: 24,
    summary: "Subtribus um Luma, Ugni und Amomyrtus, mit gemäßigten Arten Südamerikas und einem altweltlichen Zweig.",
  },
  {
    id: "pimentinae",
    name: "Pimentinae",
    rank: "clade",
    parentId: "myrteae",
    cladeLabel: "Subtribus",
    commonNames: { de: "Subtribus Pimentinae" },
    mya: 26,
    summary: "Subtribus der Guaven und ihrer Verwandten: Psidium, Campomanesia, Acca, Pimenta und Mosiera.",
  },
  {
    id: "myrciinae",
    name: "Myrciinae",
    rank: "clade",
    parentId: "myrteae",
    cladeLabel: "Subtribus",
    commonNames: { de: "Subtribus Myrciinae" },
    mya: 28,
    summary: "Subtribus um Myrcia. Marlierea und Calyptranthes stehen hier als eigene Linien, obwohl viele Arten heute in Myrcia liegen.",
  },
  {
    id: "pliniinae",
    name: "Pliniinae",
    rank: "clade",
    parentId: "myrteae",
    cladeLabel: "Subtribus",
    commonNames: { de: "Subtribus Pliniinae" },
    mya: 32,
    summary: "Subtribus der stammblütigen Jaboticabas: Plinia, Myrciaria, Neomitranthes und Siphoneugena.",
  },
  {
    id: "eugeniinae",
    name: "Eugeniinae",
    rank: "clade",
    parentId: "myrteae",
    cladeLabel: "Subtribus",
    commonNames: { de: "Subtribus Eugeniinae" },
    mya: 34,
    summary: "Subtribus von Eugenia und Myrcianthes. Die Kladen 1 bis 13 von Eugenia bleiben in dieser Linie vollständig.",
  },
  {
    id: "myrtus",
    name: "Myrtus",
    rank: "genus",
    parentId: "myrtinae",
    commonNames: { de: "Myrten", en: "myrtles" },
    mya: 12,
    summary: "Alte-Welt-Gattung der Subtribus Myrtinae.",
    dwc: {
      scientificName: "Myrtus L.",
      scientificNameAuthorship: "L.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "myrtus-communis",
    name: "Myrtus communis",
    rank: "species",
    parentId: "myrtus",
    commonNames: { de: "Brautmyrte", en: "common myrtle" },
    origin: "Mittelmeergebiet",
    growthHabit: "Dichter, aromatischer Strauch",
    minTempC: "Kurzzeitig etwa −8 °C, in rauen Lagen schützen",
    fruitNotes: "Kleine, blauschwarze Beeren mit mehreren harten Samen.",
    mya: 0,
    summary: "Immergrüner Mittelmeerstrauch mit weißen Blüten und würzigen Beeren.",
    dwc: {
      scientificName: "Myrtus communis L.",
      scientificNameAuthorship: "L.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "luma",
    name: "Luma",
    rank: "genus",
    parentId: "luminae",
    commonNames: { de: "Luma", en: "luma" },
    origin: "Gemäßigtes Südamerika",
    mya: 10,
    summary: "Kleine Gattung mit essbaren dunklen Beeren, darunter der Arrayán.",
  },
  namedSpecies("luma-apiculata", "Luma apiculata", "luma", "Arrayán: Baum mit zimtfarbener Rinde und kleinen, süßen dunklen Beeren.", {
    author: "(DC.) Burret",
    commonNames: { de: "Arrayán", en: "chilean myrtle" },
    origin: "Südchile und angrenzendes Argentinien",
    growthHabit: "Immergrüner Kleinbaum",
    minTempC: "Verträgt leichten Frost",
    fruitNotes: "Kleine schwarze Beeren, essbar.",
  }),
  {
    id: "ugni",
    name: "Ugni",
    rank: "genus",
    parentId: "luminae",
    commonNames: { de: "Ugni", en: "ugni" },
    origin: "Westliches Südamerika",
    mya: 8,
    summary: "Niedrige Sträucher mit aromatischen Beeren.",
  },
  namedSpecies("ugni-molinae", "Ugni molinae", "ugni", "Chilenische Guave: niedriger Strauch mit würzigen, rosa Beeren.", {
    author: "Turcz.",
    synonyms: ["Myrtus ugni"],
    commonNames: { de: "Chilenische Guave", en: "chilean guava" },
    origin: "Chile und angrenzendes Argentinien",
    growthHabit: "Immergrüner Zwergstrauch",
    minTempC: "Kurzzeitig etwa −8 °C",
    fruitNotes: "Rosa, aromatische Beeren.",
  }),
  {
    id: "amomyrtus",
    name: "Amomyrtus",
    rank: "genus",
    parentId: "luminae",
    commonNames: { de: "Amomyrtus" },
    origin: "Gemäßigte Wälder Chiles",
    mya: 8,
    summary: "Zwei chilenische Arten mit dunklen Beeren.",
  },
  namedSpecies("amomyrtus-meli", "Amomyrtus meli", "amomyrtus", "Meli: Waldbaum mit weißen Blüten und dunklen Früchten.", {
    author: "(Phil.) D.Legrand & Kausel",
    commonNames: { de: "Meli", en: "meli" },
    origin: "Valdivianische Wälder Chiles",
    growthHabit: "Immergrüner Baum",
    fruitNotes: "Dunkle Beeren.",
  }),
  namedSpecies("amomyrtus-luma", "Amomyrtus luma", "amomyrtus", "Luma: dicht belaubter Baum, dessen dunkle Früchte lokal gegessen werden.", {
    author: "(Molina) D.Legrand & Kausel",
    commonNames: { de: "Luma", en: "luma" },
    origin: "Chile und Westargentinien",
    growthHabit: "Immergrüner Baum",
    fruitNotes: "Schwarze, essbare Beeren.",
  }),
  {
    id: "rhodomyrtus",
    name: "Rhodomyrtus",
    rank: "genus",
    parentId: "luminae",
    commonNames: { de: "Rhodomyrtus", en: "rose myrtle" },
    origin: "Süd- und Südostasien",
    mya: 6,
    summary: "Altweltliche Gattung der Luminae mit einer weit gepflanzten Art.",
  },
  namedSpecies("rhodomyrtus-tomentosa", "Rhodomyrtus tomentosa", "rhodomyrtus", "Hügelguave: Strauch mit rosa Blüten und violetten, süßen Beeren.", {
    author: "(Aiton) Hassk.",
    commonNames: { de: "Hügelguave", en: "rose myrtle" },
    origin: "Süd- und Südostasien",
    growthHabit: "Immergrüner Strauch",
    fruitNotes: "Violette Beeren mit vielen kleinen Samen.",
  }),
  {
    id: "decaspermum",
    name: "Decaspermum",
    rank: "genus",
    parentId: "luminae",
    commonNames: { de: "Decaspermum", en: "decaspermum" },
    origin: "Südostasien bis Australien und Pazifik",
    mya: 0,
    summary: "Gattung mit kleinen Beeren. Hier ohne einzelne Art aufgelöst.",
    dwc: {
      scientificName: "Decaspermum J.R.Forst. & G.Forst.",
      scientificNameAuthorship: "J.R.Forst. & G.Forst.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "pimenta",
    name: "Pimenta",
    rank: "genus",
    parentId: "pimentinae",
    commonNames: { de: "Pimentbäume", en: "allspice" },
    mya: 16,
    summary: "Karibische Gattung der Pimentinae, darunter Nelkenpfeffer und Bayrumbaum.",
    dwc: {
      scientificName: "Pimenta Lindl.",
      scientificNameAuthorship: "Lindl.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "pimenta-dioica",
    name: "Pimenta dioica",
    rank: "species",
    parentId: "pimenta",
    commonNames: { de: "Nelkenpfeffer", en: "allspice", pt: "Pimenta" },
    origin: "Karibik und Mittelamerika",
    growthHabit: "Immergrüner Baum",
    fruitNotes: "Die getrockneten, unreifen Beeren sind das Gewürz Nelkenpfeffer.",
    mya: 0,
    summary: "Gewürzbaum, dessen Beeren nach Nelke, Zimt und Muskat duften.",
    dwc: {
      scientificName: "Pimenta dioica (L.) Merr.",
      scientificNameAuthorship: "(L.) Merr.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
      taxonID: "GBIF:3186061",
    },
  },
  namedSpecies("pimenta-racemosa", "Pimenta racemosa", "pimenta", "Bayrumbaum: aus den Blättern wird Bayöl gewonnen, die Früchte sind kleine Beeren.", {
    author: "(Mill.) J.W.Moore",
    commonNames: { de: "Bayrumbaum", en: "bay rum tree" },
    origin: "Karibik",
    growthHabit: "Immergrüner Kleinbaum",
    fruitNotes: "Kleine schwarze Beeren. Genutzt wird vor allem das Laub.",
  }),
  {
    id: "acca",
    name: "Acca",
    rank: "genus",
    parentId: "pimentinae",
    commonNames: { de: "Feijoa", en: "feijoa" },
    mya: 14,
    summary: "Kleine Gattung der Pimentinae. Acca sellowiana ist die kultivierte Art.",
    dwc: {
      scientificName: "Acca O.Berg",
      scientificNameAuthorship: "O.Berg",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "acca-sellowiana",
    name: "Acca sellowiana",
    rank: "species",
    parentId: "acca",
    synonyms: ["Feijoa sellowiana"],
    commonNames: { de: "Feijoa", en: "feijoa", pt: "Goiaba-serrana" },
    origin: "Südbrasilien, Uruguay und Nordostargentinien",
    growthHabit: "Immergrüner Großstrauch oder Kleinbaum, mäßiger Wuchs",
    minTempC: "Kurzzeitig etwa −8 bis −10 °C, je nach Herkunft",
    fruitNotes: "Grüne, längliche Beeren mit aromatischem, körnigem Fruchtfleisch und vielen kleinen Samen.",
    graftingNotes: "Im Beispiel eine gattungsfremde Unterlage für Eugenia uniflora, nur als Versuch.",
    mya: 0,
    summary: "Kühlere Südamerika-Art mit duftenden Blüten und würzig-süßem Fruchtfleisch, im Handel meist Feijoa genannt.",
    dwc: {
      scientificName: "Acca sellowiana (O.Berg) Burret",
      scientificNameAuthorship: "(O.Berg) Burret",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
      taxonID: "GBIF:5418629",
    },
  },
  {
    id: "plinia",
    name: "Plinia",
    rank: "genus",
    parentId: "pliniinae",
    commonNames: {
      de: "Jaboticabas",
      en: "jaboticaba",
      pt: "jabuticabas",
      es: "jaboticabas",
      fr: "jaboticabas",
      it: "jaboticaba",
    },
    origin: "Tropisches und subtropisches Amerika",
    mya: 14,
    summary:
      "Gattung der Pliniinae (Myrtaceae) mit derzeit rund 70 akzeptierten Arten. Viele Kulturformen sind stammblütige Jaboticabas: Blüten und Beeren sitzen an Stamm und älteren Ästen. Die Gattung ist eng mit Myrciaria verwandt; ältere Namen wie Myrciaria cauliflora gehören heute zu Plinia.",
    descriptions: {
      en: "Genus in Pliniinae (Myrtaceae) with about 70 accepted species. Many cultivated forms are cauliflorous jaboticabas: flowers and berries form on the trunk and older wood. Closely related to Myrciaria; older names such as Myrciaria cauliflora now belong in Plinia.",
      pt: "Género das Pliniinae (Myrtaceae) com cerca de 70 espécies aceites. Muitas formas cultivadas são jabuticabas caulifloras: flores e bagas no tronco e madeira velha. Próximo de Myrciaria; nomes antigos como Myrciaria cauliflora pertencem hoje a Plinia.",
      es: "Género de Pliniinae (Myrtaceae) con unas 70 especies aceptadas. Muchas formas cultivadas son jaboticabas caulifloras: flores y bayas en tronco y madera vieja. Cercano a Myrciaria; nombres antiguos como Myrciaria cauliflora pertenecen hoy a Plinia.",
      fr: "Genre des Pliniinae (Myrtaceae) avec environ 70 espèces acceptées. De nombreuses formes cultivées sont des jaboticabas cauliflores : fleurs et baies sur le tronc et le vieux bois. Proche de Myrciaria ; d’anciens noms comme Myrciaria cauliflora appartiennent aujourd’hui à Plinia.",
      it: "Genere delle Pliniinae (Myrtaceae) con circa 70 specie accettate. Molte forme coltivate sono jaboticaba cauliflore: fiori e bacche su tronco e legno vecchio. Affine a Myrciaria; nomi antichi come Myrciaria cauliflora appartengono oggi a Plinia.",
    },
    graftingNotes: "Im Beispiel dienen Plinia-Arten einander als Unterlage, vor allem Plinia cauliflora.",
    dwc: {
      scientificName: "Plinia L.",
      scientificNameAuthorship: "L.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  namedSpecies(
    "plinia-cauliflora",
    "Plinia cauliflora",
    "plinia",
    "Jaboticaba: langsam wachsender, oft mehrstämmiger Myrtenbaum mit Cauliflorie. Weiße Blütenbüschel und dunkle, dünnschalige Beeren sitzen direkt am Stamm; das Fruchtfleisch ist gallertartig-süßsäuerlich. Heimat ist die Mata Atlântica Brasiliens; in Kultur braucht die Art hellen Standort, leicht saures durchlässiges Substrat und frostfreie Überwinterung. Im Kladogramm bewährte Unterlage für weitere Plinia-Arten.",
    {
      author: "(Mart.) Kausel",
      synonyms: ["Myrciaria cauliflora"],
      commonNames: {
        de: "Jaboticaba",
        en: "jaboticaba",
        pt: "Jabuticaba",
        es: "jaboticaba",
        fr: "jaboticaba",
        it: "jaboticaba",
      },
      origin: "Südostbrasilien (Mata Atlântica und angrenzende Feuchtwälder)",
      growthHabit: "Langsam wachsender, oft mehrstämmiger immergrüner Baum; in Kultur kompakter als im Freiland",
      growthHabitByLang: {
        en: "Slow-growing, often multi-stemmed evergreen tree; more compact in containers than in the open",
        pt: "Árvore perene de crescimento lento, muitas vezes multitronco; em vaso mais compacta que no campo",
        es: "Árbol perenne de crecimiento lento, a menudo multitroncal; en maceta más compacto que en campo",
        fr: "Arbre sempervirent à croissance lente, souvent polycaule ; plus compact en pot qu’en pleine terre",
        it: "Albero sempreverde a crescita lenta, spesso plurifusto; in vaso più compatto che in campo",
      },
      minTempC: "Kurzzeitig nahe 0 °C, besser frostfrei (ideal etwa 8–15 °C im Winter)",
      fruitNotes:
        "Dunkle, dünnschalige Beeren direkt am Stamm, meist mit einem bis wenigen Samen. Fruchtfleisch gallertartig-süßsäuerlich; die Schale ist gerbstoffreich und färbt stark.",
      fruitNotesByLang: {
        en: "Dark, thin-skinned berries on the trunk, usually with one to a few seeds. Pulp gelatinous and sweet-tart; the skin is tannin-rich and stains strongly.",
        pt: "Bagas escuras de casca fina no tronco, em geral com uma a poucas sementes. Polpa gelatinosa e agridoce; a casca é rica em taninos e tingue forte.",
        es: "Bayas oscuras de piel fina en el tronco, por lo general con una o pocas semillas. Pulpa gelatinosa y agridulce; la piel es rica en taninos y tiñe mucho.",
        fr: "Baies sombres à peau fine sur le tronc, en général avec une à quelques graines. Pulpe gélatineuse, douce-acide ; la peau est riche en tanins et colore fort.",
        it: "Bacche scure a buccia sottile sul tronco, di solito con uno o pochi semi. Polpa gelatinosa agrodolce; la buccia è ricca di tannini e macchia forte.",
      },
      descriptions: {
        en: "Jaboticaba: slow-growing myrtle with cauliflory. White flower clusters and dark berries sit on the trunk; the pulp is gelatinous and sweet-tart. Native to Brazil’s Atlantic Forest; needs bright light, a slightly acidic free-draining mix and frost-free winter housing. Proven rootstock for other Plinia species on the cladogram.",
        pt: "Jabuticaba: mirtácea de crescimento lento com caulifloria. Tufos de flores brancas e bagas escuras no tronco; polpa gelatinosa e agridoce. Nativa da Mata Atlântica; precisa de luz, substrato levemente ácido e drenado e invernada sem geada. Porta-enxerto comprovado para outras Plinia no cladograma.",
        es: "Jaboticaba: mirtácea de crecimiento lento con caulifloria. Racimos blancos y bayas oscuras en el tronco; pulpa gelatinosa y agridulce. Nativa de la Mata Atlántica; pide luz, sustrato algo ácido y drenante e invernada sin heladas. Patrón fiable para otras Plinia en el cladograma.",
        fr: "Jaboticaba : myrtacée à croissance lente et cauliflorie. Bouquets blancs et baies sombres sur le tronc ; pulpe gélatineuse, douce-acide. Originaire de la forêt atlantique ; lumière, substrat légèrement acide et drainant, hivernage hors gel. Porte-greffe éprouvé pour d’autres Plinia sur le cladogramme.",
        it: "Jaboticaba: mirtacea a crescita lenta con caulifloria. Ciuffi di fiori bianchi e bacche scure sul tronco; polpa gelatinosa agrodolce. Originaria della Mata Atlântica; luce, substrato leggermente acido e drenante, svernamento senza gelo. Portinnesto collaudato per altre Plinia nel cladogramma.",
      },
      graftingNotes: "Im Beispiel die Unterlage für weitere Plinia-Arten.",
    },
  ),
  namedSpecies(
    "plinia-trunciflora",
    "Plinia trunciflora",
    "plinia",
    "Jabuticaba-de-cabinho: stammblütige Myrtaceae aus Südbrasilien. Dunkle Früchte hängen oft an kurzen Stielen am Stamm — ein praktisches Merkmal gegenüber Plinia cauliflora. Kultur wie Jaboticaba; im Kladogramm erprobtes Edelreis auf P. cauliflora.",
    {
      author: "(O.Berg) Kausel",
      commonNames: {
        de: "Cabinho-Jaboticaba",
        en: "cabinho jaboticaba",
        pt: "Jabuticaba-de-cabinho",
        es: "jaboticaba de cabinho",
        fr: "jaboticaba cabinho",
        it: "jaboticaba cabinho",
      },
      origin: "Südbrasilien und angrenzende Gebiete",
      growthHabit: "Immergrüner Baum mit stammnaher Blüte und Frucht",
      growthHabitByLang: {
        en: "Evergreen tree with flowers and fruit near the trunk",
        pt: "Árvore perene com flor e fruto junto ao tronco",
        es: "Árbol perenne con flor y fruto cerca del tronco",
        fr: "Arbre sempervirent à floraison et fructification près du tronc",
        it: "Albero sempreverde con fioritura e frutto vicino al tronco",
      },
      fruitNotes: "Dunkle Früchte an kurzen Stielen am Stamm; Geschmack süßsäuerlich.",
      fruitNotesByLang: {
        en: "Dark fruit on short stalks on the trunk; sweet-tart flavour.",
        pt: "Frutos escuros em pedúnculos curtos no tronco; sabor agridoce.",
        es: "Frutos oscuros en pedúnculos cortos en el tronco; sabor agridulce.",
        fr: "Fruits sombres sur courts pédoncules au tronc ; goût douce-acide.",
        it: "Frutti scuri su peduncoli corti sul tronco; sapore agrodolce.",
      },
      descriptions: {
        en: "Cabinho jaboticaba: cauliflorous Myrtaceae from southern Brazil. Dark fruit often hangs on short stalks — a useful field character versus Plinia cauliflora. Culture as for jaboticaba; proven scion on P. cauliflora on the cladogram.",
        pt: "Jabuticaba-de-cabinho: Myrtaceae cauliflora do sul do Brasil. Frutos escuros muitas vezes em pedúnculos curtos — carácter útil face a Plinia cauliflora. Cultivo como jabuticaba; enxerto comprovado em P. cauliflora no cladograma.",
        es: "Jaboticaba de cabinho: Myrtaceae cauliflora del sur de Brasil. Frutos oscuros a menudo en pedúnculos cortos — rasgo útil frente a Plinia cauliflora. Cultivo como jaboticaba; injerto probado sobre P. cauliflora en el cladograma.",
        fr: "Jaboticaba cabinho : Myrtacée cauliflore du sud du Brésil. Fruits sombres souvent sur courts pédoncules — caractère utile face à Plinia cauliflora. Culture comme le jaboticaba ; greffon éprouvé sur P. cauliflora sur le cladogramme.",
        it: "Jaboticaba cabinho: Myrtaceae cauliflora del sud del Brasile. Frutti scuri spesso su peduncoli corti — carattere utile rispetto a Plinia cauliflora. Coltura come jaboticaba; innesto collaudato su P. cauliflora nel cladogramma.",
      },
      graftingNotes: "Im Beispiel ein erprobtes Edelreis auf Plinia cauliflora.",
    },
  ),
  namedSpecies(
    "plinia-edulis",
    "Plinia edulis",
    "plinia",
    "Cambucá: immergrüner Mittelbaum der brasilianischen Atlantikwälder. Anders als die dunklen Jaboticabas trägt er gelbgrüne, saftige und aromatische Früchte. Steht in den Pliniinae nahe den stammfrüchtigen Plinia-Arten; Kultur warm, hell und frostfrei.",
    {
      commonNames: {
        de: "Cambucá",
        en: "cambuca",
        pt: "Cambucá",
        es: "cambucá",
        fr: "cambucá",
        it: "cambucá",
      },
      origin: "Atlantikwald Brasiliens",
      growthHabit: "Immergrüner Mittelbaum mit kräftigerer Krone als die klassischen Jaboticabas",
      growthHabitByLang: {
        en: "Evergreen mid-sized tree with a stronger crown than classic jaboticabas",
        pt: "Árvore média perene com copa mais vigorosa que as jabuticabas clássicas",
        es: "Árbol mediano perenne con copa más vigorosa que las jaboticabas clásicas",
        fr: "Arbre moyen sempervirent à couronne plus vigoureuse que les jaboticabas classiques",
        it: "Albero medio sempreverde con chioma più vigorosa delle jaboticaba classiche",
      },
      fruitNotes: "Gelbgrüne Früchte mit saftigem, aromatischem Fleisch; frisch oder als Saft und Gelee.",
      fruitNotesByLang: {
        en: "Yellow-green fruit with juicy aromatic flesh; fresh or as juice and jelly.",
        pt: "Frutos amarelo-esverdeados de polpa suculenta e aromática; in natura ou em suco e geleia.",
        es: "Frutos verdeamarillos de carne jugosa y aromática; frescos o en jugo y jalea.",
        fr: "Fruits jaune-vert à chair juteuse et aromatique ; frais ou en jus et gelée.",
        it: "Frutti giallo-verdi a polpa succosa e aromatica; freschi o in succo e gelatina.",
      },
      descriptions: {
        en: "Cambucá: evergreen mid-sized tree of Brazil’s Atlantic forests. Unlike dark jaboticabas it bears yellow-green juicy fruit. Near cauliflorous Plinia in Pliniinae; needs warm, bright, frost-free culture.",
        pt: "Cambucá: árvore média perene das florestas atlânticas do Brasil. Diferente das jabuticabas escuras, dá frutos amarelo-esverdeados e suculentos. Perto das Plinia caulifloras nas Pliniinae; cultivo quente, claro e sem geada.",
        es: "Cambucá: árbol mediano perenne de los bosques atlánticos de Brasil. A diferencia de las jaboticabas oscuras, da frutos verdeamarillos y jugosos. Cerca de las Plinia caulifloras en Pliniinae; cultivo cálido, luminoso y sin heladas.",
        fr: "Cambucá : arbre moyen sempervirent des forêts atlantiques du Brésil. Contrairement aux jaboticabas sombres, il porte des fruits jaune-vert juteux. Proche des Plinia cauliflores chez les Pliniinae ; culture chaude, lumineuse et hors gel.",
        it: "Cambucá: albero medio sempreverde delle foreste atlantiche del Brasile. A differenza delle jaboticaba scure porta frutti giallo-verdi succosi. Vicino alle Plinia cauliflore nelle Pliniinae; coltura calda, luminosa e senza gelo.",
      },
    },
  ),
  namedSpecies(
    "plinia-coronata",
    "Plinia coronata",
    "plinia",
    "Plinia coronata (Jabuticaba-coroada): immergrüner Kleinbaum Südostbrasiliens aus dem engeren Verwandtschaftskreis um Plinia cauliflora. Cauliflorie mit büscheligen Blüten und dunklen Beeren am Stamm; Fruchtgröße, Aroma und Reifezeit weichen von der klassischen Jaboticaba ab. In Kultur hell bis sonnig, gleichmäßig feucht, leicht sauer und frostfrei; im Kladogramm Versuchsedelreis auf P. cauliflora.",
    {
      synonyms: ["Myrciaria coronata"],
      commonNames: {
        de: "Gekrönte Jaboticaba",
        en: "crowned jaboticaba",
        pt: "Jabuticaba-coroada",
        es: "jaboticaba coronada",
        fr: "jaboticaba couronnée",
        it: "jaboticaba coronata",
      },
      origin: "Südostbrasilien, feuchte Atlantikwälder",
      growthHabit: "Immergrüner Kleinbaum; in Kultur kompakt und langsam wachsend",
      growthHabitByLang: {
        en: "Evergreen small tree; compact and slow-growing in cultivation",
        pt: "Arvoreta perene; em cultivo compacta e de crescimento lento",
        es: "Arbolito perenne; en cultivo compacto y de crecimiento lento",
        fr: "Petit arbre sempervirent ; compact et à croissance lente en culture",
        it: "Alberello sempreverde; in coltura compatto e a crescita lenta",
      },
      fruitNotes:
        "Dunkle Beeren mit dünner Schale und süßsäuerlichem Fruchtfleisch am Stamm; Größe und Aroma unterscheiden sich von Plinia cauliflora.",
      fruitNotesByLang: {
        en: "Dark berries with thin skin and sweet-tart pulp on the trunk; size and aroma differ from Plinia cauliflora.",
        pt: "Bagas escuras de casca fina e polpa agridoce no tronco; tamanho e aroma diferem de Plinia cauliflora.",
        es: "Bayas oscuras de piel fina y pulpa agridulce en el tronco; tamaño y aroma difieren de Plinia cauliflora.",
        fr: "Baies sombres à peau fine et pulpe douce-acide sur le tronc ; taille et arôme diffèrent de Plinia cauliflora.",
        it: "Bacche scure a buccia sottile e polpa agrodolce sul tronco; taglia e aroma differiscono da Plinia cauliflora.",
      },
      descriptions: {
        en: "Crowned jaboticaba: evergreen small tree of southeastern Brazil in the closer circle around Plinia cauliflora. Cauliflory with clustered flowers and dark berries on the trunk; fruit size, aroma and ripening differ from classic jaboticaba. Bright to sunny, evenly moist, slightly acidic and frost-free in culture; experimental scion on P. cauliflora on the cladogram.",
        pt: "Jabuticaba-coroada: arvoreta perene do sudeste do Brasil no círculo próximo de Plinia cauliflora. Caulifloria com flores em tufos e bagas escuras no tronco; tamanho, aroma e maturação diferem da jabuticaba clássica. Em cultivo clara a ensolarada, umidade uniforme, levemente ácida e sem geada; enxerto experimental em P. cauliflora no cladograma.",
        es: "Jaboticaba coronada: arbolito perenne del sureste de Brasil en el círculo próximo de Plinia cauliflora. Caulifloria con flores en racimo y bayas oscuras en el tronco; tamaño, aroma y maduración difieren de la jaboticaba clásica. En cultivo luminoso a soleado, humedad uniforme, algo ácido y sin heladas; injerto experimental sobre P. cauliflora en el cladograma.",
        fr: "Jaboticaba couronnée : petit arbre sempervirent du sud-est du Brésil, dans le cercle proche de Plinia cauliflora. Cauliflorie avec fleurs en bouquets et baies sombres sur le tronc ; taille, arôme et maturité diffèrent du jaboticaba classique. En culture lumineuse à ensoleillée, humidité régulière, légèrement acide et hors gel ; greffon expérimental sur P. cauliflora sur le cladogramme.",
        it: "Jaboticaba coronata: alberello sempreverde del sud-est del Brasile nella cerchia di Plinia cauliflora. Caulifloria con fiori a ciuffi e bacche scure sul tronco; taglia, aroma e maturazione differiscono dal jaboticaba classico. In coltura luminosa o soleggiata, umidità uniforme, leggermente acida e senza gelo; innesto sperimentale su P. cauliflora nel cladogramma.",
      },
      graftingNotes: "Im Beispiel ein Versuchsedelreis auf Plinia cauliflora.",
    },
  ),
  namedSpecies(
    "plinia-phitrantha",
    "Plinia phitrantha",
    "plinia",
    "Amazonasnahe Plinia mit eher kleinem Wuchs und kleinen aromatischen Beeren. In Sammlungen als eigene Art geführt; hortikulturell teils als „aureana“ gehandelt. Synonymik und Abgrenzung zu nahen Formen gegen aktuelle Checklisten prüfen. Kultur tropisch-warm, hell und gleichmäßig feucht ohne Staunässe.",
    {
      synonyms: ["Plinia aureana"],
      commonNames: {
        de: "Phitrantha-Jaboticaba",
        en: "phitrantha jaboticaba",
        pt: "jabuticaba-phitrantha",
        es: "jaboticaba phitrantha",
        fr: "jaboticaba phitrantha",
        it: "jaboticaba phitrantha",
      },
      origin: "Nördliches Südamerika (amazonische Affinität)",
      growthHabit: "Immergrüner Kleinbaum oder großer Strauch",
      growthHabitByLang: {
        en: "Evergreen small tree or large shrub",
        pt: "Arvoreta perene ou arbusto grande",
        es: "Arbolito perenne o arbusto grande",
        fr: "Petit arbre sempervirent ou grand arbuste",
        it: "Alberello sempreverde o grande arbusto",
      },
      fruitNotes: "Kleine aromatische Beeren; Ertrag und Größe schwanken mit Herkunft und Kultur.",
      fruitNotesByLang: {
        en: "Small aromatic berries; yield and size vary with provenance and culture.",
        pt: "Bagas pequenas e aromáticas; rendimento e tamanho variam com origem e cultivo.",
        es: "Bayas pequeñas y aromáticas; rendimiento y tamaño varían con origen y cultivo.",
        fr: "Petites baies aromatiques ; rendement et taille varient selon provenance et culture.",
        it: "Bacche piccole e aromatiche; resa e taglia variano con provenienza e coltura.",
      },
      descriptions: {
        en: "Amazon-near Plinia of rather small stature with small aromatic berries. Treated as its own species in collections; horticulturally sometimes sold as “aureana”. Check synonymy against current checklists. Needs tropical-warm, bright, evenly moist culture without waterlogging.",
        pt: "Plinia de afinidade amazônica, de porte menor e bagas pequenas e aromáticas. Em coleções como espécie própria; no horto às vezes como „aureana“. Verificar sinonímia em listas atuais. Cultivo tropical-quente, claro e com umidade uniforme sem encharcamento.",
        es: "Plinia de afinidad amazónica, de porte menor y bayas pequeñas y aromáticas. En colecciones como especie propia; en vivero a veces como „aureana“. Contrastar sinonimia con listas actuales. Cultivo cálido-tropical, luminoso y con humedad uniforme sin encharque.",
        fr: "Plinia d’affinité amazonienne, de port plutôt petit et à petites baies aromatiques. En collection comme espèce propre ; en horticulture parfois sous le nom « aureana ». Vérifier la synonymie sur les listes actuelles. Culture tropicale-chaude, lumineuse et humidité régulière sans asphyxie.",
        it: "Plinia di affinità amazzonica, di portamento piuttosto piccolo e bacche piccole aromatiche. In collezione come specie propria; in vivaio a volte come „aureana“. Controllare la sinonimia sulle liste attuali. Coltura tropicale-calda, luminosa e umidità uniforme senza ristagni.",
      },
    },
  ),
  {
    id: "myrciaria",
    name: "Myrciaria",
    rank: "genus",
    parentId: "pliniinae",
    commonNames: { de: "Myrciaria", en: "myrciaria" },
    origin: "Tropisches Amerika",
    mya: 12,
    summary: "Gattung der Pliniinae, eng bei Plinia. Dazu gehören Camu-Camu und die Rumbeere.",
    graftingNotes: "Im Beispiel bleibt die Veredelung innerhalb der Gattung.",
  },
  namedSpecies("myrciaria-dubia", "Myrciaria dubia", "myrciaria", "Camu-Camu: ufernaher Strauch mit sehr sauren, vitaminreichen Früchten.", {
    author: "(Kunth) McVaugh",
    commonNames: { de: "Camu-Camu", en: "camu camu" },
    origin: "Überschwemmungswälder Amazoniens",
    growthHabit: "Strauch oder Kleinbaum, oft am Wasser",
    fruitNotes: "Runde, rotviolette, sehr saure Früchte mit wenigen Samen.",
  }),
  namedSpecies("myrciaria-floribunda", "Myrciaria floribunda", "myrciaria", "Rumbeere: weit verbreitete Art mit kleinen, süß-sauren Früchten. Im Beispiel auf Camu-Camu veredelt.", {
    author: "(H.West ex Willd.) O.Berg",
    commonNames: { de: "Rumbeere", en: "rumberry" },
    origin: "Karibik und tropisches Amerika",
    growthHabit: "Immergrüner Strauch oder Kleinbaum",
    fruitNotes: "Kleine orange bis dunkle Beeren.",
    graftingNotes: "Im Beispiel ein erprobtes Edelreis auf Myrciaria dubia.",
  }),
  namedSpecies("myrciaria-glazioviana", "Myrciaria glazioviana", "myrciaria", "Cabeludinha: gelb behaarte Früchte, in Brasilien als kleine Obstart bekannt.", {
    commonNames: { de: "Cabeludinha", pt: "Cabeludinha" },
    origin: "Atlantikwald Brasiliens",
    growthHabit: "Immergrüner Strauch",
    fruitNotes: "Gelbe, fein behaarte Früchte.",
  }),
  namedSpecies("myrciaria-vexator", "Myrciaria vexator", "myrciaria", "Blue grape: mittelamerikanische Art mit blauen, süßlichen Früchten.", {
    author: "McVaugh",
    commonNames: { en: "blue grape" },
    origin: "Mittelamerika und nördliches Südamerika",
    growthHabit: "Immergrüner Strauch oder Kleinbaum",
    fruitNotes: "Blaue Beeren mit mildem Geschmack.",
  }),
  {
    id: "neomitranthes",
    name: "Neomitranthes",
    rank: "genus",
    parentId: "pliniinae",
    commonNames: { de: "Neomitranthes" },
    origin: "Östliches Brasilien",
    mya: 0,
    summary: "Gattung der Pliniinae. Hier ohne einzelne Art aufgelöst.",
    dwc: {
      scientificName: "Neomitranthes D.Legrand",
      scientificNameAuthorship: "D.Legrand",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "siphoneugena",
    name: "Siphoneugena",
    rank: "genus",
    parentId: "pliniinae",
    commonNames: { de: "Siphoneugena" },
    origin: "Südamerika und Karibik",
    mya: 0,
    summary: "Gattung der Pliniinae mit kleinen Blütenröhren. Hier ohne einzelne Art aufgelöst.",
    dwc: {
      scientificName: "Siphoneugena O.Berg",
      scientificNameAuthorship: "O.Berg",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "myrcianthes",
    name: "Myrcianthes",
    rank: "genus",
    parentId: "eugeniinae",
    commonNames: { de: "Guabiju-Verwandte", en: "myrcianthes" },
    mya: 16,
    summary: "Gattung der Eugeniinae neben Eugenia, mit Guabiju und weiteren Beerenbäumen.",
  },
  {
    id: "myrcianthes-fragrans",
    name: "Myrcianthes fragrans",
    rank: "species",
    parentId: "myrcianthes",
    commonNames: { de: "Duftende Myrcianthes", en: "twinberry" },
    origin: "Florida, Karibik und tropisches Amerika",
    mya: 0,
    summary: "Aromatischer Kleinbaum oder Strauch mit paarigen, dunklen Beeren.",
    dwc: {
      scientificName: "Myrcianthes fragrans (Sw.) McVaugh",
      scientificNameAuthorship: "(Sw.) McVaugh",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "myrcianthes-pungens",
    name: "Myrcianthes pungens",
    rank: "species",
    parentId: "myrcianthes",
    synonyms: ["Eugenia pungens"],
    commonNames: { de: "Guabiju", en: "guabiju", pt: "Guabiju" },
    origin: "Südbrasilien, Paraguay, Uruguay und Nordostargentinien",
    growthHabit: "Immergrüner Kleinbaum, eher langsam",
    minTempC: "Kurzzeitig leichten Frost nahe 0 °C, besser frostfrei halten",
    fruitNotes: "Dunkle, rundliche Früchte mit süßem Fruchtfleisch und meist einem Samen.",
    graftingNotes: "Die Okulation auf Eugenia uniflora bleibt im Beispiel ohne dauerhafte Verbindung.",
    mya: 0,
    summary: "Südamerikanischer Obstbaum. Die dunklen Früchte werden Guabiju genannt und reifen am vorjährigen Holz.",
    dwc: {
      scientificName: "Myrcianthes pungens (O.Berg) D.Legrand",
      scientificNameAuthorship: "(O.Berg) D.Legrand",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
      taxonID: "GBIF:3188295",
    },
  },
  {
    id: "myrcianthes-pseudomato",
    name: "Myrcianthes pseudomato",
    rank: "species",
    parentId: "myrcianthes",
    commonNames: { de: "Mato", en: "mato" },
    origin: "Andenrand von Bolivien bis Nordwestargentinien",
    mya: 0,
    summary: "Bergwaldart der Gattung mit kleinen, dunklen Früchten.",
    dwc: {
      scientificName: "Myrcianthes pseudomato (D.Legrand) McVaugh",
      scientificNameAuthorship: "(D.Legrand) McVaugh",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  namedSpecies("myrcianthes-cisplatensis", "Myrcianthes cisplatensis", "myrcianthes", "Guabirá: Kleinbaum der Flusswälder mit gelben bis orangefarbenen Früchten.", {
    author: "(Cambess.) O.Berg",
    commonNames: { de: "Guabirá", pt: "Guabirá" },
    origin: "Südbrasilien, Paraguay, Uruguay und Nordostargentinien",
    growthHabit: "Immergrüner Kleinbaum",
    fruitNotes: "Gelborange Beeren mit süßlichem Fleisch.",
  }),
  {
    id: "myrcia",
    name: "Myrcia",
    rank: "genus",
    parentId: "myrciinae",
    commonNames: { de: "Myrcia", en: "myrcia" },
    origin: "Tropisches Amerika",
    mya: 12,
    summary: "Artenreiche Gattung der Myrciinae, mit vielen duftenden Blättern und kleinen Beeren.",
    dwc: {
      scientificName: "Myrcia DC.",
      scientificNameAuthorship: "DC.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  namedSpecies("myrcia-splendens", "Myrcia splendens", "myrcia", "Weit verbreitete Myrcia mit glänzenden Blättern und kleinen dunklen Früchten.", {
    author: "(Sw.) DC.",
    origin: "Tropisches Amerika",
    growthHabit: "Immergrüner Strauch oder Kleinbaum",
    fruitNotes: "Kleine dunkle Beeren.",
  }),
  namedSpecies("myrcia-tomentosa", "Myrcia tomentosa", "myrcia", "Behaarte Myrcia der Savannen und Waldränder.", {
    author: "(Aubl.) DC.",
    origin: "Tropisches Südamerika",
    growthHabit: "Immergrüner Strauch",
    fruitNotes: "Kleine behaarte Beeren.",
  }),
  namedSpecies("myrcia-guianensis", "Myrcia guianensis", "myrcia", "Guayana-Myrcia, ein häufiger Strauch trockenerer Standorte.", {
    author: "(Aubl.) DC.",
    origin: "Nördliches Südamerika",
    growthHabit: "Immergrüner Strauch",
    fruitNotes: "Kleine Beeren.",
  }),
  namedSpecies("myrcia-selloi", "Myrcia selloi", "myrcia", "Südbrasilianische Myrcia, hier als Sammlungsart der Gattung.", {
    origin: "Süd- und Südostbrasilien",
    growthHabit: "Immergrüner Strauch",
    fruitNotes: "Kleine dunkle Beeren.",
  }),
  {
    id: "marlierea",
    name: "Marlierea",
    rank: "genus",
    parentId: "myrciinae",
    commonNames: { de: "Marlierea" },
    origin: "Tropisches Amerika",
    mya: 0,
    summary: "Traditionell eigene Gattung. Viele Arten werden heute zu Myrcia gestellt; der Ausschnitt zeigt sie als eigene Linie.",
    dwc: {
      scientificName: "Marlierea Cambess.",
      scientificNameAuthorship: "Cambess.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "calyptranthes",
    name: "Calyptranthes",
    rank: "genus",
    parentId: "myrciinae",
    commonNames: { de: "Calyptranthes" },
    origin: "Tropisches Amerika",
    mya: 0,
    summary: "Gattung mit mützenartigem Blütenkelch. In neueren Bearbeitungen oft in Myrcia eingeschlossen.",
    dwc: {
      scientificName: "Calyptranthes Sw.",
      scientificNameAuthorship: "Sw.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "psidium",
    name: "Psidium",
    rank: "genus",
    parentId: "pimentinae",
    commonNames: { de: "Guaven", en: "guava", pt: "goiaba" },
    origin: "Tropisches Amerika",
    fruitNotes: "Beerenfrüchte, darunter die echte Guave.",
    mya: 14,
    summary: "Tropische Obstbäume der Pimentinae. Die Früchte sind als Guave bekannt.",
    graftingNotes: "Im Beispiel ist Psidium guajava die Unterlage für weitere Guaven und einen Versuch mit Campomanesia.",
    dwc: {
      scientificName: "Psidium L.",
      scientificNameAuthorship: "L.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  namedSpecies("psidium-guajava", "Psidium guajava", "psidium", "Echte Guave: weit gepflanzter Obstbaum mit aromatischem, samenreichem Fruchtfleisch.", {
    author: "L.",
    commonNames: { de: "Guave", en: "guava", pt: "Goiaba", es: "guayaba", fr: "goyave", it: "guava" },
    origin: "Tropisches Amerika, weltweit in den Tropen gepflanzt",
    growthHabit: "Immergrüner Kleinbaum",
    growthHabitByLang: {
      en: "Evergreen small tree",
      pt: "Pequena árvore perene",
      es: "Arbolito perenne",
      fr: "Petit arbre sempervirent",
      it: "Piccolo albero sempreverde",
    },
    fruitNotes: "Runde bis birnenförmige Beeren, weißes oder rosa Fleisch, viele harte Samen.",
    fruitNotesByLang: {
      en: "Round to pear-shaped berries, white or pink flesh, many hard seeds.",
      pt: "Bagas redondas a piriformes, polpa branca ou rosa, muitas sementes duras.",
      es: "Bayas de redondas a piriformes, pulpa blanca o rosa, muchas semillas duras.",
      fr: "Baies rondes à piriformes, chair blanche ou rose, nombreuses graines dures.",
      it: "Bacche da rotonde a piriformi, polpa bianca o rosa, molti semi duri.",
    },
    descriptions: {
      en: "Common guava: a widely planted fruit tree with aromatic, seed-rich pulp.",
      pt: "Goiaba verdadeira: árvore frutífera muito plantada, de polpa aromática e rica em sementes.",
      es: "Guayaba común: frutal muy plantado, de pulpa aromática y rica en semillas.",
      fr: "Goyavier commun : arbre fruitier très planté, à pulpe aromatique et riche en graines.",
      it: "Guava comune: albero da frutto molto coltivato, dalla polpa aromatica e ricca di semi.",
    },
    graftingNotes: "Im Beispiel Unterlage für Psidium cattleyanum und Campomanesia xanthocarpa.",
  }),
  namedSpecies("psidium-cattleyanum", "Psidium cattleyanum", "psidium", "Erdbeerguave: dichter Strauch mit roten oder gelben, würzigen Früchten. Im Beispiel auf der echten Guave.", {
    author: "Sabine",
    commonNames: { de: "Erdbeerguave", en: "strawberry guava", pt: "Araçá" },
    origin: "Ostbrasilien",
    growthHabit: "Immergrüner Strauch oder Kleinbaum",
    minTempC: "Kurzzeitig leichten Frost, sicherer frostfrei",
    fruitNotes: "Kleine rote oder gelbe Früchte mit vielen Samen.",
    graftingNotes: "Im Beispiel ein erprobtes Edelreis auf Psidium guajava.",
  }),
  namedSpecies("psidium-friedrichsthalianum", "Psidium friedrichsthalianum", "psidium", "Costa-Rica-Guave: sehr saure, aromatische Früchte, oft für Getränke.", {
    author: "(O.Berg) Nied.",
    commonNames: { de: "Costa-Rica-Guave", en: "costa rican guava" },
    origin: "Mittelamerika",
    growthHabit: "Immergrüner Kleinbaum",
    fruitNotes: "Kleine gelbe, saure Früchte.",
  }),
  namedSpecies("psidium-guineense", "Psidium guineense", "psidium", "Brasilianische Guave der Savannen, mit kleineren, würzigen Früchten.", {
    author: "Sw.",
    commonNames: { de: "Brasilianische Guave", en: "brazilian guava", pt: "Araçá-do-campo" },
    origin: "Tropisches Amerika",
    growthHabit: "Immergrüner Strauch",
    fruitNotes: "Gelbliche, aromatische Beeren.",
  }),
  {
    id: "campomanesia",
    name: "Campomanesia",
    rank: "genus",
    parentId: "pimentinae",
    commonNames: { de: "Gabirobas", en: "campomanesia" },
    origin: "Tropisches und subtropisches Südamerika",
    mya: 12,
    summary: "Gattung der Pimentinae mit duftenden Früchten, darunter Gabiroba und Cambuci.",
    graftingNotes: "Die Verbindung mit Psidium ist im Beispiel nur ein Versuch über die Gattungsgrenze.",
  },
  namedSpecies("campomanesia-xanthocarpa", "Campomanesia xanthocarpa", "campomanesia", "Gabiroba: gelbe, stark duftende Früchte. Im Beispiel versuchsweise auf Psidium guajava.", {
    author: "(Mart.) O.Berg",
    commonNames: { de: "Gabiroba", pt: "Guabiroba" },
    origin: "Südbrasilien, Paraguay und Nordostargentinien",
    growthHabit: "Immergrüner Kleinbaum",
    fruitNotes: "Gelbe, dünnschalige Früchte mit aromatischem Fleisch.",
    graftingNotes: "Im Beispiel ein Versuchsedelreis auf Psidium guajava.",
  }),
  namedSpecies("campomanesia-lineatifolia", "Campomanesia lineatifolia", "campomanesia", "Palillo: andine Art mit gelben, süß-sauren Früchten.", {
    author: "Ruiz & Pav.",
    commonNames: { de: "Palillo", en: "palillo" },
    origin: "Anden von Kolumbien bis Bolivien",
    growthHabit: "Immergrüner Kleinbaum",
    fruitNotes: "Gelbe Früchte mit wenigen Samen.",
  }),
  namedSpecies("campomanesia-phaea", "Campomanesia phaea", "campomanesia", "Cambuci: grüne, abgeflachte, sehr aromatische Früchte des Atlantikwalds.", {
    author: "(O.Berg) Landrum",
    commonNames: { de: "Cambuci", pt: "Cambuci" },
    origin: "Atlantikwald von São Paulo",
    growthHabit: "Immergrüner Kleinbaum",
    fruitNotes: "Grüne, scheibenförmige Früchte, säuerlich und duftend.",
  }),
  namedSpecies("campomanesia-guazumifolia", "Campomanesia guazumifolia", "campomanesia", "Sete-capotes: gerippte, gelbe Früchte an einem mittelgroßen Baum.", {
    author: "(Cambess.) O.Berg",
    commonNames: { pt: "Sete-capotes" },
    origin: "Südbrasilien bis Nordargentinien",
    growthHabit: "Immergrüner Baum",
    fruitNotes: "Gerippte gelbe Früchte.",
  }),
  namedSpecies("campomanesia-adamantium", "Campomanesia adamantium", "campomanesia", "Gabiroba des Cerrado, ein niedriger Strauch mit kleinen gelben Früchten.", {
    author: "(Cambess.) O.Berg",
    commonNames: { pt: "Gabiroba-do-campo" },
    origin: "Cerrado Brasiliens",
    growthHabit: "Niedriger Strauch",
    fruitNotes: "Kleine gelbe, aromatische Früchte.",
  }),
  {
    id: "mosiera",
    name: "Mosiera",
    rank: "genus",
    parentId: "pimentinae",
    commonNames: { de: "Mosiera" },
    origin: "Karibik und Florida",
    mya: 0,
    summary: "Kleine Gattung der Pimentinae. Hier ohne einzelne Art aufgelöst.",
    dwc: {
      scientificName: "Mosiera Small",
      scientificNameAuthorship: "Small",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
    },
  },
  {
    id: "eugenia",
    name: "Eugenia",
    rank: "genus",
    parentId: "eugeniinae",
    commonNames: { de: "Kirschmyrten", en: "eugenia", pt: "Eugênias", es: "eugenias", fr: "eugénies", it: "eugenie" },
    descriptions: {
      en: "Large genus of the Eugeniinae. This excerpt keeps clades 1 to 13, from subg. Pseudeugenia to sect. Umbellatae.",
      pt: "Grande gênero das Eugeniinae. Este recorte mantém os clados 1 a 13, do subg. Pseudeugenia à sect. Umbellatae.",
      es: "Gran género de las Eugeniinae. Este recorte conserva los clados 1 a 13, del subg. Pseudeugenia a la sect. Umbellatae.",
      fr: "Grand genre des Eugeniinae. Cet extrait conserve les clades 1 à 13, du subg. Pseudeugenia à la sect. Umbellatae.",
      it: "Grande genere delle Eugeniinae. Questo estratto conserva i cladi 1–13, dal subg. Pseudeugenia alla sect. Umbellatae.",
    },
    origin: "Tropen und Subtropen, Schwerpunkt Amerika",
    growthHabit: "Immergrüne Sträucher und Kleinbäume",
    graftingNotes:
      "Die Veredelungen in diesem Ausschnitt sind didaktische Beispiele innerhalb von Eugenia und zu einzelnen Schwestergattungen, keine Sortenempfehlung.",
    mya: 30,
    summary: "Große Gattung der Eugeniinae. Der Ausschnitt behält die Kladen 1 bis 13, von Subg. Pseudeugenia bis Sect. Umbellatae.",
    dwc: {
      scientificName: "Eugenia P.Micheli ex L.",
      scientificNameAuthorship: "P.Micheli ex L.",
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
      taxonID: "urn:lsid:ipni.org:names:326088-2",
    },
  },
  {
    id: "eugenia-subg-pseudeugenia",
    name: "Pseudeugenia",
    rank: "subgenus",
    parentId: "eugenia",
    cladeLabel: "Clade 1",
    commonNames: { de: "Untergattung Pseudeugenia" },
    mya: 18,
    summary: "Subg. Pseudeugenia, Klade 1. Hier unter anderem Uvaia und Cagaita.",
  },
  eugeniaSpecies("pyriformis", "eugenia-subg-pseudeugenia", "Clade 1", "Uvaia: gelbe, oft birnenförmige Früchte mit stark duftendem, saurem Fruchtfleisch.", {
    author: "Cambess.",
    taxonID: "urn:lsid:ipni.org:names:595694-1",
    synonyms: ["Pseudomyrcianthes pyriformis"],
    commonNames: { de: "Uvaia", en: "uvaia", pt: "Uvaia" },
    origin: "Süd- und Südostbrasilien bis Paraguay, Nordostargentinien und Bolivien",
    growthHabit: "Immergrüner Kleinbaum, mäßiger Wuchs",
    minTempC: "Kurzzeitig nahe 0 °C, sonst frostfrei halten",
    fruitNotes: "Dünnschalige, gelbe Früchte mit wenigen bis mehreren Samen. Reif sehr aromatisch.",
    graftingNotes: "Im Beispiel Unterlage für Eugenia dysenterica und Edelreis auf Eugenia uniflora.",
  }),
  eugeniaSpecies("azuruensis", "eugenia-subg-pseudeugenia", "Clade 1", "Art der Klade 1. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("pohliana", "eugenia-subg-pseudeugenia", "Clade 1", "Art der Klade 1 aus dem weiteren Umfeld von Uvaia und Cagaita."),
  eugeniaSpecies("dysenterica", "eugenia-subg-pseudeugenia", "Clade 1", "Cagaita: Cerrado-Baum mit gelben, säuerlichen Früchten, die frisch leicht abführend sein können.", {
    author: "DC.",
    commonNames: { de: "Cagaita", en: "cagaita", pt: "Cagaita" },
    origin: "Brasilianischer Cerrado, vor allem Mittelbrasilien",
    growthHabit: "Kleiner bis mittlerer Baum, in der Savanne oft breitkronig",
    minTempC: "Frostfrei; kurze kühle Nächte werden eher vertragen als echte Kälte",
    fruitNotes: "Dünne Schale, saftiges gelbes Fruchtfleisch und wenige abgeflachte Samen.",
    graftingNotes: "Im Beispiel ein erprobtes Edelreis auf Eugenia pyriformis, derselben Untergattung.",
  }),
  eugeniaSpecies("arenosa", "eugenia-subg-pseudeugenia", "Clade 1", "Sandstandort-Art der Klade 1. Im Ausschnitt ohne weitere Kulturangaben."),
  {
    id: "eugenia-subg-eugenia",
    name: "Subg. Eugenia",
    rank: "subgenus",
    parentId: "eugenia",
    cladeLabel: "Subg. Eugenia",
    commonNames: { de: "Untergattung Eugenia" },
    mya: 22,
    summary: "Subg. Eugenia mit den Sektionen der Kladen 2 bis 13, darunter die kultivierten Pitangas.",
  },
  {
    id: "eugenia-sect-excelsae",
    name: "Excelsae",
    rank: "section",
    parentId: "eugenia-subg-eugenia",
    cladeLabel: "Clade 2",
    commonNames: { de: "Sektion Excelsae" },
    mya: 12,
    summary: "Sect. Excelsae, Klade 2.",
  },
  eugeniaSpecies("excelsa", "eugenia-sect-excelsae", "Clade 2", "Art der Sektion Excelsae. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("pistaciifolia", "eugenia-sect-excelsae", "Clade 2", "Art der Sektion Excelsae mit pistazienähnlicher Belaubung im Namen.", { author: "DC." }),
  {
    id: "eugenia-sect-eugenia",
    name: "Sect. Eugenia",
    rank: "section",
    parentId: "eugenia-subg-eugenia",
    cladeLabel: "Clade 3",
    commonNames: { de: "Sektion Eugenia" },
    mya: 12,
    summary: "Sect. Eugenia, Klade 3. Hier stehen Surinamkirsche, Pitanga und Grumichama.",
  },
  eugeniaSpecies("uniflora", "eugenia-sect-eugenia", "Clade 3", "Surinamkirsche mit gerippten, kirschgroßen Früchten. In Brasilien ist Pitanga der übliche Name.", {
    author: "L.",
    taxonID: "urn:lsid:ipni.org:names:596263-1",
    synonyms: ["Eugenia michelii", "Stenocalyx uniflorus"],
    commonNames: { de: "Surinamkirsche", en: "Surinam cherry", pt: "Pitanga", es: "pitanga", fr: "cerise de Cayenne", it: "ciliegia di Suriname" },
    origin: "Östliches und südliches Südamerika, Schwerpunkt Brasilien",
    growthHabit: "Mehrstämmiger Kleinbaum oder Großstrauch, mäßiger Wuchs",
    growthHabitByLang: {
      en: "Multi-stemmed small tree or large shrub, moderate vigour",
      pt: "Pequena árvore de vários troncos ou arbusto grande, vigor moderado",
      es: "Arbolito de varios troncos o arbusto grande, vigor moderado",
      fr: "Petit arbre multicaule ou grand arbuste, vigueur modérée",
      it: "Piccolo albero a più fusti o grande arbusto, vigore moderato",
    },
    minTempC: "Kurzzeitig nahe 0 °C, sonst frostfrei halten",
    fruitNotes: "Achtfach gerippte Früchte, sauer-aromatisch, mit einem oder wenigen Samen.",
    fruitNotesByLang: {
      en: "Eight-ribbed fruit, tart and aromatic, with one or a few seeds.",
      pt: "Frutos com oito costelas, ácidos e aromáticos, com uma ou poucas sementes.",
      es: "Frutos con ocho costillas, ácidos y aromáticos, con una o pocas semillas.",
      fr: "Fruits à huit côtes, acidulés et aromatiques, à une ou quelques graines.",
      it: "Frutti con otto coste, aciduli e aromatici, con uno o pochi semi.",
    },
    descriptions: {
      en: "Surinam cherry with ribbed, cherry-sized fruit. In Brazil the usual name is pitanga.",
      pt: "Pitanga de frutos costados, do tamanho de uma cereja. No Brasil, Pitanga é o nome usual.",
      es: "Pitanga de frutos acostillados, del tamaño de una cereza. En Brasil, pitanga es el nombre habitual.",
      fr: "Cerise de Cayenne aux fruits côtelés, de la taille d’une cerise. Au Brésil, le nom courant est pitanga.",
      it: "Ciliegia di Suriname dai frutti costati, grandi come una ciliegia. In Brasile il nome usuale è pitanga.",
    },
    graftingNotes: "Dient im Beispiel als Edelreis auf Grumichama und Feijoa und als Unterlage für nahe Arten.",
  }),
  eugeniaSpecies("pitanga", "eugenia-sect-eugenia", "Clade 3", "Niedrige Pitanga des Campos mit kleinen gerippten Früchten. Eugenia selloi ist eine eigene akzeptierte Art und hier kein Synonym.", {
    author: "(O.Berg) Nied.",
    commonNames: { de: "Pitanga-do-cerrado", en: "pitanga", pt: "Pitanga" },
    origin: "Cerrado und Campos Brasiliens",
    growthHabit: "Niedriger, oft sparriger Strauch",
    minTempC: "Etwas kühletoleranter als die amazonischen Arten, dennoch frostfrei kultivieren",
    fruitNotes: "Kleine, gerippte, rote Früchte, säuerlich und aromatisch.",
    graftingNotes: "Im Beispiel ein erprobtes Edelreis auf Eugenia uniflora, derselben Sektion.",
  }),
  eugeniaSpecies("brasiliensis", "eugenia-sect-eugenia", "Clade 3", "Grumichama mit dunklen, kirschgroßen Früchten und süßem Fruchtfleisch.", {
    author: "Lam.",
    taxonID: "GBIF:171237635",
    synonyms: ["Stenocalyx brasiliensis"],
    commonNames: { de: "Grumichama", en: "Brazilian cherry", pt: "Grumixama" },
    origin: "Atlantischer Regenwald im Südosten Brasiliens",
    growthHabit: "Immergrüner Kleinbaum, eher langsam bis mäßig",
    minTempC: "Frostfrei; kurze Kühle nahe 0 °C wird oft vertragen",
    fruitNotes: "Dunkle Früchte mit wenigen Samen. Die Krone aus Kelchblättern bleibt oft erhalten.",
    graftingNotes: "Im Beispiel eine verträgliche Unterlage für Eugenia uniflora und ein Versuchspartner für Eugenia stipitata.",
  }),
  eugeniaSpecies("sulcata", "eugenia-sect-eugenia", "Clade 3", "Art der Sektion Eugenia. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("ligustrina", "eugenia-sect-eugenia", "Clade 3", "Weit verbreitete Art der Sektion Eugenia, von der Karibik bis Südamerika.", { author: "(Sw.) Willd." }),
  {
    id: "eugenia-sect-schizocalomyrtus",
    name: "Schizocalomyrtus",
    rank: "section",
    parentId: "eugenia-subg-eugenia",
    cladeLabel: "Clade 4",
    commonNames: { de: "Sektion Schizocalomyrtus" },
    mya: 12,
    summary: "Sect. Schizocalomyrtus, Klade 4. Dazu gehört die großfrüchtige Araçá-boi.",
  },
  eugeniaSpecies("longohypanthiata", "eugenia-sect-schizocalomyrtus", "Clade 4", "Art der Sektion Schizocalomyrtus. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("acutata", "eugenia-sect-schizocalomyrtus", "Clade 4", "Art der Sektion Schizocalomyrtus. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("stipitata", "eugenia-sect-schizocalomyrtus", "Clade 4", "Araçá-boi mit großen, dünnschaligen und sehr aromatischen Früchten aus dem Amazonasgebiet.", {
    author: "McVaugh",
    taxonID: "GBIF:5417551",
    commonNames: { de: "Araçá-boi", en: "araza", pt: "Araçá-boi" },
    origin: "Westliches Amazonasgebiet",
    growthHabit: "Kleiner Baum, in Kultur oft buschig und kräftig treibend",
    minTempC: "Tropisch; längere Temperaturen unter etwa 10 °C meiden",
    fruitNotes: "Große Früchte mit mehreren Samen. Das Fruchtfleisch ist weich und intensiv duftend.",
    graftingNotes: "Die Kombination mit Eugenia brasiliensis ist hier nur als Versuch geführt.",
  }),
  eugeniaSpecies("langsdorffii", "eugenia-sect-schizocalomyrtus", "Clade 4", "Art der Sektion Schizocalomyrtus. Im Ausschnitt ohne weitere Kulturangaben.", { author: "O.Berg" }),
  eugeniaSpecies("beaurepaireana", "eugenia-sect-schizocalomyrtus", "Clade 4", "Art der Sektion Schizocalomyrtus. Im Ausschnitt ohne weitere Kulturangaben."),
  {
    id: "eugenia-sect-racemosae",
    name: "Racemosae",
    rank: "section",
    parentId: "eugenia-subg-eugenia",
    cladeLabel: "Clade 5",
    commonNames: { de: "Sektion Racemosae" },
    mya: 12,
    summary: "Sect. Racemosae, Klade 5, mit traubigen Blütenständen.",
  },
  eugeniaSpecies("florida", "eugenia-sect-racemosae", "Clade 5", "Weit verbreitete Art der Sektion Racemosae.", { author: "DC." }),
  eugeniaSpecies("biflora", "eugenia-sect-racemosae", "Clade 5", "Art der Sektion Racemosae mit paarigen Blüten.", { author: "(L.) DC." }),
  eugeniaSpecies("patens", "eugenia-sect-racemosae", "Clade 5", "Art der Sektion Racemosae. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("capparidifolia", "eugenia-sect-racemosae", "Clade 5", "Art der Sektion Racemosae. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("orbignyana", "eugenia-sect-racemosae", "Clade 5", "Art der Sektion Racemosae. Im Ausschnitt ohne weitere Kulturangaben."),
  {
    id: "eugenia-sect-jossinia",
    name: "Jossinia",
    rank: "section",
    parentId: "eugenia-subg-eugenia",
    cladeLabel: "Clade 6",
    commonNames: { de: "Sektion Jossinia" },
    mya: 12,
    summary: "Sect. Jossinia, Klade 6. Hier stehen Kirschmyrte und Itacaré-Kirsche.",
  },
  eugeniaSpecies("involucrata", "eugenia-sect-jossinia", "Clade 6", "Kirschmyrte mit kirschroten Früchten. Der ältere Gattungsname Phyllocalyx bleibt als Synonym erhalten.", {
    author: "DC.",
    synonyms: ["Phyllocalyx involucratus"],
    commonNames: { de: "Kirschmyrte", en: "Rio Grande cherry", pt: "Cerejeira-do-rio-grande" },
    origin: "Südbrasilien und angrenzende Gebiete",
    growthHabit: "Schmaler Kleinbaum, mäßiger Wuchs",
    minTempC: "Etwas kühletoleranter als rein tropische Eugenia, dennoch frostfrei kultivieren",
    fruitNotes: "Kirschrote Früchte, süß-säuerlich, meist mit einem Samen.",
    graftingNotes: "Im Beispiel ein Versuchsedelreis auf Eugenia itacarensis, derselben Sektion.",
  }),
  eugeniaSpecies("itacarensis", "eugenia-sect-jossinia", "Clade 6", "Küstennahe Eugenia aus dem Raum Itacaré mit kleinen, kirschähnlichen Früchten.", {
    author: "Mattos",
    commonNames: { de: "Itacaré-Kirsche", en: "Itacaré cherry", pt: "Pitanga-de-itacaré" },
    origin: "Küste Bahias, um Itacaré",
    growthHabit: "Immergrüner Strauch oder Kleinbaum",
    minTempC: "Tropisch-warm; frostfrei und ohne längere Kühle halten",
    fruitNotes: "Kleine rote Früchte, süß-säuerlich, mit einem Samen.",
    graftingNotes: "Dient im Beispiel als Unterlage für Eugenia involucrata.",
  }),
  eugeniaSpecies("calycina", "eugenia-sect-jossinia", "Clade 6", "Cerrado-nahe Art mit auffälligem Kelch, in Kultur als kleine Kirsche bekannt.", { author: "Cambess." }),
  eugeniaSpecies("cuprea", "eugenia-sect-jossinia", "Clade 6", "Art der Sektion Jossinia. Im Ausschnitt ohne weitere Kulturangaben."),
  {
    id: "eugenia-sect-phyllocalyx",
    name: "Phyllocalyx",
    rank: "section",
    parentId: "eugenia-subg-eugenia",
    cladeLabel: "Clade 7",
    commonNames: { de: "Sektion Phyllocalyx" },
    mya: 12,
    summary: "Sect. Phyllocalyx, Klade 7, mit vergrößerten Kelchblättern.",
  },
  eugeniaSpecies("tinifolia", "eugenia-sect-phyllocalyx", "Clade 7", "Art der Sektion Phyllocalyx. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("paludosa", "eugenia-sect-phyllocalyx", "Clade 7", "Art der Sektion Phyllocalyx feuchter Standorte. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("brevistyla", "eugenia-sect-phyllocalyx", "Clade 7", "Art der Sektion Phyllocalyx. Im Ausschnitt ohne weitere Kulturangaben."),
  {
    id: "eugenia-sect-speciosae",
    name: "Speciosae",
    rank: "section",
    parentId: "eugenia-subg-eugenia",
    cladeLabel: "Clade 8",
    commonNames: { de: "Sektion Speciosae" },
    mya: 12,
    summary: "Sect. Speciosae, Klade 8.",
  },
  eugeniaSpecies("bunchosiifolia", "eugenia-sect-speciosae", "Clade 8", "Art der Sektion Speciosae. Im Ausschnitt ohne weitere Kulturangaben."),
  {
    id: "eugenia-sect-umbellatae",
    name: "Umbellatae",
    rank: "section",
    parentId: "eugenia-subg-eugenia",
    cladeLabel: "Clades 9–13",
    commonNames: { de: "Sektion Umbellatae" },
    mya: 12,
    summary: "Sect. Umbellatae. Die Kladen 9 bis 13 stehen hier als vier Gruppen unter der Sektion.",
  },
  {
    id: "eugenia-clade-aurata",
    name: "E. aurata-Gruppe",
    rank: "clade",
    parentId: "eugenia-sect-umbellatae",
    cladeLabel: "Clades 9–10",
    commonNames: { de: "Aurata- und Moschata-Gruppe" },
    mya: 6,
    summary: "Kladen 9 und 10 um Eugenia aurata und das weitere Moschata-Umfeld.",
  },
  eugeniaSpecies("aurata", "eugenia-clade-aurata", "Clades 9–10", "Namengebende Art der Kladen 9 und 10."),
  eugeniaSpecies("flavescens", "eugenia-clade-aurata", "Clades 9–10", "Art der Aurata-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("fasciculiflora", "eugenia-clade-aurata", "Clades 9–10", "Art der Aurata-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("punicifolia", "eugenia-clade-aurata", "Clades 9–10", "Weit verbreitete Art der Umbellatae mit granatapfelähnlicher Belaubung im Namen.", { author: "(Kunth) DC." }),
  eugeniaSpecies("lagoensis", "eugenia-clade-aurata", "Clades 9–10", "Art der Aurata-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("melanogyna", "eugenia-clade-aurata", "Clades 9–10", "Art der Aurata-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("wentii", "eugenia-clade-aurata", "Clades 9–10", "Art der Aurata-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  {
    id: "eugenia-clade-caribbean",
    name: "Karibische Gruppe",
    rank: "clade",
    parentId: "eugenia-sect-umbellatae",
    cladeLabel: "Clade 11",
    commonNames: { de: "Karibische Klade" },
    mya: 6,
    summary: "Klade 11, vor allem Arten der Karibik und angrenzender Küsten.",
  },
  eugeniaSpecies("foetida", "eugenia-clade-caribbean", "Clade 11", "Karibische Art der Klade 11.", { author: "Pers." }),
  eugeniaSpecies("monticola", "eugenia-clade-caribbean", "Clade 11", "Karibische Art der Klade 11.", { author: "(Sw.) DC." }),
  eugeniaSpecies("axillaris", "eugenia-clade-caribbean", "Clade 11", "Karibische Art der Klade 11, häufig auf Kalk.", { author: "(Sw.) Willd." }),
  eugeniaSpecies("lambertiana", "eugenia-clade-caribbean", "Clade 11", "Karibische Art der Klade 11."),
  {
    id: "eugenia-clade-astringens",
    name: "E. astringens-Gruppe",
    rank: "clade",
    parentId: "eugenia-sect-umbellatae",
    cladeLabel: "Clade 12",
    commonNames: { de: "Astringens-Gruppe" },
    mya: 6,
    summary: "Klade 12 um Eugenia astringens.",
  },
  eugeniaSpecies("astringens", "eugenia-clade-astringens", "Clade 12", "Namengebende Art der Klade 12."),
  eugeniaSpecies("pluriflora", "eugenia-clade-astringens", "Clade 12", "Art der Astringens-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("hiemalis", "eugenia-clade-astringens", "Clade 12", "Art der Astringens-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("bimarginata", "eugenia-clade-astringens", "Clade 12", "Art der Astringens-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("pisiformis", "eugenia-clade-astringens", "Clade 12", "Art der Astringens-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("nutans", "eugenia-clade-astringens", "Clade 12", "Art der Astringens-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("verticillata", "eugenia-clade-astringens", "Clade 12", "Art der Astringens-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  {
    id: "eugenia-clade-umbrosa",
    name: "E. umbrosa-Gruppe",
    rank: "clade",
    parentId: "eugenia-sect-umbellatae",
    cladeLabel: "Clade 13",
    commonNames: { de: "Umbrosa-Gruppe" },
    mya: 6,
    summary: "Klade 13 um Eugenia umbrosa.",
  },
  eugeniaSpecies("umbrosa", "eugenia-clade-umbrosa", "Clade 13", "Namengebende Art der Klade 13."),
  eugeniaSpecies("neoverrucosa", "eugenia-clade-umbrosa", "Clade 13", "Art der Umbrosa-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("fissurata", "eugenia-clade-umbrosa", "Clade 13", "Art der Umbrosa-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("latifolia", "eugenia-clade-umbrosa", "Clade 13", "Art der Umbrosa-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("percincta", "eugenia-clade-umbrosa", "Clade 13", "Art der Umbrosa-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("sonderiana", "eugenia-clade-umbrosa", "Clade 13", "Art der Umbrosa-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  eugeniaSpecies("goiapabana", "eugenia-clade-umbrosa", "Clade 13", "Art der Umbrosa-Gruppe. Im Ausschnitt ohne weitere Kulturangaben."),
  {
    id: "asteridae",
    name: "Asteridae",
    rank: "clade",
    parentId: "eudicotyledoneae",
    commonNames: { de: "Asteriden", en: "asterids" },
    mya: 110,
    summary: "Eine zweite große Linie der Eudikotylen, vom Hartriegelartigen bis zu den Korbblütlern.",
  },
  {
    id: "lamiaceae",
    name: "Lamiaceae",
    rank: "family",
    parentId: "asteridae",
    commonNames: { de: "Lippenblütler", en: "mint family" },
    mya: 48,
    summary: "Familie mit oft zweilippigen Blüten, darunter Minze und Salbei.",
  },
  {
    id: "mentha",
    name: "Mentha",
    rank: "genus",
    parentId: "lamiaceae",
    commonNames: { de: "Minzen", en: "mints", pt: "hortelã" },
    mya: 0,
    summary: "Aromatische Kräuter, häufig an feuchten Standorten.",
  },
  {
    id: "salvia",
    name: "Salvia",
    rank: "genus",
    parentId: "lamiaceae",
    commonNames: { de: "Salbei", en: "sage", pt: "sálvia" },
    mya: 0,
    summary: "Große Gattung der Lippenblütler mit Gewürz- und Zierpflanzen.",
  },
];

for (const [id, parentId] of Object.entries(FAMILY_REPARENT)) {
  const taxon = TAXA.find((item) => item.id === id);
  if (taxon) taxon.parentId = parentId;
}

const seenTaxonIds = new Set(TAXA.map((taxon) => taxon.id));
for (const extra of EXTRA_NODES) {
  if (seenTaxonIds.has(extra.id)) continue;
  seenTaxonIds.add(extra.id);
  TAXA.push(extra);
}

attachFamilyFans(TAXA);

function addTaxon(taxon: TaxonRecord) {
  if (TAXA.some((item) => item.id === taxon.id)) return;
  if (taxon.parentId && !TAXA.some((item) => item.id === taxon.parentId)) return;
  seenTaxonIds.add(taxon.id);
  TAXA.push(taxon);
}

addTaxon({
  id: "malus-domestica",
  name: "Malus domestica",
  rank: "species",
  parentId: "malus",
  mya: 0,
  summary: "Kulturapfel. Die verbreitete Obstform der Gattung Malus.",
  commonNames: { de: "Apfel", en: "apple", es: "manzana", fr: "pomme", it: "mela", pt: "maçã" },
});
addTaxon({
  id: "fragaria",
  name: "Fragaria",
  rank: "genus",
  parentId: "rosaceae",
  mya: 0,
  summary: "Erdbeeren. Kriechende Rosengewächse mit fleischigen Sammelfrüchten.",
  commonNames: { de: "Erdbeeren", en: "strawberries", es: "fresas", fr: "fraisiers", it: "fragole", pt: "morangos" },
});
addTaxon({
  id: "fragaria-ananassa",
  name: "Fragaria ananassa",
  rank: "species",
  parentId: "fragaria",
  mya: 0,
  summary: "Gartenerdbeere. Die übliche Kulturerdbeere in der Gattung Fragaria.",
  commonNames: { de: "Erdbeere", en: "strawberry", es: "fresa", fr: "fraise", it: "fragola", pt: "morango" },
});
addTaxon({
  id: "prunus",
  name: "Prunus",
  rank: "genus",
  parentId: "rosaceae",
  mya: 0,
  summary: "Steinobst der Rosengewächse, darunter Pflaume, Kirsche, Aprikose und Mandel.",
  commonNames: { de: "Steinobst", en: "prunus", es: "prunus", fr: "prunus", it: "prunus", pt: "prunus" },
});
addTaxon({
  id: "prunus-domestica",
  name: "Prunus domestica",
  rank: "species",
  parentId: "prunus",
  mya: 0,
  summary: "Pflaume. Steinobst der Gattung Prunus.",
  commonNames: { de: "Pflaume", en: "plum", es: "ciruela", fr: "prune", it: "prugna", pt: "ameixa" },
});
addTaxon({
  id: "prunus-avium",
  name: "Prunus avium",
  rank: "species",
  parentId: "prunus",
  mya: 0,
  summary: "Süßkirsche. Steinobst der Gattung Prunus.",
  commonNames: { de: "Kirsche", en: "cherry", es: "cereza", fr: "cerise", it: "ciliegia", pt: "cereja" },
});
addTaxon({
  id: "moraceae--artocarpus-heterophyllus",
  name: "Artocarpus heterophyllus",
  rank: "species",
  parentId: "moraceae--artocarpus",
  mya: 0,
  summary: "Jackfrucht. Große Sammelfrucht an einem tropischen Baum der Moraceae.",
  commonNames: { de: "Jackfrucht", en: "jackfruit", es: "jaca", fr: "jacquier", it: "giaca", pt: "jaca" },
});
addTaxon({
  id: "annonaceae--annona-cherimola",
  name: "Annona cherimola",
  rank: "species",
  parentId: "annonaceae--annona",
  mya: 0,
  summary: "Cherimoya. Essbare Sammelfrucht der Gattung Annona.",
  commonNames: { de: "Cherimoya", en: "cherimoya", es: "chirimoya", fr: "chérimole", it: "cerimolia", pt: "cherimólia" },
});
addTaxon({
  id: "annonaceae--annona-squamosa",
  name: "Annona squamosa",
  rank: "species",
  parentId: "annonaceae--annona",
  mya: 0,
  summary: "Zimtapfel. Essbare Sammelfrucht der Gattung Annona, im Englischen Sugar Apple.",
  commonNames: { de: "Zimtapfel", en: "sugar apple", es: "anón", fr: "pomme cannelle", it: "mela canella", pt: "fruta-do-conde" },
});
addTaxon({
  id: "sapotaceae--chrysophyllum-cainito",
  name: "Chrysophyllum cainito",
  rank: "species",
  parentId: "sapotaceae--chrysophyllum",
  mya: 0,
  summary: "Sternapfel. Tropischer Baum der Sapotaceae mit essbarer Frucht.",
  commonNames: { de: "Sternapfel", en: "star apple", es: "caimito", fr: "caïmite", it: "cainito", pt: "caimito" },
});

// Extra exotic fruit species for Fruit Memory (parents from family fans / existing nodes).
addTaxon({
  id: "annonaceae--annona-reticulata",
  name: "Annona reticulata",
  rank: "species",
  parentId: "annonaceae--annona",
  mya: 0,
  fruitNotes: "Netzannone mit cremigem Fruchtfleisch und vielen Samen.",
  summary: "Netzannone. Essbare Sammelfrucht der Gattung Annona.",
  commonNames: { de: "Netzannone", en: "custard apple", es: "anona", fr: "cachiman", it: "anona reticolata", pt: "fruta-da-condessa" },
});
addTaxon({
  id: "passifloraceae--passiflora-edulis",
  name: "Passiflora edulis",
  rank: "species",
  parentId: "passifloraceae--passiflora",
  mya: 0,
  fruitNotes: "Passionsfrucht mit aromatischem, saurem Fruchtfleisch und vielen Samen.",
  summary: "Maracuja / Passionsfrucht. Kletterpflanze der Passifloraceae mit essbarer Beere.",
  commonNames: { de: "Passionsfrucht", en: "passion fruit", es: "maracuyá", fr: "fruit de la passion", it: "frutto della passione", pt: "maracujá" },
});
addTaxon({
  id: "clusiaceae--garcinia-mangostana",
  name: "Garcinia mangostana",
  rank: "species",
  parentId: "clusiaceae--garcinia",
  mya: 0,
  fruitNotes: "Mangostane mit weißem, süß-säuerlichem Segmentfleisch unter dicker Schale.",
  summary: "Mangostane. Tropische Frucht der Clusiaceae.",
  commonNames: { de: "Mangostane", en: "mangosteen", es: "mangostán", fr: "mangoustan", it: "mangostano", pt: "mangostão" },
});
addTaxon({
  id: "sapotaceae--pouteria-sapota",
  name: "Pouteria sapota",
  rank: "species",
  parentId: "sapotaceae--pouteria",
  mya: 0,
  fruitNotes: "Mamey-Sapote mit lachsfarbenem, süßem Fruchtfleisch.",
  summary: "Mamey. Tropische Frucht der Sapotaceae.",
  commonNames: { de: "Mamey", en: "mamey sapote", es: "mamey", fr: "sapote mamey", it: "mamey", pt: "mamey" },
});
addTaxon({
  id: "sapotaceae--pouteria-caimito",
  name: "Pouteria caimito",
  rank: "species",
  parentId: "sapotaceae--pouteria",
  mya: 0,
  fruitNotes: "Abiu mit durchscheinendem, süßem Fruchtfleisch.",
  summary: "Abiu. Tropische Frucht der Sapotaceae.",
  commonNames: { de: "Abiu", en: "abiu", es: "caimito", fr: "abiu", it: "abiu", pt: "abiu" },
});
addTaxon({
  id: "sapindaceae--dimocarpus",
  name: "Dimocarpus",
  rank: "genus",
  parentId: "sapindaceae",
  mya: 0,
  summary: "Gattung der Sapindaceae, darunter Longan.",
  commonNames: { de: "Longan-Gattung", en: "dimocarpus", es: "dimocarpus", fr: "dimocarpus", it: "dimocarpus", pt: "dimocarpus" },
});
addTaxon({
  id: "sapindaceae--dimocarpus-longan",
  name: "Dimocarpus longan",
  rank: "species",
  parentId: "sapindaceae--dimocarpus",
  mya: 0,
  fruitNotes: "Longan mit glasigem, süßem Arillus um einen dunklen Samen.",
  summary: "Longan. Verwandter der Litschi in den Sapindaceae.",
  commonNames: { de: "Longan", en: "longan", es: "longán", fr: "longane", it: "longan", pt: "longan" },
});
addTaxon({
  id: "sapindaceae--nephelium",
  name: "Nephelium",
  rank: "genus",
  parentId: "sapindaceae",
  mya: 0,
  summary: "Gattung der Sapindaceae, darunter Rambutan.",
  commonNames: { de: "Rambutan-Gattung", en: "nephelium", es: "nephelium", fr: "nephelium", it: "nephelium", pt: "nephelium" },
});
addTaxon({
  id: "sapindaceae--nephelium-lappaceum",
  name: "Nephelium lappaceum",
  rank: "species",
  parentId: "sapindaceae--nephelium",
  mya: 0,
  fruitNotes: "Rambutan mit haariger Schale und süßem Arillus.",
  summary: "Rambutan. Tropische Frucht der Sapindaceae.",
  commonNames: { de: "Rambutan", en: "rambutan", es: "rambután", fr: "ramboutan", it: "rambutan", pt: "rambutan" },
});

/** Fan-Knoten (z. B. Litchi) nachträglich mit echten Kurztexten und Trivialnamen füllen. */
function patchFanTaxon(name: string, patch: Partial<TaxonRecord>) {
  const taxon = TAXA.find((item) => item.name === name);
  if (!taxon) return;
  Object.assign(taxon, patch);
}

patchFanTaxon("Litchi", {
  summary: "Gattung der Sapindaceae; bekannt vor allem durch die Kultur-Litschi.",
  commonNames: {
    de: "Litschi-Gattung",
    en: "lychee",
    es: "lichi",
    fr: "litchi",
    it: "lichi",
    pt: "lichia",
  },
});

patchFanTaxon("Litchi chinensis", {
  summary:
    "Litschi. Immergrüner Obstbaum der Sapindaceae mit warziger, rötlicher Schale und glasig-süßem Arillus um einen großen Samen.",
  fruitNotes:
    "Steinfruchtähnliche Sammelfrucht: dünne, warzige bis leicht stachelige Schale, darunter ein weißlicher, aromatisch-süßer Arillus um einen glänzend braunen Samen.",
  growthHabit: "Immergrüner Kleinbaum oder großer Strauch; in Kultur oft als Hochstamm oder Kübelgehölz.",
  origin: "Südchina und angrenzendes Südostasien; weltweit in den Tropen und Subtropen kultiviert.",
  minTempC: "Etwa 0 bis −2 °C kurzzeitig; junge Pflanzen frostempfindlich.",
  commonNames: {
    de: "Litschi",
    en: "lychee",
    es: "lichi",
    fr: "litchi",
    it: "lichi",
    pt: "lichia",
  },
});
addTaxon({
  id: "oxalidaceae--averrhoa-bilimbi",
  name: "Averrhoa bilimbi",
  rank: "species",
  parentId: "oxalidaceae--averrhoa",
  mya: 0,
  fruitNotes: "Gurkenförmige, sehr saure Früchte der Averrhoa.",
  summary: "Bilimbi. Saure Frucht der Oxalidaceae.",
  commonNames: { de: "Bilimbi", en: "bilimbi", es: "bilimbi", fr: "bilimbi", it: "bilimbi", pt: "biribiri" },
});
addTaxon({
  id: "anacardiaceae--spondias",
  name: "Spondias",
  rank: "genus",
  parentId: "anacardiaceae",
  mya: 0,
  summary: "Gattung tropischer Steinobstgewächse der Anacardiaceae.",
  commonNames: { de: "Mombin-Gattung", en: "spondias", es: "spondias", fr: "spondias", it: "spondias", pt: "cajá" },
});
addTaxon({
  id: "anacardiaceae--spondias-purpurea",
  name: "Spondias purpurea",
  rank: "species",
  parentId: "anacardiaceae--spondias",
  mya: 0,
  fruitNotes: "Rote Mombin-Früchte, säuerlich-aromatisch.",
  summary: "Rote Mombin. Tropische Frucht der Anacardiaceae.",
  commonNames: { de: "Rote Mombin", en: "red mombin", es: "jocote", fr: "mombin rouge", it: "mombin rosso", pt: "ciriguela" },
});
addTaxon({
  id: "anacardiaceae--spondias-mombin",
  name: "Spondias mombin",
  rank: "species",
  parentId: "anacardiaceae--spondias",
  mya: 0,
  fruitNotes: "Gelbe Mombin-Früchte mit aromatischem Fruchtfleisch.",
  summary: "Gelbe Mombin / Jobo. Tropische Frucht der Anacardiaceae.",
  commonNames: { de: "Gelbe Mombin", en: "yellow mombin", es: "jobo", fr: "mombin jaune", it: "mombin giallo", pt: "cajá" },
});
addTaxon({
  id: "anacardiaceae--spondias-dulcis",
  name: "Spondias dulcis",
  rank: "species",
  parentId: "anacardiaceae--spondias",
  mya: 0,
  fruitNotes: "Goldpflaume mit knackigem, säuerlich-süßem Fruchtfleisch.",
  summary: "Goldpflaume (Ambarella). Tropische Frucht der Anacardiaceae.",
  commonNames: { de: "Goldpflaume", en: "ambarella", es: "jobo de la India", fr: "pomme cythère", it: "ambarella", pt: "cajarana" },
});
addTaxon({
  id: "malvaceae--theobroma",
  name: "Theobroma",
  rank: "genus",
  parentId: "malvaceae",
  mya: 0,
  summary: "Gattung der Malvaceae, darunter Kakaobaum.",
  commonNames: { de: "Kakaogattung", en: "theobroma", es: "theobroma", fr: "théobroma", it: "theobroma", pt: "theobroma" },
});
addTaxon({
  id: "malvaceae--theobroma-cacao",
  name: "Theobroma cacao",
  rank: "species",
  parentId: "malvaceae--theobroma",
  mya: 0,
  fruitNotes: "Kakaofrüchte (Beeren/Schoten) mit Samen für Kakao und Schokolade.",
  summary: "Kakaobaum. Tropische Frucht der Malvaceae.",
  commonNames: { de: "Kakao", en: "cacao", es: "cacao", fr: "cacaoyer", it: "cacao", pt: "cacau" },
});
addTaxon({
  id: "cactaceae--hylocereus",
  name: "Hylocereus",
  rank: "genus",
  parentId: "cactaceae",
  mya: 0,
  summary: "Gattung kletternder Kakteen, darunter Pitaya.",
  commonNames: { de: "Pitaya-Gattung", en: "hylocereus", es: "hylocereus", fr: "hylocereus", it: "hylocereus", pt: "hylocereus" },
});
addTaxon({
  id: "cactaceae--hylocereus-undatus",
  name: "Hylocereus undatus",
  rank: "species",
  parentId: "cactaceae--hylocereus",
  mya: 0,
  fruitNotes: "Pitaya / Drachenfrucht mit weißem Fruchtfleisch und knackiger Schale.",
  summary: "Pitaya. Essbare Frucht eines kletternden Kaktus.",
  commonNames: { de: "Pitaya", en: "dragon fruit", es: "pitahaya", fr: "pitaya", it: "pitaya", pt: "pitaia" },
});
addTaxon({
  id: "annonaceae--rollinia",
  name: "Rollinia",
  rank: "genus",
  parentId: "annonaceae--annonoideae",
  mya: 0,
  summary: "Gattung nahe Annona mit essbaren Sammelfrüchten.",
  commonNames: { de: "Rollinia", en: "rollinia", es: "rollinia", fr: "rollinia", it: "rollinia", pt: "biribá" },
});
addTaxon({
  id: "annonaceae--rollinia-deliciosa",
  name: "Rollinia deliciosa",
  rank: "species",
  parentId: "annonaceae--rollinia",
  mya: 0,
  fruitNotes: "Biribá mit weichem, süßem Fruchtfleisch.",
  summary: "Biribá. Essbare Sammelfrucht nahe Annona.",
  commonNames: { de: "Biribá", en: "biriba", es: "anón", fr: "rollinia", it: "biriba", pt: "biribá" },
});

/** Gerichtete Beispielbeziehungen. Edelreis → Unterlage. */
export const GRAFTING: GraftingRelation[] = [
  {
    scionId: "eugenia-uniflora",
    rootstockId: "eugenia-brasiliensis",
    status: "proven",
    vigorEffect: "neutral",
    method: "Kopulation im Frühjahr",
    notes: "Dieselbe Sektion. Im Beispiel verwachsen; der Fruchtansatz folgt der Edelreis-Art.",
  },
  {
    scionId: "eugenia-pitanga",
    rootstockId: "eugenia-uniflora",
    status: "proven",
    vigorEffect: "neutral",
    method: "Okulation",
    notes: "Beide stehen in Sect. Eugenia. Der Wuchs bleibt im Beispiel ausgeglichen.",
  },
  {
    scionId: "eugenia-dysenterica",
    rootstockId: "eugenia-pyriformis",
    status: "proven",
    vigorEffect: "neutral",
    method: "Kopulation",
    notes: "Cagaita auf Uvaia, beide in Subg. Pseudeugenia.",
  },
  {
    scionId: "eugenia-involucrata",
    rootstockId: "eugenia-itacarensis",
    status: "experimental",
    vigorEffect: "neutral",
    method: "Kopulation",
    notes: "Dieselbe Sektion Jossinia. Eine mehrjährige Verwachsung ist noch nicht belegt.",
  },
  {
    scionId: "eugenia-stipitata",
    rootstockId: "eugenia-brasiliensis",
    status: "experimental",
    vigorEffect: "vigorous",
    method: "Seitliches Einspitzen",
    notes: "Araçá-boi auf Grumichama treibt im Beispiel kräftig, die Verbindung gilt als Versuch.",
  },
  {
    scionId: "eugenia-pyriformis",
    rootstockId: "eugenia-uniflora",
    status: "experimental",
    vigorEffect: "vigorous",
    method: "Geißfuß",
    notes: "Untergattungsgrenze. Der Austrieb ist stark, die Haltbarkeit offen.",
  },
  {
    scionId: "eugenia-uniflora",
    rootstockId: "acca-sellowiana",
    status: "experimental",
    vigorEffect: "dwarfing",
    method: "Kopulation",
    notes: "Gattungsgrenze innerhalb der Myrteae. Im Beispiel schwächerer Wuchs, ohne lange Beobachtung.",
  },
  {
    scionId: "myrcianthes-pungens",
    rootstockId: "eugenia-uniflora",
    status: "incompatible",
    vigorEffect: "neutral",
    method: "Okulation",
    notes: "Guabiju auf Surinamkirsche bildet Kallus, aber kein dauerhaftes Leitgewebe.",
  },
  {
    scionId: "plinia-trunciflora",
    rootstockId: "plinia-cauliflora",
    status: "proven",
    vigorEffect: "neutral",
    method: "Kopulation",
    notes: "Beide Jaboticabas derselben Gattung. Im Beispiel verwachsen die Stämme, der Fruchtansatz folgt dem Edelreis.",
  },
  {
    scionId: "plinia-coronata",
    rootstockId: "plinia-cauliflora",
    status: "experimental",
    vigorEffect: "neutral",
    method: "Okulation",
    notes: "Dieselbe Gattung. Die Verbindung wird im Beispiel beobachtet, ohne lange Kulturgeschichte.",
  },
  {
    scionId: "myrciaria-floribunda",
    rootstockId: "myrciaria-dubia",
    status: "proven",
    vigorEffect: "neutral",
    method: "Kopulation",
    notes: "Rumbeere auf Camu-Camu, beide Myrciaria. Der Wuchs bleibt im Beispiel ausgeglichen.",
  },
  {
    scionId: "psidium-cattleyanum",
    rootstockId: "psidium-guajava",
    status: "proven",
    vigorEffect: "neutral",
    method: "Kopulation",
    notes: "Erdbeerguave auf echter Guave. Im Beispiel eine gängige gattungsinterne Kombination.",
  },
  {
    scionId: "campomanesia-xanthocarpa",
    rootstockId: "psidium-guajava",
    status: "experimental",
    vigorEffect: "vigorous",
    method: "Geißfuß",
    notes: "Gattungsgrenze innerhalb der Pimentinae. Gabiroba treibt im Beispiel kräftig, die Haltbarkeit ist offen.",
  },
  {
    scionId: "syzygium-samarangense",
    rootstockId: "syzygium-aqueum",
    status: "proven",
    vigorEffect: "neutral",
    method: "Okulation",
    notes: "Javaapfel auf Wasserapfel, beide Syzygium. Die Fruchtform folgt dem Edelreis.",
  },
];

export const TAXON_INDEX = new Map(TAXA.map((taxon) => [taxon.id, taxon]));

/** Arten, die eine Suche nachlädt. Sie hängen am bestehenden Baum und bleiben für diese Sitzung. */
const DYNAMIC = new Map<string, TaxonRecord>();

export function dynamicTaxa() {
  return [...DYNAMIC.values()];
}

export function taxaCatalog(): TaxonRecord[] {
  return DYNAMIC.size ? [...TAXA, ...DYNAMIC.values()] : TAXA;
}

export function taxonById(id: string) {
  return DYNAMIC.get(id) ?? TAXON_INDEX.get(id);
}

export type ResolvedSpecies = {
  name: string;
  authorship?: string;
  family: string;
  genus: string;
  usageKey: number;
  parents?: { name: string; rank: string }[];
  vernaculars?: { lang: string; name: string }[];
};

const VERNACULAR_LANG: Record<string, UiLang> = {
  de: "de",
  deu: "de",
  ger: "de",
  german: "de",
  en: "en",
  eng: "en",
  english: "en",
  pt: "pt",
  por: "pt",
  portuguese: "pt",
  es: "es",
  spa: "es",
  spanish: "es",
  fr: "fr",
  fra: "fr",
  fre: "fr",
  french: "fr",
  it: "it",
  ita: "it",
  italian: "it",
};

function slug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uniqueId(base: string) {
  const stem = base || "taxon";
  if (!taxonById(stem)) return stem;
  let index = 2;
  while (taxonById(`${stem}-${index}`)) index += 1;
  return `${stem}-${index}`;
}

function familyOf(id: string) {
  let current = taxonById(id);
  const seen = new Set<string>();
  while (current && !seen.has(current.id)) {
    if (current.rank === "family") return current.id;
    seen.add(current.id);
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  return undefined;
}

function nameLabels(raw: string, genus: string) {
  const lower = raw.trim().toLowerCase();
  const withoutGenus = lower.replace(new RegExp(`^${genus.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+`), "");
  const bare = withoutGenus.replace(/^(subgenus|subg\.?|section|sect\.?|subsection|subsect\.?|clade|group|gruppe)\s+/g, "").trim();
  return new Set([lower, withoutGenus.trim(), bare].filter(Boolean));
}

function matchesTaxon(taxon: TaxonRecord, labels: Set<string>) {
  const name = taxon.name.toLowerCase();
  const bare = name.replace(/^(subg\.?|sect\.?)\s+/, "").trim();
  return labels.has(name) || labels.has(bare);
}

function descendantsOf(id: string) {
  const found: TaxonRecord[] = [];
  const stack = taxaCatalog().filter((taxon) => taxon.parentId === id);
  const seen = new Set<string>();
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node || seen.has(node.id)) continue;
    seen.add(node.id);
    found.push(node);
    for (const child of taxaCatalog().filter((taxon) => taxon.parentId === node.id)) stack.push(child);
  }
  return found;
}

function matchingDescendant(rootId: string, genus: string, parents: { name: string }[]) {
  const kids = descendantsOf(rootId);
  for (let index = parents.length - 1; index >= 0; index -= 1) {
    const labels = nameLabels(parents[index]?.name ?? "", genus);
    if (labels.has(genus.toLowerCase())) continue;
    const hit = kids.find((node) => matchesTaxon(node, labels));
    if (hit) return hit.id;
  }
  return undefined;
}

function childMya(parentId: string) {
  const parent = taxonById(parentId);
  if (!parent) return 0;
  return Math.min(0, parent.mya);
}

function vernacularNames(rows: ResolvedSpecies["vernaculars"]) {
  const names: LangText = {};
  for (const row of rows ?? []) {
    const lang = VERNACULAR_LANG[row.lang.trim().toLowerCase()];
    const value = row.name.trim();
    if (!lang || !value || names[lang]) continue;
    names[lang] = value;
  }
  return Object.keys(names).length ? names : undefined;
}

/** Hängt eine belegte Art an Familie, Gattung oder die feinste vorhandene Gruppe. */
export function attachResolvedSpecies(hit: ResolvedSpecies): { id: string } | { missingFamily: string } {
  const known = taxaCatalog().find((taxon) => taxon.name.toLowerCase() === hit.name.toLowerCase());
  if (known) return { id: known.id };
  const family = taxaCatalog().find((taxon) => taxon.rank === "family" && taxon.name.toLowerCase() === hit.family.toLowerCase());
  if (!family) return { missingFamily: hit.family };
  const genusName = hit.genus.trim();
  const existingGenus = taxaCatalog().find(
    (taxon) => taxon.rank === "genus" && taxon.name.toLowerCase() === genusName.toLowerCase() && familyOf(taxon.id) === family.id,
  );
  let genusId = existingGenus?.id;
  if (!genusId) {
    const parents = hit.parents ?? [];
    const anchor = matchingDescendant(family.id, genusName, parents) ?? family.id;
    genusId = uniqueId(slug(genusName));
    DYNAMIC.set(genusId, {
      id: genusId,
      name: genusName,
      rank: "genus",
      parentId: anchor,
      mya: childMya(anchor),
      summary: "",
      dwc: {
        scientificName: genusName,
        taxonomicStatus: "accepted",
        nomenclaturalCode: "ICN",
      },
    });
  }
  const parentId = matchingDescendant(genusId, genusName, hit.parents ?? []) ?? genusId;
  const id = uniqueId(slug(hit.name));
  DYNAMIC.set(id, {
    id,
    name: hit.name,
    rank: "species",
    parentId,
    mya: childMya(parentId),
    summary: "",
    commonNames: vernacularNames(hit.vernaculars),
    dwc: {
      scientificName: hit.authorship ? `${hit.name} ${hit.authorship}` : hit.name,
      scientificNameAuthorship: hit.authorship,
      taxonomicStatus: "accepted",
      nomenclaturalCode: "ICN",
      taxonID: `GBIF:${hit.usageKey}`,
    },
  });
  return { id };
}

export type CrownNode = {
  name: string;
  rank: "subfamily" | "clade" | "genus" | "species";
  parent: string;
  usageKey?: number;
};

function descendantsUnder(rootId: string, includeShelf = false) {
  const found: TaxonRecord[] = [];
  const seen = new Set<string>();
  const stack = taxaCatalog().filter((taxon) => taxon.parentId === rootId && (includeShelf || !taxon.shelf));
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node || seen.has(node.id) || (!includeShelf && node.shelf)) continue;
    seen.add(node.id);
    found.push(node);
    for (const child of taxaCatalog().filter((taxon) => taxon.parentId === node.id && (includeShelf || !taxon.shelf))) stack.push(child);
  }
  return found;
}

export function familySpeciesCount(familyId: string) {
  return descendantsUnder(familyId).filter((taxon) => taxon.rank === "species").length;
}

export function genusNamesUnder(familyId: string) {
  return descendantsUnder(familyId).filter((taxon) => taxon.rank === "genus").map((taxon) => taxon.name);
}

/** Dichte Familien wie Myrtaceae bleiben beim kuratierten Aufbau. */
export const DENSE_FAMILY_SPECIES = 48;

/** Hängt belegte Gruppen, Gattungen und Arten unter eine vorhandene Familie. */
export function attachFamilyCrown(familyId: string, nodes: CrownNode[]) {
  const family = taxonById(familyId);
  if (!family || family.rank !== "family") return 0;
  const byName = new Map<string, string>([[family.name.toLowerCase(), family.id]]);
  for (const node of descendantsUnder(familyId)) byName.set(node.name.toLowerCase(), node.id);
  let added = 0;
  for (const node of nodes) {
    const name = node.name.trim();
    const key = name.toLowerCase();
    if (!key || byName.has(key)) continue;
    const parentId = byName.get(node.parent.trim().toLowerCase()) ?? family.id;
    const id = uniqueId(`${familyId}--${slug(name)}`);
    DYNAMIC.set(id, {
      id,
      name,
      rank: node.rank,
      parentId,
      mya: childMya(parentId),
      summary: "",
      dwc: node.usageKey
        ? {
            scientificName: name,
            taxonomicStatus: "accepted",
            nomenclaturalCode: "ICN",
            taxonID: `GBIF:${node.usageKey}`,
          }
        : undefined,
    });
    byName.set(key, id);
    if (node.rank === "species") added += 1;
  }
  return added;
}

export type GenusProgress = {
  total: number;
  scanned: number;
  done: boolean;
  pending?: { name: string; usageKey?: number }[];
};

const GENUS_PROGRESS = new Map<string, GenusProgress>();

export function genusProgress(genusId: string) {
  return GENUS_PROGRESS.get(genusId);
}

export function rememberGenus(genusId: string, progress: GenusProgress) {
  GENUS_PROGRESS.set(genusId, progress);
}

export function generaUnder(familyId: string) {
  return descendantsUnder(familyId)
    .filter((taxon) => taxon.rank === "genus")
    .map((taxon) => ({ id: taxon.id, name: taxon.name }));
}

export function speciesUnder(genusId: string) {
  return descendantsUnder(genusId, true).filter((taxon) => taxon.rank === "species");
}

export function remainderId(genusId: string) {
  return `more:${genusId}`;
}

export function setGenusRemainder(genusId: string, remaining: number) {
  const id = remainderId(genusId);
  if (remaining <= 0) {
    DYNAMIC.delete(id);
    return;
  }
  const genus = taxonById(genusId);
  if (!genus) return;
  DYNAMIC.set(id, {
    id,
    name: String(remaining),
    rank: "clade",
    parentId: genusId,
    mya: childMya(genusId),
    summary: "",
    remainder: remaining,
  });
}

export function attachGenusSpecies(
  genusId: string,
  rows: { name: string; usageKey?: number }[],
  limit = Number.POSITIVE_INFINITY,
  shelf = false,
) {
  const genus = taxonById(genusId);
  if (!genus) return [];
  const known = new Set(speciesUnder(genusId).map((taxon) => taxon.name.toLowerCase()));
  const ids: string[] = [];
  for (const row of rows) {
    const name = row.name.trim();
    if (!name || known.has(name.toLowerCase())) continue;
    const id = uniqueId(`${genusId}-${slug(name)}`);
    DYNAMIC.set(id, {
      id,
      name,
      rank: "species",
      parentId: genusId,
      mya: childMya(genusId),
      summary: "",
      shelf: shelf || undefined,
      dwc: row.usageKey
        ? {
            scientificName: name,
            taxonomicStatus: "accepted",
            nomenclaturalCode: "ICN",
            taxonID: `GBIF:${row.usageKey}`,
          }
        : undefined,
    });
    known.add(name.toLowerCase());
    ids.push(id);
    if (ids.length >= limit) break;
  }
  return ids;
}

function editDistance(left: string, right: string) {
  const rows = left.length + 1;
  const cols = right.length + 1;
  const grid = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let row = 0; row < rows; row += 1) grid[row][0] = row;
  for (let col = 0; col < cols; col += 1) grid[0][col] = col;
  for (let row = 1; row < rows; row += 1) {
    for (let col = 1; col < cols; col += 1) {
      const cost = left[row - 1] === right[col - 1] ? 0 : 1;
      grid[row][col] = Math.min(grid[row - 1][col] + 1, grid[row][col - 1] + 1, grid[row - 1][col - 1] + cost);
    }
  }
  return grid[left.length][right.length];
}

function taxonByFoldedName(name: string) {
  const needle = foldTaxonName(name);
  if (!needle) return null;
  return taxaCatalog().find((taxon) => !taxon.remainder && !taxon.shelf && foldTaxonName(taxon.name) === needle) ?? null;
}

export function resolveTaxonQuery(query: string): { taxon: TaxonRecord | null; exact: boolean } {
  const alias = exactSynonym(query);
  if (alias) {
    const accepted = taxonByFoldedName(alias.accepted);
    if (accepted) return { taxon: accepted, exact: true };
  }
  const spoken = exactVernacular(query);
  if (spoken) {
    const taxon = taxonByFoldedName(spoken.taxon);
    if (taxon) return { taxon, exact: true };
  }
  const needle = query.trim().toLowerCase();
  if (!needle) return { taxon: null, exact: false };
  const hits = searchTaxa(query, 12);
  if (hits.length > 0) {
    const folded = foldTaxonName(query);
    const exact = hits.find((taxon) => {
      const labels = [taxon.name, taxon.dwc?.scientificName, ...Object.values(taxon.commonNames ?? {})];
      return labels.some((label) => foldTaxonName(label ?? "") === folded);
    });
    return { taxon: exact ?? hits[0], exact: Boolean(exact) };
  }
  let best: { taxon: TaxonRecord; dist: number } | null = null;
  const limit = needle.length <= 4 ? 1 : 2;
  for (const taxon of taxaCatalog()) {
    if (taxon.remainder || taxon.shelf) continue;
    const labels = [taxon.name, ...Object.values(taxon.commonNames ?? {})];
    for (const label of labels) {
      const value = label.toLowerCase();
      if (Math.abs(value.length - needle.length) > 3) continue;
      const dist = editDistance(needle, value);
      if (dist <= limit && (!best || dist < best.dist)) best = { taxon, dist };
    }
  }
  return { taxon: best?.taxon ?? null, exact: false };
}

export function searchTaxa(query: string, limit = 12) {
  return searchCladogram(query).slice(0, limit).map((hit) => hit.taxon);
}

export function rootstocksFor(scionId: string) {
  return GRAFTING.filter((relation) => relation.scionId === scionId);
}

export function scionsFor(rootstockId: string) {
  return GRAFTING.filter((relation) => relation.rootstockId === rootstockId);
}

function ancestorRank(id: string, rank: TaxonRank) {
  let current = taxonById(id);
  while (current) {
    if (current.rank === rank) return current.id;
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  return null;
}

function withinClade(id: string, ancestorId: string) {
  let current = taxonById(id);
  while (current) {
    if (current.id === ancestorId) return true;
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  return false;
}

/**
 * Belegte Veredlungspartner eines Suchtreffers.
 * Nur Einträge aus `GRAFTING` mit Status „proven“, und nur wenn beide Partner dieselbe Gattung haben.
 * Ein Gattungs-, Untergattungs- oder Sektionsknoten liefert die erprobten Paare innerhalb dieser Klade.
 * Versuch, ungeeignete Paare und bloße Nachbarn bleiben draußen.
 */
export function graftCandidates(focusId: string) {
  const focus = taxonById(focusId);
  if (!focus || focus.remainder || focus.shelf) return [];
  const close = focus.rank === "genus" || focus.rank === "subgenus" || focus.rank === "section";
  const hits = new Set<string>();
  for (const relation of GRAFTING) {
    if (relation.status !== "proven") continue;
    const scionGenus = ancestorRank(relation.scionId, "genus");
    const stockGenus = ancestorRank(relation.rootstockId, "genus");
    if (!scionGenus || scionGenus !== stockGenus) continue;
    if (relation.scionId === focusId) hits.add(relation.rootstockId);
    else if (relation.rootstockId === focusId) hits.add(relation.scionId);
    else if (close && withinClade(relation.scionId, focusId) && withinClade(relation.rootstockId, focusId)) {
      hits.add(relation.scionId);
      hits.add(relation.rootstockId);
    }
  }
  hits.delete(focusId);
  return [...hits];
}

export function siblingCandidates(id: string) {
  const taxon = TAXON_INDEX.get(id);
  if (!taxon?.parentId) return [];
  const linked = new Set(
    GRAFTING.filter((relation) => relation.scionId === id || relation.rootstockId === id).flatMap(
      (relation) => [relation.scionId, relation.rootstockId],
    ),
  );
  return TAXA.filter((other) => other.parentId === taxon.parentId && other.id !== id && !linked.has(other.id));
}

export function italicName(rank: TaxonRank) {
  return rank === "genus" || rank === "subgenus" || rank === "section" || rank === "species";
}
