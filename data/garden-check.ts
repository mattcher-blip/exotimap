import type { Locale } from "@/lib/i18n";

export const GARDEN_SITES = ["garden", "winter", "greenhouse", "balcony"] as const;
export type GardenSite = (typeof GARDEN_SITES)[number];

export const COLD_BANDS = ["hardy", "light", "frostFree", "tropical"] as const;
export type ColdBand = (typeof COLD_BANDS)[number];

type Copy = Record<Locale, string>;

function t(de: string, en: string, pt: string, es: string, fr: string, it: string): Copy {
  return { de, en, pt, es, fr, it };
}

export type GardenEntry = {
  id: string;
  scientific: string;
  family: string;
  sites: GardenSite[];
  cold: ColdBand;
  /** Approximate short minimum in °C for an established plant. Orientation only. */
  limitC: number;
  names: Copy;
  placement: Copy;
  culture: Copy;
};

export const GARDEN_ENTRIES: GardenEntry[] = [
  {
    id: "camellia-japonica",
    scientific: "Camellia japonica",
    family: "Theaceae",
    sites: ["garden", "winter", "balcony"],
    cold: "hardy",
    limitC: -10,
    names: t("Kamelie", "Camellia", "Camélia", "Camelia", "Camélia", "Camelia"),
    placement: t(
      "Theaceae, Ericales. Immergrüner Strauch der Wälder Japans, Koreas und des küstennahen Chinas.",
      "Theaceae, Ericales. Evergreen shrub of the forests of Japan, Korea and coastal China.",
      "Theaceae, Ericales. Arbusto perene das florestas do Japão, da Coreia e da China costeira.",
      "Theaceae, Ericales. Arbusto perenne de los bosques de Japón, Corea y la China costera.",
      "Theaceae, Ericales. Arbuste sempervirent des forêts du Japon, de Corée et de la Chine côtière.",
      "Theaceae, Ericales. Arbusto sempreverde delle foreste di Giappone, Corea e Cina costiera.",
    ),
    culture: t(
      "Sauer und gleichmäßig feucht, ohne Staunässe. Im Beet windgeschützt; Töpfe bei längerem Frost hell und kühl stellen.",
      "Acid and evenly moist, never waterlogged. Shelter the bed from wind; move pots to a bright, cool place in a long frost.",
      "Solo ácido e húmido por igual, sem encharcar. Canteiro ao abrigo do vento; vasos para um sítio claro e fresco em geada longa.",
      "Suelo ácido y húmedo por igual, sin encharcar. Macizo al resguardo del viento; las macetas, a un sitio claro y fresco si la helada dura.",
      "Sol acide et régulièrement frais, sans eau stagnante. Massif à l’abri du vent ; pots au frais et à la lumière si le gel dure.",
      "Terreno acido e uniformemente umido, senza ristagni. Aiuola riparata dal vento; vasi in un luogo luminoso e fresco se il gelo dura.",
    ),
  },
  {
    id: "olea-europaea",
    scientific: "Olea europaea",
    family: "Oleaceae",
    sites: ["garden", "winter", "balcony"],
    cold: "hardy",
    limitC: -10,
    names: t("Olive", "Olive", "Oliveira", "Olivo", "Olivier", "Olivo"),
    placement: t(
      "Oleaceae, Lamiales. Charakterbaum der Macchie und der alten Haine im Mittelmeerraum.",
      "Oleaceae, Lamiales. A signature tree of Mediterranean maquis and old groves.",
      "Oleaceae, Lamiales. Árvore típica do matagal e dos olivais antigos do Mediterrâneo.",
      "Oleaceae, Lamiales. Árbol propio de la maquia y de los olivares antiguos del Mediterráneo.",
      "Oleaceae, Lamiales. Arbre typique du maquis et des vieilles oliveraies méditerranéennes.",
      "Oleaceae, Lamiales. Albero tipico della macchia e degli oliveti antichi del Mediterraneo.",
    ),
    culture: t(
      "Vollsonnig und durchlässig. Nasse Kälte schadet mehr als ein kurzer, trockener Frost. Junge Kübelpflanzen früher schützen.",
      "Full sun and free drainage. Wet cold harms more than a short dry frost. Protect young plants in pots earlier.",
      "Sol pleno e solo drenado. O frio húmido pesa mais do que uma geada curta e seca. Vasos jovens pedem abrigo mais cedo.",
      "Pleno sol y suelo drenado. El frío húmedo daña más que una helada breve y seca. Las macetas jóvenes se protegen antes.",
      "Plein soleil et sol drainé. Le froid humide pèse plus qu’un gel bref et sec. Protéger plus tôt les jeunes sujets en pot.",
      "Pieno sole e terreno drenato. Il freddo umido pesa più di un gelo breve e asciutto. I vasi giovani vanno protetti prima.",
    ),
  },
  {
    id: "citrus-limon",
    scientific: "Citrus × limon",
    family: "Rutaceae",
    sites: ["winter", "greenhouse", "balcony"],
    cold: "light",
    limitC: -2,
    names: t("Zitrone", "Lemon", "Limão", "Limonero", "Citronnier", "Limone"),
    placement: t(
      "Rutaceae, Sapindales. Kultursippe der Zitrone, im Winter nicht für das freie Beet kalter Lagen.",
      "Rutaceae, Sapindales. The cultivated lemon, not a free-bed plant for cold winters.",
      "Rutaceae, Sapindales. O limão cultivado, não é planta de canteiro aberto em invernos frios.",
      "Rutaceae, Sapindales. El limonero cultivado, no es planta de macizo abierto en inviernos fríos.",
      "Rutaceae, Sapindales. Le citronnier cultivé, pas une plante de pleine terre pour les hivers froids.",
      "Rutaceae, Sapindales. Il limone coltivato, non è pianta da piena terra negli inverni freddi.",
    ),
    culture: t(
      "Sommer hell draußen, Winter hell und frostfrei, eher kühl als warm und trocken im Ballen. Staunässe meiden.",
      "Bright outdoors in summer; in winter bright, frost-free, cooler rather than hot, with a drier root ball. Avoid waterlogging.",
      "Verão claro no exterior; inverno claro e sem geada, mais fresco do que quente, com o torrão mais seco. Evitar água parada.",
      "Verano luminoso fuera; invierno luminoso y sin helada, más fresco que caliente, con el cepellón más seco. Evitar el encharcamiento.",
      "Été lumineux dehors ; hiver lumineux et hors gel, plutôt frais que chaud, motte plus sèche. Éviter l’eau stagnante.",
      "Estate luminosa all’aperto; inverno luminoso e al riparo dal gelo, fresco più che caldo, pane più asciutto. Evitare i ristagni.",
    ),
  },
  {
    id: "ficus-carica",
    scientific: "Ficus carica",
    family: "Moraceae",
    sites: ["garden", "winter", "balcony"],
    cold: "hardy",
    limitC: -12,
    names: t("Echte Feige", "Fig", "Figueira", "Higuera", "Figuier", "Fico"),
    placement: t(
      "Moraceae, Rosales. Feige der Mittelmeerregion und Südwestasiens, oft als mehrtriebiger Busch.",
      "Moraceae, Rosales. The fig of the Mediterranean and Southwest Asia, often a multi-stemmed bush.",
      "Moraceae, Rosales. A figueira do Mediterrâneo e do sudoeste da Ásia, muitas vezes um arbusto de vários troncos.",
      "Moraceae, Rosales. La higuera del Mediterráneo y del suroeste de Asia, a menudo un arbusto de varios troncos.",
      "Moraceae, Rosales. Le figuier de Méditerranée et d’Asie du Sud-Ouest, souvent un buisson à plusieurs tiges.",
      "Moraceae, Rosales. Il fico del Mediterraneo e dell’Asia sud-occidentale, spesso un cespuglio a più fusti.",
    ),
    culture: t(
      "Wärme am Holz und ein durchlässiger Boden. Älteres Holz verträgt mehr als diesjährige Triebe; Kübel frieren früher durch.",
      "Warmth on the wood and free-draining soil. Old wood takes more cold than this year’s shoots; pots freeze through sooner.",
      "Calor na madeira e solo drenado. A madeira velha aguenta mais do que os ramos do ano; os vasos gelam mais cedo.",
      "Calor en la madera y suelo drenado. La madera vieja aguanta más que los brotes del año; las macetas se hielan antes.",
      "Chaleur sur le bois et sol drainé. Le vieux bois supporte plus que les pousses de l’année ; les pots gèlent plus tôt.",
      "Calore sul legno e terreno drenato. Il legno vecchio regge più dei getti dell’anno; i vasi gelano prima.",
    ),
  },
  {
    id: "trachycarpus-fortunei",
    scientific: "Trachycarpus fortunei",
    family: "Arecaceae",
    sites: ["garden", "winter", "balcony"],
    cold: "hardy",
    limitC: -12,
    names: t("Hanfpalme", "Windmill palm", "Palmeira-da-China", "Palmera de Fortune", "Palmier de Chine", "Palma di Fortune"),
    placement: t(
      "Arecaceae, Arecales. Fächerpalme aus dem mittleren und östlichen China, mit Fasermantel am Stamm.",
      "Arecaceae, Arecales. A fan palm of central and eastern China, with a fibre coat on the trunk.",
      "Arecaceae, Arecales. Palmeira de leque do centro e leste da China, com manto de fibras no tronco.",
      "Arecaceae, Arecales. Palma de abanico del centro y este de China, con un manto de fibras en el tronco.",
      "Arecaceae, Arecales. Palmier éventail du centre et de l’est de la Chine, au tronc couvert de fibres.",
      "Arecaceae, Arecales. Palma a ventaglio della Cina centrale e orientale, con un manto di fibre sul tronco.",
    ),
    culture: t(
      "Sonne bis lichter Schatten, keine dauernde Nässe am Herz. Ein etablierter Stamm hält mehr aus als eine junge Krone im Topf.",
      "Sun to light shade, and no lasting wet at the crown. An established trunk takes more than a young crown in a pot.",
      "Sol ou meia-sombra clara, sem humidade prolongada no meristema. Um tronco estabelecido aguenta mais do que uma coroa jovem em vaso.",
      "Sol o semisombra clara, sin humedad duradera en el cogollo. Un tronco establecido aguanta más que una copa joven en maceta.",
      "Soleil ou mi-ombre claire, sans humidité durable au cœur. Un stipe installé supporte plus qu’une jeune couronne en pot.",
      "Sole o mezz’ombra chiara, senza umidità durevole nel cuore. Un fusto affrancato regge più di una chioma giovane in vaso.",
    ),
  },
  {
    id: "eugenia-uniflora",
    scientific: "Eugenia uniflora",
    family: "Myrtaceae",
    sites: ["winter", "greenhouse", "balcony"],
    cold: "frostFree",
    limitC: 0,
    names: t("Pitanga", "Pitanga", "Pitanga", "Pitanga", "Pitanga", "Pitanga"),
    placement: t(
      "Myrtaceae, Myrtales. Surinamkirsche der ostsüdamerikanischen Küstenwälder, im Kladogramm bei Eugenia.",
      "Myrtaceae, Myrtales. Surinam cherry of the coastal forests of eastern South America, under Eugenia in the cladogram.",
      "Myrtaceae, Myrtales. Pitanga das matas costeiras do leste da América do Sul, no cladograma em Eugenia.",
      "Myrtaceae, Myrtales. Pitanga de los bosques costeros del este de Sudamérica, en el cladograma bajo Eugenia.",
      "Myrtaceae, Myrtales. Cerisier de Cayenne des forêts côtières de l’est de l’Amérique du Sud, sous Eugenia dans le cladogramme.",
      "Myrtaceae, Myrtales. Pitanga delle foreste costiere del Sudamerica orientale, nel cladogramma sotto Eugenia.",
    ),
    culture: t(
      "Hell, warm und gleichmäßig feucht. Schon leichter Frost schädigt Laub und junge Triebe; der Winter bleibt frostfrei.",
      "Bright, warm and evenly moist. Even a light frost marks leaves and young shoots; keep winter frost-free.",
      "Claro, quente e húmido por igual. Já uma geada ligeira marca folhas e rebentos; o inverno fica sem geada.",
      "Luz, calor y humedad regular. Ya una helada ligera marca hojas y brotes; el invierno se queda sin helada.",
      "Lumière, chaleur et humidité régulière. Un gel léger marque déjà feuilles et jeunes pousses ; l’hiver reste hors gel.",
      "Luce, calore e umidità regolare. Già un gelo leggero segna foglie e getti; l’inverno resta al riparo dal gelo.",
    ),
  },
  {
    id: "plinia-cauliflora",
    scientific: "Plinia cauliflora",
    family: "Myrtaceae",
    sites: ["winter", "greenhouse"],
    cold: "tropical",
    limitC: 5,
    names: t("Jaboticaba", "Jaboticaba", "Jabuticaba", "Jaboticaba", "Jaboticaba", "Jaboticaba"),
    placement: t(
      "Myrtaceae, Myrtales. Stammblütiger Baum des atlantischen Regenwalds in Brasilien, im Kladogramm bei Plinia.",
      "Myrtaceae, Myrtales. A cauliflorous tree of Brazil’s Atlantic forest, under Plinia in the cladogram.",
      "Myrtaceae, Myrtales. Árvore cauliflora da Mata Atlântica no Brasil, no cladograma em Plinia.",
      "Myrtaceae, Myrtales. Árbol caulifloro de la Mata Atlántica en Brasil, en el cladograma bajo Plinia.",
      "Myrtaceae, Myrtales. Arbre cauliflore de la forêt atlantique au Brésil, sous Plinia dans le cladogramme.",
      "Myrtaceae, Myrtales. Albero caulifloro della Mata Atlantica in Brasile, nel cladogramma sotto Plinia.",
    ),
    culture: t(
      "Warmhaus oder ein wirklich frostfreier, heller Wintergarten. Der Ballen darf nicht austrocknen; kalte Nässe ist ungeeignet.",
      "A warm house, or a truly frost-free bright winter garden. Do not let the root ball dry out; cold wet soil does not suit it.",
      "Estufa quente ou um jardim de inverno claro e mesmo sem geada. O torrão não seca; o frio húmido não serve.",
      "Invernadero cálido o un jardín de invierno luminoso y de verdad sin helada. El cepellón no se seca; el frío húmedo no conviene.",
      "Serre chaude, ou une véranda lumineuse vraiment hors gel. La motte ne sèche pas ; le froid humide ne convient pas.",
      "Serra calda, o una veranda luminosa davvero al riparo dal gelo. Il pane non si secca; il freddo umido non va bene.",
    ),
  },
  {
    id: "psidium-guajava",
    scientific: "Psidium guajava",
    family: "Myrtaceae",
    sites: ["winter", "greenhouse", "balcony"],
    cold: "light",
    limitC: -2,
    names: t("Guave", "Guava", "Goiaba", "Guayaba", "Goyavier", "Guava"),
    placement: t(
      "Myrtaceae, Myrtales. Echte Guave des tropischen Amerika, im Kladogramm bei Psidium.",
      "Myrtaceae, Myrtales. Guava of tropical America, under Psidium in the cladogram.",
      "Myrtaceae, Myrtales. Goiaba da América tropical, no cladograma em Psidium.",
      "Myrtaceae, Myrtales. Guayaba de la América tropical, en el cladograma bajo Psidium.",
      "Myrtaceae, Myrtales. Goyavier de l’Amérique tropicale, sous Psidium dans le cladogramme.",
      "Myrtaceae, Myrtales. Guava dell’America tropicale, nel cladogramma sotto Psidium.",
    ),
    culture: t(
      "Viel Licht und Wärme. Leichter Frost zeichnet das Laub; ein etablierter Strauch kann wieder austreiben, ein Kübel nicht darauf verlassen.",
      "Plenty of light and warmth. A light frost marks the foliage; an established bush may shoot again, a pot should not rely on that.",
      "Muita luz e calor. Uma geada ligeira marca a folhagem; um arbusto estabelecido pode rebentar de novo, um vaso não deve contar com isso.",
      "Mucha luz y calor. Una helada ligera marca el follaje; un arbusto establecido puede rebrotar, una maceta no debe contar con ello.",
      "Beaucoup de lumière et de chaleur. Un gel léger marque le feuillage ; un buisson installé peut repartir, un pot ne doit pas compter là-dessus.",
      "Molta luce e calore. Un gelo leggero segna la chioma; un cespuglio affrancato può ributtare, un vaso non deve contarci.",
    ),
  },
  {
    id: "musa-basjoo",
    scientific: "Musa basjoo",
    family: "Musaceae",
    sites: ["garden", "greenhouse"],
    cold: "hardy",
    limitC: -10,
    names: t("Japanische Faserbanane", "Japanese banana", "Bananeira-do-Japão", "Platanero japonés", "Bananier du Japon", "Banano del Giappone"),
    placement: t(
      "Musaceae, Zingiberales. Faserbanane aus Ostasien. Der Scheinstamm ist nicht das Überwinterungsorgan.",
      "Musaceae, Zingiberales. A fibre banana from East Asia. The false stem is not the organ that overwinters.",
      "Musaceae, Zingiberales. Bananeira de fibra da Ásia Oriental. O falso caule não é o órgão que passa o inverno.",
      "Musaceae, Zingiberales. Platanera de fibra de Asia Oriental. El falso tronco no es el órgano que pasa el invierno.",
      "Musaceae, Zingiberales. Bananier à fibres d’Asie de l’Est. Le faux tronc n’est pas l’organe qui passe l’hiver.",
      "Musaceae, Zingiberales. Banano da fibra dell’Asia orientale. Il falso fusto non è l’organo che sverna.",
    ),
    culture: t(
      "Das Laub fällt beim ersten Frost. Mit trockenem, dickem Mulch kann das Rhizom im Beet etwa diese Kälte überstehen; Nässe im Schutz ist riskant.",
      "The leaves fall at the first frost. With a thick dry mulch the rhizome in the ground can take about this cold; wetness under the cover is the risk.",
      "A folha cai à primeira geada. Com uma cobertura seca e espessa o rizoma no canteiro aguenta cerca deste frio; a humidade por baixo é o risco.",
      "La hoja cae con la primera helada. Con un mantillo seco y grueso el rizoma en el suelo aguanta cerca de este frío; la humedad bajo la cubierta es el riesgo.",
      "Le feuillage tombe au premier gel. Avec un paillis sec et épais, le rhizome en pleine terre tient à peu près ce froid ; l’humidité sous la protection est le risque.",
      "Le foglie cadono al primo gelo. Con una pacciamatura asciutta e spessa il rizoma in piena terra regge circa questo freddo; l’umidità sotto la copertura è il rischio.",
    ),
  },
  {
    id: "salvia-rosmarinus",
    scientific: "Salvia rosmarinus",
    family: "Lamiaceae",
    sites: ["garden", "balcony"],
    cold: "hardy",
    limitC: -10,
    names: t("Rosmarin", "Rosemary", "Alecrim", "Romero", "Romarin", "Rosmarino"),
    placement: t(
      "Lamiaceae, Lamiales. Immergrüner Strauch der Felsküsten und Garrigues des Mittelmeers. Früher Rosmarinus officinalis.",
      "Lamiaceae, Lamiales. Evergreen shrub of Mediterranean rocky coasts and garrigue. Formerly Rosmarinus officinalis.",
      "Lamiaceae, Lamiales. Arbusto perene das costas rochosas e das garrigas do Mediterrâneo. Antes Rosmarinus officinalis.",
      "Lamiaceae, Lamiales. Arbusto perenne de las costas rocosas y las garrigas del Mediterráneo. Antes Rosmarinus officinalis.",
      "Lamiaceae, Lamiales. Arbuste sempervirent des côtes rocheuses et de la garrigue méditerranéennes. Autrefois Rosmarinus officinalis.",
      "Lamiaceae, Lamiales. Arbusto sempreverde delle coste rocciose e della gariga mediterranea. Prima Rosmarinus officinalis.",
    ),
    culture: t(
      "Mager, sonnig und sehr durchlässig. Ein trockener Frost ist leichter zu verkraften als nasser, windstiller Winter im schweren Boden.",
      "Lean, sunny and very free-draining. A dry frost is easier than a wet, still winter in heavy soil.",
      "Solo magro, sol e muita drenagem. Uma geada seca é mais fácil do que um inverno húmido e parado em terra pesada.",
      "Suelo pobre, sol y mucho drenaje. Una helada seca es más llevadera que un invierno húmedo y quieto en tierra pesada.",
      "Sol maigre, soleil et fort drainage. Un gel sec est plus supportable qu’un hiver humide et calme en terre lourde.",
      "Terreno magro, sole e molto drenaggio. Un gelo asciutto è più sopportabile di un inverno umido e fermo in terra pesante.",
    ),
  },
];
