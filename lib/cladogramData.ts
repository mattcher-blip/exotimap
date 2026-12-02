/**
 * Flaches, erweiterbares Datenmodell für das Beispielkladogramm.
 * Zeiten (`mya`) und Kurztexte dienen nur der Darstellung und sind gerundet.
 */

export type TaxonRank =
  | "clade"
  | "family"
  | "subfamily"
  | "genus"
  | "subgenus"
  | "section"
  | "species";

export type TaxonNode = {
  id: string;
  name: string;
  rank: TaxonRank;
  parentId: string | null;
  cladeLabel?: string;
  synonyms?: string[];
  commonNames?: { de?: string; en?: string; pt?: string };
  origin?: string;
  growthHabit?: string;
  minTempC?: string;
  fruitNotes?: string;
  graftingNotes?: string;
};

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

export const TAXA: TaxonRecord[] = [
  {
    id: "embryophyta",
    name: "Embryophyta",
    rank: "clade",
    parentId: null,
    commonNames: { de: "Landpflanzen", en: "land plants" },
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
    commonNames: { de: "Myrtengewächse", en: "myrtle family", pt: "mirtáceas" },
    mya: 72,
    summary: "Immergrüne, oft aromatische Gehölze. In dieser Familie liegt die Gattung Eugenia.",
    graftingNotes: "Viele Obstgehölze der Familie werden gattungsintern veredelt. Gattungsübergreifende Kombinationen sind die Ausnahme.",
  },
  {
    id: "eucalyptus",
    name: "Eucalyptus",
    rank: "genus",
    parentId: "myrtaceae",
    commonNames: { de: "Eukalypten", en: "eucalypts" },
    origin: "Vorwiegend Australien",
    growthHabit: "Bäume oder große Sträucher, oft raschwüchsig",
    mya: 0,
    summary: "Vorwiegend australische Gehölze mit ledrigen Blättern.",
  },
  {
    id: "melaleuca",
    name: "Melaleuca",
    rank: "genus",
    parentId: "myrtaceae",
    commonNames: { de: "Myrtenheiden", en: "paperbarks" },
    mya: 0,
    summary: "Verwandte des Teebaums, oft mit papierartiger Rinde.",
  },
  {
    id: "psidium",
    name: "Psidium",
    rank: "genus",
    parentId: "myrtaceae",
    commonNames: { de: "Guaven", en: "guava", pt: "goiaba" },
    origin: "Tropisches Amerika",
    fruitNotes: "Beerenfrüchte, darunter die echte Guave.",
    mya: 0,
    summary: "Tropische Obstbäume. Die Früchte sind als Guave bekannt.",
  },
  {
    id: "syzygium",
    name: "Syzygium",
    rank: "genus",
    parentId: "myrtaceae",
    commonNames: { de: "Nelkenbäume", en: "syzygium" },
    fruitNotes: "Zur Gattung gehört auch die Gewürznelke.",
    mya: 0,
    summary: "Gattung der Myrtengewächse, zu der auch die Gewürznelke gehört.",
  },
  {
    id: "eugenia",
    name: "Eugenia",
    rank: "genus",
    parentId: "myrtaceae",
    cladeLabel: "Subg. Eugenia",
    commonNames: { de: "Kirschmyrten", en: "eugenia", pt: "eugenia" },
    origin: "Tropen und Subtropen, Schwerpunkt Amerika",
    growthHabit: "Immergrüne Sträucher und Kleinbäume",
    graftingNotes:
      "Arten werden gelegentlich innerhalb der Gattung veredelt. Die drei Beziehungen in diesem Ausschnitt sind didaktische Beispiele, keine Sortenempfehlung.",
    mya: 28,
    summary: "Große Gattung der Myrtengewächse mit fleischigen Früchten, darunter mehrere Exoten.",
  },
  {
    id: "eugenia-uniflora",
    name: "Eugenia uniflora",
    rank: "species",
    parentId: "eugenia",
    cladeLabel: "Subg. Eugenia",
    synonyms: ["Eugenia michelii", "Stenocalyx uniflorus"],
    commonNames: { de: "Surinamkirsche", en: "Surinam cherry", pt: "Pitanga" },
    origin: "Östliches Südamerika, vor allem Brasilien",
    growthHabit: "Mehrstämmiger Kleinbaum oder Großstrauch, mäßiger Wuchs",
    minTempC: "Kurzzeitig nahe 0 °C, sonst frostfrei halten",
    fruitNotes: "Gerippte, kirschgroße Früchte, sauer-aromatisch, mit einem oder wenigen Samen.",
    graftingNotes: "Dient im Beispiel sowohl als Edelreis als auch als Unterlage für nahe Eugenia-Arten.",
    mya: 0,
    summary: "Kleiner Baum mit gerippten, kirschähnlichen Früchten.",
  },
  {
    id: "eugenia-brasiliensis",
    name: "Eugenia brasiliensis",
    rank: "species",
    parentId: "eugenia",
    cladeLabel: "Subg. Eugenia",
    synonyms: ["Stenocalyx brasiliensis"],
    commonNames: { de: "Grumichama", en: "Brazilian cherry", pt: "Grumixama" },
    origin: "Atlantischer Regenwald im Südosten Brasiliens",
    growthHabit: "Immergrüner Kleinbaum, eher langsam bis mäßig",
    minTempC: "Frostfrei; kurze Kühle nahe 0 °C wird oft vertragen",
    fruitNotes: "Dunkle, kirschgroße Früchte mit süßem Fruchtfleisch und wenigen Samen.",
    graftingNotes: "Im Beispiel eine verträgliche Unterlage für Eugenia uniflora.",
    mya: 0,
    summary: "Brasilianischer Obstbaum mit dunklen, kirschgroßen Früchten.",
  },
  {
    id: "eugenia-stipitata",
    name: "Eugenia stipitata",
    rank: "species",
    parentId: "eugenia",
    cladeLabel: "Subg. Eugenia",
    commonNames: { de: "Araçá-boi", en: "Araza", pt: "Araçá-boi" },
    origin: "Westliches Amazonasgebiet",
    growthHabit: "Kleiner Baum, in Kultur oft buschig und kräftig treibend",
    minTempC: "Tropisch; längere Temperaturen unter etwa 10 °C meiden",
    fruitNotes: "Große, dünnschalige, sehr aromatische Früchte mit mehreren Samen.",
    graftingNotes: "Die Kombination mit Eugenia uniflora ist hier nur als Versuch geführt.",
    mya: 0,
    summary: "Amazonische Art mit großen, aromatischen Früchten.",
  },
  {
    id: "eugenia-involucrata",
    name: "Eugenia involucrata",
    rank: "species",
    parentId: "eugenia",
    cladeLabel: "Subg. Eugenia",
    synonyms: ["Phyllocalyx involucratus"],
    commonNames: { de: "Kirschmyrte", en: "Rio Grande cherry", pt: "Cerejeira-do-rio-grande" },
    origin: "Südbrasilien und angrenzende Gebiete",
    growthHabit: "Schmaler Kleinbaum, mäßiger Wuchs",
    minTempC: "Etwas kühletoleranter als rein tropische Eugenia, dennoch frostfrei kultivieren",
    fruitNotes: "Kirschrote Früchte, süß-säuerlich, meist mit einem Samen.",
    graftingNotes: "Auf Eugenia uniflora zeigt das Beispiel keine dauerhafte Verwachsung.",
    mya: 0,
    summary: "Südamerikanische Eugenia mit kirschroten Früchten.",
  },
  {
    id: "asteridae",
    name: "Asteridae",
    rank: "clade",
    parentId: "eudicotyledoneae",
    commonNames: { de: "Asteriden", en: "asterids" },
    mya: 110,
    summary: "Eine zweite große Linie der Eudikotylen. Hier ist sie nur mit den Lippenblütlern angedeutet.",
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

/** Gerichtete Beispielbeziehungen. Edelreis → Unterlage. */
export const GRAFTING: GraftingRelation[] = [
  {
    scionId: "eugenia-uniflora",
    rootstockId: "eugenia-brasiliensis",
    status: "proven",
    vigorEffect: "neutral",
    method: "Kopulation im Frühjahr",
    notes: "Im Beispielbestand verwachsen; der Fruchtansatz folgt der Edelreis-Art.",
  },
  {
    scionId: "eugenia-stipitata",
    rootstockId: "eugenia-uniflora",
    status: "experimental",
    vigorEffect: "vigorous",
    method: "Seitliches Einspitzen",
    notes: "Eine anhaltende Verwachsung ist über mehrere Jahre noch nicht belegt.",
  },
  {
    scionId: "eugenia-involucrata",
    rootstockId: "eugenia-uniflora",
    status: "incompatible",
    vigorEffect: "neutral",
    method: "Okulation",
    notes: "Im Beispiel bildet sich Kallus, aber kein dauerhaftes Leitgewebe.",
  },
];

export const TAXON_INDEX = new Map(TAXA.map((taxon) => [taxon.id, taxon]));

export function taxonById(id: string) {
  return TAXON_INDEX.get(id);
}

export function searchTaxa(query: string, limit = 8) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return TAXA
    .map((taxon) => {
      const fields = [
        taxon.name,
        taxon.cladeLabel,
        ...(taxon.synonyms ?? []),
        taxon.commonNames?.de,
        taxon.commonNames?.en,
        taxon.commonNames?.pt,
      ].filter((value): value is string => Boolean(value));
      if (!fields.some((field) => field.toLowerCase().includes(needle))) return null;
      const rank = fields.some((field) => field.toLowerCase().startsWith(needle)) ? 0 : 1;
      return { taxon, rank };
    })
    .filter((entry): entry is { taxon: TaxonRecord; rank: number } => entry !== null)
    .sort((a, b) => a.rank - b.rank || a.taxon.name.localeCompare(b.taxon.name, "de"))
    .slice(0, limit)
    .map((entry) => entry.taxon);
}

export function rootstocksFor(scionId: string) {
  return GRAFTING.filter((relation) => relation.scionId === scionId);
}

export function scionsFor(rootstockId: string) {
  return GRAFTING.filter((relation) => relation.rootstockId === rootstockId);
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
