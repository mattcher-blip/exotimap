/**
 * Weitere Pflanzenfamilien für die Familienauswahl.
 * Die Zeiten sind nur didaktische Abstände für die Zeichnung.
 * Die Familien stehen ohne Artenliste an ihrer Ordnung.
 */

export type ExtraNode = {
  id: string;
  name: string;
  rank: "clade" | "family";
  parentId: string;
  mya: number;
  summary: string;
};

const ORDER_SUMMARY = "Ordnung. Im Ausschnitt als Ast für die zugehörigen Familien.";
const FAMILY_SUMMARY = "Pflanzenfamilie. Im Ausschnitt ohne Artenliste.";

const REPARENT_PARENTS: Record<string, string> = {
  poaceae: "poales",
  orchidaceae: "asparagales",
  lamiaceae: "lamiales",
};

export const FAMILY_REPARENT = REPARENT_PARENTS;

type OrderSpec = {
  id: string;
  name: string;
  parentId: string;
  mya: number;
  families: string;
};

const ORDERS: OrderSpec[] = [
  { id: "amborellales", name: "Amborellales", parentId: "angiospermae", mya: 152, families: "Amborellaceae" },
  { id: "nymphaeales", name: "Nymphaeales", parentId: "angiospermae", mya: 150, families: "Hydatellaceae, Cabombaceae, Nymphaeaceae" },
  { id: "austrobaileyales", name: "Austrobaileyales", parentId: "angiospermae", mya: 148, families: "Austrobaileyaceae, Trimeniaceae, Schisandraceae" },
  { id: "chloranthales", name: "Chloranthales", parentId: "angiospermae", mya: 146, families: "Chloranthaceae" },
  { id: "magnoliidae", name: "Magnoliidae", parentId: "angiospermae", mya: 142, families: "" },
  { id: "canellales", name: "Canellales", parentId: "magnoliidae", mya: 124, families: "Canellaceae, Winteraceae" },
  { id: "piperales", name: "Piperales", parentId: "magnoliidae", mya: 122, families: "Saururaceae, Piperaceae, Aristolochiaceae" },
  { id: "magnoliales", name: "Magnoliales", parentId: "magnoliidae", mya: 120, families: "Myristicaceae, Magnoliaceae, Degeneriaceae, Himantandraceae, Eupomatiaceae, Annonaceae" },
  { id: "laurales", name: "Laurales", parentId: "magnoliidae", mya: 118, families: "Calycanthaceae, Siparunaceae, Gomortegaceae, Atherospermataceae, Hernandiaceae, Monimiaceae, Lauraceae" },
  { id: "ceratophyllales", name: "Ceratophyllales", parentId: "angiospermae", mya: 136, families: "Ceratophyllaceae" },
  { id: "acorales", name: "Acorales", parentId: "monocotyledoneae", mya: 112, families: "Acoraceae" },
  { id: "alismatales", name: "Alismatales", parentId: "monocotyledoneae", mya: 110, families: "Araceae, Tofieldiaceae, Alismataceae, Butomaceae, Hydrocharitaceae, Scheuchzeriaceae, Aponogetonaceae, Juncaginaceae, Maundiaceae, Zosteraceae, Potamogetonaceae, Posidoniaceae, Ruppiaceae, Cymodoceaceae" },
  { id: "petrosaviales", name: "Petrosaviales", parentId: "monocotyledoneae", mya: 108, families: "Petrosaviaceae" },
  { id: "dioscoreales", name: "Dioscoreales", parentId: "monocotyledoneae", mya: 106, families: "Nartheciaceae, Burmanniaceae, Dioscoreaceae" },
  { id: "pandanales", name: "Pandanales", parentId: "monocotyledoneae", mya: 104, families: "Velloziaceae, Stemonaceae, Triuridaceae, Pandanaceae, Cyclanthaceae" },
  { id: "liliales", name: "Liliales", parentId: "monocotyledoneae", mya: 102, families: "Campynemataceae, Corsiaceae, Melanthiaceae, Petermanniaceae, Colchicaceae, Alstroemeriaceae, Ripogonaceae, Philesiaceae, Smilacaceae, Liliaceae" },
  { id: "asparagales", name: "Asparagales", parentId: "monocotyledoneae", mya: 100, families: "Boryaceae, Blandfordiaceae, Asteliaceae, Lanariaceae, Hypoxidaceae, Doryanthaceae, Ixioliriaceae, Tecophilaeaceae, Iridaceae, Xeronemataceae, Asphodelaceae, Amaryllidaceae, Asparagaceae" },
  { id: "arecales", name: "Arecales", parentId: "monocotyledoneae", mya: 92, families: "Dasypogonaceae, Arecaceae" },
  { id: "commelinales", name: "Commelinales", parentId: "monocotyledoneae", mya: 90, families: "Hanguanaceae, Commelinaceae, Philydraceae, Pontederiaceae, Haemodoraceae" },
  { id: "zingiberales", name: "Zingiberales", parentId: "monocotyledoneae", mya: 88, families: "Strelitziaceae, Lowiaceae, Heliconiaceae, Musaceae, Cannaceae, Marantaceae, Costaceae, Zingiberaceae" },
  { id: "poales", name: "Poales", parentId: "monocotyledoneae", mya: 84, families: "Typhaceae, Bromeliaceae, Rapateaceae, Xyridaceae, Eriocaulaceae, Mayacaceae, Thurniaceae, Juncaceae, Cyperaceae" },
  { id: "ranunculales", name: "Ranunculales", parentId: "eudicotyledoneae", mya: 122, families: "Eupteleaceae, Papaveraceae, Circaeasteraceae, Lardizabalaceae, Menispermaceae, Berberidaceae, Ranunculaceae" },
  { id: "proteales", name: "Proteales", parentId: "eudicotyledoneae", mya: 120, families: "Sabiaceae, Nelumbonaceae, Platanaceae, Proteaceae" },
  { id: "trochodendrales", name: "Trochodendrales", parentId: "eudicotyledoneae", mya: 118, families: "Trochodendraceae" },
  { id: "buxales", name: "Buxales", parentId: "eudicotyledoneae", mya: 116, families: "Buxaceae" },
  { id: "gunnerales", name: "Gunnerales", parentId: "eudicotyledoneae", mya: 114, families: "Myrothamnaceae, Gunneraceae" },
  { id: "dilleniales", name: "Dilleniales", parentId: "eudicotyledoneae", mya: 108, families: "Dilleniaceae" },
  { id: "saxifragales", name: "Saxifragales", parentId: "rosidae", mya: 104, families: "Peridiscaceae, Paeoniaceae, Altingiaceae, Hamamelidaceae, Cercidiphyllaceae, Daphniphyllaceae, Iteaceae, Grossulariaceae, Saxifragaceae, Crassulaceae, Aphanopetalaceae, Tetracarpaeaceae, Penthoraceae, Haloragaceae" },
  { id: "vitales", name: "Vitales", parentId: "rosidae", mya: 100, families: "Vitaceae" },
  { id: "zygophyllales", name: "Zygophyllales", parentId: "rosidae", mya: 98, families: "Krameriaceae, Zygophyllaceae" },
  { id: "fabales", name: "Fabales", parentId: "rosidae", mya: 94, families: "Quillajaceae, Fabaceae, Surianaceae, Polygalaceae" },
  { id: "fagales", name: "Fagales", parentId: "rosidae", mya: 92, families: "Nothofagaceae, Fagaceae, Myricaceae, Juglandaceae, Casuarinaceae, Ticodendraceae, Betulaceae" },
  { id: "cucurbitales", name: "Cucurbitales", parentId: "rosidae", mya: 90, families: "Apodanthaceae, Anisophylleaceae, Corynocarpaceae, Coriariaceae, Cucurbitaceae, Tetramelaceae, Datiscaceae, Begoniaceae" },
  { id: "celastrales", name: "Celastrales", parentId: "rosidae", mya: 86, families: "Lepidobotryaceae, Celastraceae" },
  { id: "oxalidales", name: "Oxalidales", parentId: "rosidae", mya: 84, families: "Huaceae, Connaraceae, Oxalidaceae, Cunoniaceae, Elaeocarpaceae, Cephalotaceae, Brunelliaceae" },
  { id: "malpighiales", name: "Malpighiales", parentId: "rosidae", mya: 82, families: "Pandaceae, Irvingiaceae, Ctenolophonaceae, Rhizophoraceae, Erythroxylaceae, Ochnaceae, Bonnetiaceae, Clusiaceae, Calophyllaceae, Hypericaceae, Podostemaceae, Lophopyxidaceae, Putranjivaceae, Caryocaraceae, Centroplacaceae, Elatinaceae, Malpighiaceae, Balanopaceae, Trigoniaceae, Dichapetalaceae, Euphroniaceae, Chrysobalanaceae, Humiriaceae, Achariaceae, Violaceae, Goupiaceae, Passifloraceae, Lacistemataceae, Salicaceae, Peraceae, Rafflesiaceae, Euphorbiaceae, Phyllanthaceae, Picrodendraceae, Linaceae, Ixonanthaceae" },
  { id: "geraniales", name: "Geraniales", parentId: "rosidae", mya: 78, families: "Geraniaceae, Francoaceae" },
  { id: "crossosomatales", name: "Crossosomatales", parentId: "rosidae", mya: 76, families: "Aphloiaceae, Geissolomataceae, Strasburgeriaceae, Staphyleaceae, Guamatelaceae, Stachyuraceae, Crossosomataceae" },
  { id: "picramniales", name: "Picramniales", parentId: "rosidae", mya: 74, families: "Picramniaceae" },
  { id: "huerteales", name: "Huerteales", parentId: "rosidae", mya: 72, families: "Gerrardinaceae, Petenaeaceae, Tapisciaceae, Dipentodontaceae" },
  { id: "brassicales", name: "Brassicales", parentId: "rosidae", mya: 70, families: "Akaniaceae, Tropaeolaceae, Moringaceae, Caricaceae, Limnanthaceae, Setchellanthaceae, Koeberliniaceae, Bataceae, Salvadoraceae, Emblingiaceae, Tovariaceae, Pentadiplandraceae, Gyrostemonaceae, Resedaceae, Capparaceae, Cleomaceae, Brassicaceae" },
  { id: "malvales", name: "Malvales", parentId: "rosidae", mya: 68, families: "Cytinaceae, Muntingiaceae, Neuradaceae, Malvaceae, Sphaerosepalaceae, Thymelaeaceae, Bixaceae, Cistaceae, Sarcolaenaceae, Dipterocarpaceae" },
  { id: "sapindales", name: "Sapindales", parentId: "rosidae", mya: 66, families: "Biebersteiniaceae, Nitrariaceae, Kirkiaceae, Burseraceae, Anacardiaceae, Sapindaceae, Rutaceae, Simaroubaceae, Meliaceae" },
  { id: "berberidopsidales", name: "Berberidopsidales", parentId: "eudicotyledoneae", mya: 106, families: "Aextoxicaceae, Berberidopsidaceae" },
  { id: "santalales", name: "Santalales", parentId: "eudicotyledoneae", mya: 104, families: "Olacaceae, Opiliaceae, Balanophoraceae, Santalaceae, Misodendraceae, Schoepfiaceae, Loranthaceae" },
  { id: "caryophyllales", name: "Caryophyllales", parentId: "eudicotyledoneae", mya: 102, families: "Frankeniaceae, Tamaricaceae, Plumbaginaceae, Polygonaceae, Droseraceae, Nepenthaceae, Drosophyllaceae, Dioncophyllaceae, Ancistrocladaceae, Rhabdodendraceae, Simmondsiaceae, Physenaceae, Asteropeiaceae, Macarthuriaceae, Microteaceae, Caryophyllaceae, Achatocarpaceae, Amaranthaceae, Stegnospermataceae, Limeaceae, Lophiocarpaceae, Kewaceae, Barbeuiaceae, Gisekiaceae, Aizoaceae, Phytolaccaceae, Petiveriaceae, Sarcobataceae, Nyctaginaceae, Molluginaceae, Montiaceae, Didiereaceae, Basellaceae, Halophytaceae, Talinaceae, Portulacaceae, Anacampserotaceae, Cactaceae" },
  { id: "cornales", name: "Cornales", parentId: "asteridae", mya: 100, families: "Nyssaceae, Hydrostachyaceae, Hydrangeaceae, Loasaceae, Curtisiaceae, Grubbiaceae, Cornaceae" },
  { id: "ericales", name: "Ericales", parentId: "asteridae", mya: 96, families: "Balsaminaceae, Marcgraviaceae, Tetrameristaceae, Fouquieriaceae, Polemoniaceae, Lecythidaceae, Sladeniaceae, Pentaphylacaceae, Sapotaceae, Ebenaceae, Primulaceae, Theaceae, Symplocaceae, Diapensiaceae, Styracaceae, Sarraceniaceae, Roridulaceae, Actinidiaceae, Clethraceae, Cyrillaceae, Ericaceae, Mitrastemonaceae" },
  { id: "icacinales", name: "Icacinales", parentId: "asteridae", mya: 90, families: "Oncothecaceae, Icacinaceae" },
  { id: "metteniusales", name: "Metteniusales", parentId: "asteridae", mya: 88, families: "Metteniusaceae" },
  { id: "garryales", name: "Garryales", parentId: "asteridae", mya: 86, families: "Eucommiaceae, Garryaceae" },
  { id: "gentianales", name: "Gentianales", parentId: "asteridae", mya: 84, families: "Rubiaceae, Gentianaceae, Loganiaceae, Gelsemiaceae, Apocynaceae" },
  { id: "lamiales", name: "Lamiales", parentId: "asteridae", mya: 80, families: "Plocospermataceae, Carlemanniaceae, Oleaceae, Tetrachondraceae, Calceolariaceae, Gesneriaceae, Plantaginaceae, Scrophulariaceae, Stilbaceae, Linderniaceae, Byblidaceae, Martyniaceae, Pedaliaceae, Acanthaceae, Bignoniaceae, Lentibulariaceae, Schlegeliaceae, Thomandersiaceae, Verbenaceae, Mazaceae, Phrymaceae, Paulowniaceae, Orobanchaceae" },
  { id: "solanales", name: "Solanales", parentId: "asteridae", mya: 76, families: "Convolvulaceae, Solanaceae, Montiniaceae, Sphenocleaceae, Hydroleaceae" },
  { id: "boraginales", name: "Boraginales", parentId: "asteridae", mya: 74, families: "Boraginaceae" },
  { id: "aquifoliales", name: "Aquifoliales", parentId: "asteridae", mya: 72, families: "Aquifoliaceae, Cardiopteridaceae, Helwingiaceae, Phyllonomaceae, Stemonuraceae" },
  { id: "asterales", name: "Asterales", parentId: "asteridae", mya: 70, families: "Rousseaceae, Campanulaceae, Pentaphragmataceae, Stylidiaceae, Alseuosmiaceae, Phellinaceae, Argophyllaceae, Menyanthaceae, Goodeniaceae, Calyceraceae, Asteraceae" },
  { id: "escalloniales", name: "Escalloniales", parentId: "asteridae", mya: 66, families: "Escalloniaceae" },
  { id: "bruniales", name: "Bruniales", parentId: "asteridae", mya: 64, families: "Columelliaceae, Bruniaceae" },
  { id: "apiales", name: "Apiales", parentId: "asteridae", mya: 62, families: "Pennantiaceae, Torricelliaceae, Griseliniaceae, Pittosporaceae, Araliaceae, Myodocarpaceae, Apiaceae" },
  { id: "dipsacales", name: "Dipsacales", parentId: "asteridae", mya: 60, families: "Adoxaceae, Caprifoliaceae" },
  { id: "paracryphiales", name: "Paracryphiales", parentId: "asteridae", mya: 58, families: "Paracryphiaceae" },
];

const ON_EXISTING_ORDERS: { parentId: string; mya: number; families: string }[] = [
  { parentId: "rosales", mya: 80, families: "Rhamnaceae, Elaeagnaceae, Barbeyaceae, Dirachmaceae, Ulmaceae, Cannabaceae, Moraceae, Urticaceae" },
  { parentId: "myrtales", mya: 80, families: "Combretaceae, Lythraceae, Onagraceae, Vochysiaceae, Melastomataceae, Crypteroniaceae, Alzateaceae, Penaeaceae" },
];

function familyNode(name: string, parentId: string, mya: number): ExtraNode {
  return {
    id: name.toLowerCase(),
    name,
    rank: "family",
    parentId,
    mya,
    summary: FAMILY_SUMMARY,
  };
}

function fromOrder(spec: OrderSpec): ExtraNode[] {
  const nodes: ExtraNode[] = [
    {
      id: spec.id,
      name: spec.name,
      rank: "clade",
      parentId: spec.parentId,
      mya: spec.mya,
      summary: spec.families ? ORDER_SUMMARY : "Verwandtschaftsgruppe. Im Ausschnitt als Ast für die zugehörigen Ordnungen.",
    },
  ];
  for (const name of spec.families.split(",").map((item) => item.trim()).filter(Boolean)) {
    nodes.push(familyNode(name, spec.id, spec.mya - 8));
  }
  return nodes;
}

export const EXTRA_NODES: ExtraNode[] = [
  ...ORDERS.flatMap(fromOrder),
  ...ON_EXISTING_ORDERS.flatMap((group) =>
    group.families.split(",").map((item) => item.trim()).filter(Boolean).map((name) => familyNode(name, group.parentId, group.mya)),
  ),
];
