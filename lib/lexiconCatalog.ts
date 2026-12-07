import type { Locale } from "@/lib/i18n";
import { explainBotanicalName } from "@/lib/botanicalNames";

export type LexiconImage = {
  url: string;
  alt: string;
};

export type LexiconProfile = {
  summary?: string;
  family?: string;
  acceptedSpecies?: number;
  distribution?: string;
  size?: string;
};

export type LexiconPlacement = {
  name: string;
  genus?: string;
  family?: string;
};

export type LexiconRecord = {
  focus: "species" | "epithet";
  name: string;
  genus?: string;
  family?: string;
  basionym?: string;
  vernacular?: string[];
  distribution?: string;
  threat?: string;
  extract?: string;
  placements?: LexiconPlacement[];
};

export type LexiconAnalysis = {
  taxonomy?: string;
  traits?: string;
  care?: string;
  use?: string;
  rarity?: string;
};

export type LexiconExplanation = {
  term: string;
  definition: string;
  context: string;
  examples: string[];
  analysis?: LexiconAnalysis;
  related: string[];
  imageUrl: string | null;
  imageAlt: string;
  images?: LexiconImage[];
  profile?: LexiconProfile;
  species?: string[];
  record?: LexiconRecord;
  sources?: string[];
  source: "model" | "lexicon";
  topic: "term" | "name";
  italic?: boolean;
  sparse?: boolean;
  isTaxonOrEpithet?: boolean;
};

export function hidesRelatedTerms(data: Pick<LexiconExplanation, "topic" | "italic" | "term" | "profile" | "species" | "isTaxonOrEpithet">) {
  if (data.isTaxonOrEpithet) return true;
  if (data.species?.length || data.profile?.family || data.profile?.acceptedSpecies) return true;
  if (data.topic !== "name" || !data.italic) return false;
  return /^[A-Z]/.test(data.term.trim());
}

type Text = Record<Locale, string>;

export type LexiconEntry = {
  id: string;
  wiki?: string;
  related: string[];
  term: Text;
  short: Text;
  definition: Text;
  context: Text;
  examples: Record<Locale, string[]>;
};

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const LOCALES: Locale[] = ["de", "en", "pt", "es", "fr", "it"];

function six(values: string[]): Text {
  if (values.length !== 6) throw new Error(`Expected 6 strings, received ${values.length}: ${values[0] ?? ""}`);
  return { de: values[0], en: values[1], pt: values[2], es: values[3], fr: values[4], it: values[5] };
}

function entry(
  id: string,
  wiki: string,
  related: string[],
  term: string[],
  short: string[],
  definition: string[],
  context: string[],
  first: string[],
  second: string[],
): LexiconEntry {
  const examples = {} as Record<Locale, string[]>;
  LOCALES.forEach((locale, index) => {
    examples[locale] = [first[index], second[index]];
  });
  return {
    id,
    wiki: wiki || undefined,
    related,
    term: six(term),
    short: six(short),
    definition: six(definition),
    context: six(context),
    examples,
  };
}

export const LEXICON_ENTRIES: LexiconEntry[] = [
  entry(
    "achene",
    "Achene",
    ["fruit", "pericarp", "seed"],
    ["Achäne", "Achene", "Aquénio", "Aquenio", "Akène", "Achenio"],
    ["Trockene, einsamige Schließfrucht.", "A dry, one-seeded fruit that stays closed.", "Fruto seco, com uma semente, que não se abre.", "Fruto seco, de una semilla, que no se abre.", "Fruit sec, à une graine, qui ne s’ouvre pas.", "Frutto secco, con un seme, che non si apre."],
    ["Eine Achäne ist eine trockene Schließfrucht mit einem Samen. Die Fruchtwand liegt dem Samen an, ohne mit ihm zu verwachsen wie bei einer Karyopse.", "An achene is a dry indehiscent fruit with a single seed. The fruit wall lies against the seed without fusing to it as it does in a grain.", "Um aquénio é um fruto seco indeiscente com uma semente. A parede do fruto encosta à semente sem se fundir com ela.", "Un aquenio es un fruto seco indehiscente con una semilla. La pared del fruto queda junto a la semilla sin fusionarse con ella.", "Un akène est un fruit sec indéhiscent à une graine. La paroi du fruit s’appuie sur la graine sans s’y souder.", "Un achenio è un frutto secco indeiscente con un seme. La parete del frutto aderisce al seme senza fondersi con esso."],
    ["Die Fruchtwand stammt aus dem Fruchtknoten. Anders als bei einer Beere bleibt sie trocken und öffnet sich nicht.", "The fruit wall comes from the ovary. Unlike a berry it stays dry and does not open.", "A parede vem do ovário. Ao contrário da baga, fica seca e não se abre.", "La pared procede del ovario. A diferencia de la baya, permanece seca y no se abre.", "La paroi vient de l’ovaire. Contrairement à la baie, elle reste sèche et ne s’ouvre pas.", "La parete deriva dall’ovario. A differenza della bacca resta secca e non si apre."],
    ["Die Sonnenblume trägt Achänen.", "The sunflower bears achenes.", "O girassol produz aquénios.", "El girasol produce aquenios.", "Le tournesol porte des akènes.", "Il girasole porta acheni."],
    ["Viele Myrtengewächse bilden dagegen eine fleischige Beere.", "Many myrtles, by contrast, form a fleshy berry.", "Muitas mirtáceas formam, pelo contrário, uma baga carnuda.", "Muchas mirtáceas forman, en cambio, una baya carnosa.", "Beaucoup de Myrtacées forment au contraire une baie charnue.", "Molte Mirtacee formano invece una bacca carnosa."],
  ),
  entry(
    "angiosperm",
    "Flowering plant",
    ["eudicot", "monocot", "gymnosperm"],
    ["Angiospermen", "Angiosperms", "Angiospermas", "Angiospermas", "Angiospermes", "Angiosperme"],
    ["Blütenpflanzen, deren Samen in einer Frucht liegen.", "Flowering plants, with seeds enclosed in a fruit.", "Plantas com flor, com sementes dentro de um fruto.", "Plantas con flor, con semillas dentro de un fruto.", "Plantes à fleurs, aux graines enfermées dans un fruit.", "Piante con fiore, con i semi chiusi in un frutto."],
    ["Angiospermen sind die Blütenpflanzen. Der Samen reift in einem Fruchtknoten heran, der zur Frucht wird.", "Angiosperms are the flowering plants. The seed ripens inside an ovary, which becomes the fruit.", "As angiospermas são as plantas com flor. A semente amadurece num ovário, que se torna o fruto.", "Las angiospermas son las plantas con flor. La semilla madura en un ovario, que se convierte en el fruto.", "Les angiospermes sont les plantes à fleurs. La graine mûrit dans un ovaire, qui devient le fruit.", "Le angiosperme sono le piante con fiore. Il seme matura in un ovario, che diventa il frutto."],
    ["Im Stammbaum stehen sie neben den Nacktsamern innerhalb der Samenpflanzen. Zwei große Linien sind Monokotylen und Eudikotylen.", "On the family tree they stand beside the gymnosperms within the seed plants. Two large lineages are the monocots and the eudicots.", "Na árvore genealógica ficam ao lado das gimnospermas, dentro das plantas com semente. Duas grandes linhas são as monocotiledóneas e as eudicotiledóneas.", "En el árbol genealógico quedan junto a las gimnospermas, dentro de las plantas con semilla. Dos linajes grandes son las monocotiledóneas y las eudicotiledóneas.", "Dans l’arbre généalogique elles sont à côté des gymnospermes, parmi les plantes à graines. Deux grandes lignées sont les monocotylédones et les eudicotylédones.", "Nell’albero genealogico stanno accanto alle gimnosperme, tra le piante a seme. Due grandi linee sono le monocotiledoni e le eudicotiledoni."],
    ["Die Myrtengewächse sind Angiospermen.", "The myrtle family belongs to the angiosperms.", "As mirtáceas são angiospermas.", "Las mirtáceas son angiospermas.", "Les Myrtacées sont des angiospermes.", "Le Mirtacee sono angiosperme."],
    ["Kiefer und Ginkgo sind keine Angiospermen, sondern Nacktsamer.", "Pine and ginkgo are not angiosperms; they are gymnosperms.", "O pinheiro e o ginkgo não são angiospermas, mas gimnospermas.", "El pino y el ginkgo no son angiospermas, sino gimnospermas.", "Le pin et le ginkgo ne sont pas des angiospermes, mais des gymnospermes.", "Il pino e il ginkgo non sono angiosperme, ma gimnosperme."],
  ),
  entry(
    "anther",
    "Anther",
    ["stamen", "pollen", "flower"],
    ["Anthere", "Anther", "Antera", "Antera", "Anthère", "Antera"],
    ["Pollensäcke am Staubblatt.", "The pollen sacs of a stamen.", "Sacos de pólen do estame.", "Sacos de polen del estambre.", "Sacs polliniques de l’étamine.", "Sacchi pollinici dello stame."],
    ["Die Anthere ist der obere Teil des Staubblatts. In ihr reift der Pollen.", "The anther is the upper part of the stamen. Pollen ripens inside it.", "A antera é a parte superior do estame. Nela amadurece o pólen.", "La antera es la parte superior del estambre. En ella madura el polen.", "L’anthère est la partie supérieure de l’étamine. Le pollen y mûrit.", "L’antera è la parte superiore dello stame. In essa matura il polline."],
    ["Sie öffnet sich zur Blütezeit und gibt den Pollen frei. Form und Öffnung helfen, Blütenfamilien zu unterscheiden.", "It opens at flowering and releases the pollen. Its shape and opening help to tell flower families apart.", "Abre-se na floração e liberta o pólen. A forma e a abertura ajudam a distinguir famílias de flores.", "Se abre en la floración y libera el polen. La forma y la abertura ayudan a distinguir familias de flores.", "Elle s’ouvre à la floraison et libère le pollen. La forme et l’ouverture aident à distinguer les familles de fleurs.", "Si apre alla fioritura e libera il polline. Forma e apertura aiutano a distinguere le famiglie di fiori."],
    ["Ein Staubblatt besteht aus Staubfaden und Anthere.", "A stamen consists of a filament and an anther.", "Um estame é formado por filete e antera.", "Un estambre consta de filamento y antera.", "Une étamine se compose d’un filet et d’une anthère.", "Uno stame è formato da filamento e antera."],
    ["Bei den Myrtengewächsen stehen zahlreiche Staubblätter in der Blüte.", "Myrtles have numerous stamens in the flower.", "Nas mirtáceas há numerosos estames na flor.", "En las mirtáceas hay numerosos estambres en la flor.", "Chez les Myrtacées, la fleur porte de nombreuses étamines.", "Nelle Mirtacee il fiore porta numerosi stami."],
  ),
  entry(
    "apomixis",
    "Apomixis",
    ["seed", "embryo", "species"],
    ["Apomixis", "Apomixis", "Apomixia", "Apomixis", "Apomixie", "Apomissia"],
    ["Samenbildung ohne Befruchtung.", "Seed formation without fertilisation.", "Formação de semente sem fecundação.", "Formación de semilla sin fecundación.", "Formation de graines sans fécondation.", "Formazione del seme senza fecondazione."],
    ["Apomixis ist die Bildung eines Samens ohne Verschmelzung von Eizelle und Spermazelle. Die Nachkommen gleichen der Mutterpflanze.", "Apomixis is the formation of a seed without the fusion of egg and sperm. The offspring match the mother plant.", "A apomixia é a formação de uma semente sem fusão de oosfera e gameta masculino. Os descendentes repetem a planta-mãe.", "La apomixis es la formación de una semilla sin fusión de ovocélula y gameto masculino. Los descendientes repiten la planta madre.", "L’apomixie est la formation d’une graine sans fusion de l’oosphère et du gamète mâle. Les descendants répètent la plante mère.", "L’apomissia è la formazione di un seme senza fusione di oosfera e gamete maschile. I discendenti ripetono la pianta madre."],
    ["Sie kommt in mehreren Blütenpflanzen-Linien vor und ist keine eigene Rangstufe. Im Kladogramm bleibt die Art trotzdem eine benannte Einheit.", "It occurs in several flowering-plant lineages and is not a rank of its own. On the cladogram the species remains a named unit.", "Ocorre em várias linhas de plantas com flor e não é uma categoria própria. No cladograma a espécie continua a ser uma unidade nomeada.", "Aparece en varios linajes de plantas con flor y no es un rango propio. En el cladograma la especie sigue siendo una unidad con nombre.", "Elle existe dans plusieurs lignées de plantes à fleurs et n’est pas un rang en soi. Sur le cladogramme l’espèce reste une unité nommée.", "Compare in diverse linee di piante con fiore e non è un rango a sé. Nel cladogramma la specie resta un’unità nominata."],
    ["Manche Zitrus- und Brombeerlinien bilden Samen apomiktisch.", "Some citrus and bramble lineages form seeds apomictically.", "Algumas linhagens de citrinos e de silvas formam sementes por apomixia.", "Algunos linajes de cítricos y de zarzas forman semillas por apomixis.", "Certaines lignées d’agrumes et de ronces forment des graines par apomixie.", "Alcune linee di agrumi e di rovi formano semi per apomissia."],
    ["Ein apomiktischer Same ist trotzdem ein Same, mit Embryo und Nährgewebe.", "An apomictic seed is still a seed, with an embryo and food tissue.", "Uma semente apomítica continua a ser uma semente, com embrião e tecido nutritivo.", "Una semilla apomíctica sigue siendo una semilla, con embrión y tejido nutritivo.", "Une graine apomictique reste une graine, avec un embryon et un tissu nourricier.", "Un seme apomittico resta un seme, con embrione e tessuto nutritivo."],
  ),
  entry(
    "species",
    "Species",
    ["genus", "scientific-name", "taxon"],
    ["Art", "Species", "Espécie", "Especie", "Espèce", "Specie"],
    ["Grundeinheit mit zweiteiligem Namen.", "The basic unit, named with two words.", "Unidade básica, com nome de duas palavras.", "Unidad básica, con nombre de dos palabras.", "Unité de base, nommée en deux mots.", "Unità di base, con nome di due parole."],
    ["Die Art ist die Rangstufe, deren Name aus Gattung und Artbeinamen besteht, etwa Eugenia uniflora.", "The species is the rank whose name is a genus plus a specific epithet, such as Eugenia uniflora.", "A espécie é a categoria cujo nome junta o género e o epíteto específico, como Eugenia uniflora.", "La especie es el rango cuyo nombre une el género y el epíteto específico, como Eugenia uniflora.", "L’espèce est le rang dont le nom joint le genre et l’épithète spécifique, comme Eugenia uniflora.", "La specie è il rango il cui nome unisce il genere e l’epiteto specifico, come Eugenia uniflora."],
    ["Im Kladogramm stehen die Arten an den Spitzen. Eine Art gehört immer zu genau einer Gattung.", "On the cladogram the species sit at the tips. A species always belongs to exactly one genus.", "No cladograma as espécies ficam nas pontas. Uma espécie pertence sempre a um só género.", "En el cladograma las especies están en las puntas. Una especie pertenece siempre a un solo género.", "Sur le cladogramme les espèces sont aux extrémités. Une espèce appartient toujours à un seul genre.", "Nel cladogramma le specie stanno alle punte. Una specie appartiene sempre a un solo genere."],
    ["Eugenia uniflora ist die Surinamkirsche.", "Eugenia uniflora is the Surinam cherry.", "Eugenia uniflora é a pitanga.", "Eugenia uniflora es la pitanga.", "Eugenia uniflora est la cerise de Cayenne.", "Eugenia uniflora è la pitanga."],
    ["Psidium guajava ist eine andere Art in einer anderen Gattung.", "Psidium guajava is another species in another genus.", "Psidium guajava é outra espécie, noutro género.", "Psidium guajava es otra especie, en otro género.", "Psidium guajava est une autre espèce, dans un autre genre.", "Psidium guajava è un’altra specie, in un altro genere."],
  ),
  entry(
    "branch",
    "Branch",
    ["clade", "cladogram", "sister"],
    ["Ast", "Branch", "Ramo", "Rama", "Rameau", "Ramo"],
    ["Abschnitt zwischen zwei Knoten im Stammbaum.", "The stretch between two nodes on the family tree.", "Troço entre dois nós na árvore genealógica.", "Tramo entre dos nudos del árbol genealógico.", "Segment entre deux nœuds de l’arbre généalogique.", "Tratto tra due nodi dell’albero genealogico."],
    ["Ein Ast verbindet zwei Verzweigungen oder eine Verzweigung mit einer Art. Er ist die gezeichnete Linie, nicht der holzige Zweig einer Krone.", "A branch joins two forks, or a fork and a species. It is the drawn line, not the woody shoot of a crown.", "Um ramo liga duas bifurcações, ou uma bifurcação e uma espécie. É a linha desenhada, não o galho lenhoso da copa.", "Una rama une dos bifurcaciones, o una bifurcación y una especie. Es la línea dibujada, no el brote leñoso de la copa.", "Un rameau relie deux fourches, ou une fourche et une espèce. C’est la ligne dessinée, non la pousse ligneuse du houppier.", "Un ramo unisce due biforcazioni, o una biforcazione e una specie. È la linea disegnata, non il germoglio legnoso della chioma."],
    ["Eingeklappte Äste fassen die Arten zusammen, die dahinter liegen. Die Verwandtschaft bleibt dieselbe.", "Collapsed branches gather the species that lie beyond them. The relationship stays the same.", "Ramos recolhidos reúnem as espécies que ficam para lá deles. O parentesco mantém-se.", "Las ramas plegadas reúnen las especies que quedan detrás. El parentesco no cambia.", "Les rameaux repliés rassemblent les espèces qui se trouvent au-delà. La parenté reste la même.", "I rami chiusi raccolgono le specie che stanno oltre. La parentela resta la stessa."],
    ["Der Ast der Myrtengewächse trägt unter anderem Eugenia, Plinia und Syzygium.", "The myrtle-family branch carries Eugenia, Plinia and Syzygium, among others.", "O ramo das mirtáceas inclui, entre outras, Eugenia, Plinia e Syzygium.", "La rama de las mirtáceas incluye, entre otras, Eugenia, Plinia y Syzygium.", "Le rameau des Myrtacées porte notamment Eugenia, Plinia et Syzygium.", "Il ramo delle Mirtacee porta tra le altre Eugenia, Plinia e Syzygium."],
    ["Ein Klick auf einen inneren Knoten klappt den Ast dahinter ein oder aus.", "A click on an internal node collapses or opens the branch beyond it.", "Um clique num nó interno recolhe ou abre o ramo que se segue.", "Un clic en un nudo interno pliega o abre la rama que sigue.", "Un clic sur un nœud interne replie ou ouvre le rameau qui suit.", "Un clic su un nodo interno chiude o apre il ramo che segue."],
  ),
  entry(
    "berry",
    "Berry (botany)",
    ["fruit", "pericarp", "drupe"],
    ["Beere", "Berry", "Baga", "Baya", "Baie", "Bacca"],
    ["Fleischige Frucht aus einem Fruchtknoten.", "A fleshy fruit from a single ovary.", "Fruto carnudo vindo de um só ovário.", "Fruto carnoso procedente de un solo ovario.", "Fruit charnu issu d’un seul ovaire.", "Frutto carnoso nato da un solo ovario."],
    ["Eine Beere ist eine fleischige Schließfrucht. Das Perikarp wird ganz oder großteils saftig, und die Samen liegen darin.", "A berry is a fleshy indehiscent fruit. The pericarp becomes wholly or largely juicy, and the seeds lie inside it.", "Uma baga é um fruto carnudo indeiscente. O pericarpo fica no todo ou em grande parte sumarento, e as sementes ficam dentro.", "Una baya es un fruto carnoso indehiscente. El pericarpio se vuelve total o mayormente jugoso, y las semillas quedan dentro.", "Une baie est un fruit charnu indéhiscent. Le péricarpe devient en tout ou en grande partie juteux, et les graines sont à l’intérieur.", "Una bacca è un frutto carnoso indeiscente. Il pericarpo diventa tutto o in gran parte succoso, e i semi stanno dentro."],
    ["Im Alltag heißen viele Früchte Beeren, die es botanisch nicht sind. Für das Kladogramm zählt der Bau aus dem Fruchtknoten.", "In everyday speech many fruits are called berries that are not berries botanically. For the cladogram, what counts is the structure that comes from the ovary.", "No dia a dia muitos frutos se chamam bagas sem o serem. Para o cladograma conta a estrutura que vem do ovário.", "En el habla cotidiana muchos frutos se llaman bayas sin serlo. Para el cladograma cuenta la estructura que viene del ovario.", "Dans la langue courante beaucoup de fruits sont dits baies sans en être. Pour le cladogramme, c’est la structure issue de l’ovaire qui compte.", "Nel parlare comune molti frutti si chiamano bacche senza esserlo. Per il cladogramma conta la struttura che viene dall’ovario."],
    ["Guave, Jaboticaba und Pitanga sind beerenartige Früchte der Myrtengewächse.", "Guava, jaboticaba and pitanga are berry-like fruits of the myrtle family.", "Goiaba, jabuticaba e pitanga são frutos baciformes das mirtáceas.", "Guayaba, jaboticaba y pitanga son frutos abayados de las mirtáceas.", "Goyave, jaboticaba et pitanga sont des fruits bacciformes des Myrtacées.", "Guava, jaboticaba e pitanga sono frutti baciformi delle Mirtacee."],
    ["Eine Steinfrucht hat einen harten inneren Stein, eine Beere nicht.", "A drupe has a hard inner stone; a berry does not.", "Uma drupa tem um caroço interno duro; a baga não.", "Una drupa tiene un hueso interno duro; la baya no.", "Une drupe a un noyau interne dur ; une baie non.", "Una drupa ha un nocciolo interno duro; la bacca no."],
  ),
  entry(
    "flower",
    "Flower",
    ["angiosperm", "stamen", "ovary"],
    ["Blüte", "Flower", "Flor", "Flor", "Fleur", "Fiore"],
    ["Kurzer Spross mit den Fortpflanzungsorganen der Blütenpflanzen.", "A short shoot bearing the reproductive organs of flowering plants.", "Caule curto com os órgãos reprodutores das plantas com flor.", "Tallo corto con los órganos reproductores de las plantas con flor.", "Pousse courte portant les organes reproducteurs des plantes à fleurs.", "Asse breve con gli organi riproduttivi delle piante con fiore."],
    ["Die Blüte trägt meist Kelch, Krone, Staubblätter und Fruchtblätter. Aus dem Fruchtknoten wird nach der Bestäubung die Frucht.", "A flower usually bears sepals, petals, stamens and carpels. After pollination the ovary becomes the fruit.", "A flor traz em geral sépalas, pétalas, estames e carpelos. Depois da polinização o ovário torna-se o fruto.", "La flor lleva en general sépalos, pétalos, estambres y carpelos. Tras la polinización el ovario se convierte en el fruto.", "La fleur porte en général des sépales, des pétales, des étamines et des carpelles. Après la pollinisation l’ovaire devient le fruit.", "Il fiore porta in genere sepali, petali, stami e carpelli. Dopo l’impollinazione l’ovario diventa il frutto."],
    ["Blüten gibt es nur bei den Angiospermen. Nacktsamer haben Zapfen oder andere Strukturen, keine Blüte in diesem Sinn.", "Flowers exist only in the angiosperms. Gymnosperms have cones or other structures, not a flower in this sense.", "Flores só existem nas angiospermas. As gimnospermas têm cones ou outras estruturas, não uma flor neste sentido.", "Las flores solo existen en las angiospermas. Las gimnospermas tienen conos u otras estructuras, no una flor en este sentido.", "Les fleurs n’existent que chez les angiospermes. Les gymnospermes ont des cônes ou d’autres structures, pas une fleur en ce sens.", "I fiori esistono solo nelle angiosperme. Le gimnosperme hanno coni o altre strutture, non un fiore in questo senso."],
    ["Die Myrtenblüte fällt durch den Kranz vieler Staubblätter auf.", "The myrtle flower is marked by a ring of many stamens.", "A flor das mirtáceas destaca-se pelo anel de muitos estames.", "La flor de las mirtáceas destaca por el anillo de muchos estambres.", "La fleur des Myrtacées se reconnaît à l’anneau de nombreuses étamines.", "Il fiore delle Mirtacee si riconosce per l’anello di molti stami."],
    ["Cauliflorie heißt, dass die Blüten am Stamm sitzen, wie bei der Jaboticaba.", "Cauliflory means the flowers sit on the trunk, as in jaboticaba.", "Caulifloria significa que as flores nascem no tronco, como na jabuticaba.", "Caulifloria significa que las flores nacen en el tronco, como en la jaboticaba.", "La cauliflorie signifie que les fleurs naissent sur le tronc, comme chez le jaboticaba.", "Caulifloria significa che i fiori nascono sul tronco, come nel jaboticaba."],
  ),
  entry(
    "bract",
    "Bract",
    ["flower", "inflorescence", "leaf"],
    ["Braktee", "Bract", "Bráctea", "Bráctea", "Bractée", "Brattea"],
    ["Hochblatt in der Nähe einer Blüte.", "A leaf-like organ close to a flower.", "Órgão foliáceo junto de uma flor.", "Órgano foliáceo junto a una flor.", "Organe foliacé proche d’une fleur.", "Organo fogliaceo vicino a un fiore."],
    ["Eine Braktee ist ein umgebildetes Blatt am Blütenstand. Sie kann schützen, färben oder unscheinbar bleiben.", "A bract is a modified leaf on an inflorescence. It may protect, add colour, or stay inconspicuous.", "Uma bráctea é uma folha modificada na inflorescência. Pode proteger, colorir ou ficar discreta.", "Una bráctea es una hoja modificada en la inflorescencia. Puede proteger, colorear o quedar discreta.", "Une bractée est une feuille modifiée sur l’inflorescence. Elle peut protéger, colorer ou rester discrète.", "Una brattea è una foglia modificata sull’infiorescenza. Può proteggere, colorare o restare discreta."],
    ["Sie ist kein Kronblatt. Im Stammbaum hilft sie, Blütenstände zu beschreiben, nicht aber die große Verwandtschaft zu ziehen.", "It is not a petal. On the family tree it helps to describe inflorescences; it does not by itself draw the deep relationship.", "Não é uma pétala. Na árvore genealógica ajuda a descrever inflorescências; sozinha não traça o parentesco profundo.", "No es un pétalo. En el árbol genealógico ayuda a describir inflorescencias; por sí sola no traza el parentesco profundo.", "Ce n’est pas un pétale. Dans l’arbre généalogique elle aide à décrire les inflorescences ; elle ne trace pas à elle seule la parenté profonde.", "Non è un petalo. Nell’albero genealogico aiuta a descrivere le infiorescenze; da sola non traccia la parentela profonda."],
    ["Die bunten Hüllen mancher Blütenstände sind Brakteen.", "The colourful wrappers of some flower heads are bracts.", "Os invólucros coloridos de algumas inflorescências são brácteas.", "Las envolturas de color de algunas inflorescencias son brácteas.", "Les enveloppes colorées de certaines inflorescences sont des bractées.", "Gli involucri colorati di alcune infiorescenze sono brattee."],
    ["Kelchblätter sitzen an der einzelnen Blüte, Brakteen am Blütenstand.", "Sepals sit on the single flower; bracts sit on the inflorescence.", "As sépalas ficam na flor isolada; as brácteas, na inflorescência.", "Los sépalos están en la flor aislada; las brácteas, en la inflorescencia.", "Les sépales sont sur la fleur isolée ; les bractées, sur l’inflorescence.", "I sepali stanno sul fiore singolo; le brattee, sull’infiorescenza."],
  ),
  entry(
    "cauliflory",
    "Cauliflory",
    ["flower", "fruit", "inflorescence"],
    ["Cauliflorie", "Cauliflory", "Caulifloria", "Caulifloria", "Cauliflorie", "Caulifloria"],
    ["Blüten und Früchte am Stamm oder an alten Ästen.", "Flowers and fruits on the trunk or on old limbs.", "Flores e frutos no tronco ou em ramos velhos.", "Flores y frutos en el tronco o en ramas viejas.", "Fleurs et fruits sur le tronc ou sur de vieux rameaux.", "Fiori e frutti sul tronco o su rami vecchi."],
    ["Cauliflorie bedeutet, dass Blüten aus dem Stamm oder aus älterem Holz sprießen und nicht nur an den diesjährigen Triebspitzen.", "Cauliflory means that flowers spring from the trunk or from older wood, not only from the tips of the current year’s shoots.", "Caulifloria significa que as flores nascem do tronco ou de madeira mais velha, e não só das pontas dos rebentos do ano.", "Caulifloria significa que las flores brotan del tronco o de madera más vieja, y no solo de las puntas de los brotes del año.", "La cauliflorie signifie que les fleurs naissent du tronc ou du vieux bois, et non seulement à l’extrémité des pousses de l’année.", "Caulifloria significa che i fiori nascono dal tronco o dal legno vecchio, e non solo all’apice dei getti dell’anno."],
    ["Sie ist eine Wuchsform der Blüte, kein Verwandtschaftsmerkmal für sich. Im Kladogramm erklärt sie, warum manche Früchte direkt am Stamm hängen.", "It is a flowering habit, not a relationship on its own. On the cladogram it explains why some fruits hang directly from the trunk.", "É um hábito de floração, não um parentesco por si. No cladograma explica porque alguns frutos pendem directamente do tronco.", "Es un hábito de floración, no un parentesco por sí mismo. En el cladograma explica por qué algunos frutos cuelgan directamente del tronco.", "C’est un port de floraison, non une parenté en soi. Sur le cladogramme elle explique pourquoi certains fruits pendent directement du tronc.", "È un portamento di fioritura, non una parentela di per sé. Nel cladogramma spiega perché alcuni frutti pendono direttamente dal tronco."],
    ["Die Jaboticaba, Plinia cauliflora, blüht am Stamm.", "Jaboticaba, Plinia cauliflora, flowers on the trunk.", "A jabuticaba, Plinia cauliflora, floresce no tronco.", "La jaboticaba, Plinia cauliflora, florece en el tronco.", "Le jaboticaba, Plinia cauliflora, fleurit sur le tronc.", "Il jaboticaba, Plinia cauliflora, fiorisce sul tronco."],
    ["Der Kakaobaum ist ein weiteres bekanntes Beispiel außerhalb der Myrtengewächse.", "The cacao tree is another familiar example outside the myrtle family.", "O cacaueiro é outro exemplo conhecido fora das mirtáceas.", "El cacao es otro ejemplo conocido fuera de las mirtáceas.", "Le cacaoyer est un autre exemple connu en dehors des Myrtacées.", "L’albero del cacao è un altro esempio noto fuori dalle Mirtacee."],
  ),
  entry(
    "cuticle",
    "Plant cuticle",
    ["leaf", "xerophyte", "stoma"],
    ["Cuticula", "Cuticle", "Cutícula", "Cutícula", "Cuticule", "Cuticola"],
    ["Wachshaut auf der Oberhaut der Pflanze.", "The waxy skin on a plant’s epidermis.", "Película cerosa sobre a epiderme da planta.", "Película cérea sobre la epidermis de la planta.", "Pellicule cireuse sur l’épiderme de la plante.", "Pellicola cerosa sull’epidermide della pianta."],
    ["Die Cuticula ist eine wachsartige Schicht auf der Epidermis. Sie bremst das Verdunsten von Wasser.", "The cuticle is a waxy layer on the epidermis. It slows the loss of water.", "A cutícula é uma camada cerosa sobre a epiderme. Trava a perda de água.", "La cutícula es una capa cérea sobre la epidermis. Frena la pérdida de agua.", "La cuticule est une couche cireuse sur l’épiderme. Elle freine la perte d’eau.", "La cuticola è uno strato ceroso sull’epidermide. Frena la perdita d’acqua."],
    ["Gasaustausch läuft vor allem über die Spaltöffnungen, nicht durch die Cuticula. Trockenheitsangepasste Pflanzen haben oft eine dicke Schicht.", "Gas exchange runs mainly through the stomata, not through the cuticle. Plants of dry places often have a thick layer.", "A troca de gases faz-se sobretudo pelos estomas, não pela cutícula. Plantas de sítios secos têm muitas vezes uma camada espessa.", "El intercambio de gases ocurre sobre todo por los estomas, no por la cutícula. Las plantas de sitios secos suelen tener una capa gruesa.", "Les échanges gazeux passent surtout par les stomates, non par la cuticule. Les plantes des lieux secs ont souvent une couche épaisse.", "Lo scambio di gas passa soprattutto dagli stomi, non dalla cuticola. Le piante dei luoghi secchi hanno spesso uno strato spesso."],
    ["Ein Xerophyt schützt sich oft mit einer dicken Cuticula.", "A xerophyte is often protected by a thick cuticle.", "Um xerófito protege-se muitas vezes com uma cutícula espessa.", "Un xerófito se protege a menudo con una cutícula gruesa.", "Un xérophyte se protège souvent par une cuticule épaisse.", "Uno xerofita si protegge spesso con una cuticola spessa."],
    ["Die Cuticula ist kein Gewebe wie Xylem oder Phloem.", "The cuticle is not a tissue like xylem or phloem.", "A cutícula não é um tecido como o xilema ou o floema.", "La cutícula no es un tejido como el xilema o el floema.", "La cuticule n’est pas un tissu comme le xylème ou le phloème.", "La cuticola non è un tessuto come lo xilema o il floema."],
  ),
  entry(
    "darwin-core",
    "Darwin Core",
    ["taxon", "scientific-name", "synonym"],
    ["Darwin Core", "Darwin Core", "Darwin Core", "Darwin Core", "Darwin Core", "Darwin Core"],
    ["Schema für taxonomische Angaben.", "A schema for taxonomic records.", "Esquema para dados taxonómicos.", "Esquema para datos taxonómicos.", "Schéma pour des données taxonomiques.", "Schema per dati tassonomici."],
    ["Darwin Core ist ein verbreitetes Felderschema für Artennamen: wissenschaftlicher Name, Autorenschaft, Status und eine Kennung.", "Darwin Core is a widely used set of fields for species names: scientific name, authorship, status and an identifier.", "Darwin Core é um conjunto muito usado de campos para nomes de espécies: nome científico, autoria, estado e um identificador.", "Darwin Core es un conjunto muy usado de campos para nombres de especies: nombre científico, autoría, estado y un identificador.", "Darwin Core est un ensemble très utilisé de champs pour les noms d’espèces : nom scientifique, autorité, statut et un identifiant.", "Darwin Core è un insieme molto usato di campi per i nomi delle specie: nome scientifico, autorità, stato e un identificatore."],
    ["Im Kladogramm liegen diese Felder einklappbar in der Übersicht eines Taxons. Sie ändern die Zeichnung des Baums nicht.", "On the cladogram these fields sit, collapsible, in a taxon’s overview. They do not change the drawing of the tree.", "No cladograma estes campos ficam, recolhíveis, na ficha de um táxon. Não mudam o desenho da árvore.", "En el cladograma estos campos están, plegables, en la ficha de un taxón. No cambian el dibujo del árbol.", "Sur le cladogramme ces champs sont, repliables, dans la fiche d’un taxon. Ils ne changent pas le dessin de l’arbre.", "Nel cladogramma questi campi stanno, richiudibili, nella scheda di un taxon. Non cambiano il disegno dell’albero."],
    ["Ein Eintrag nennt zum Beispiel den wissenschaftlichen Namen und den taxonomischen Status.", "An entry names, for example, the scientific name and the taxonomic status.", "Um registo indica, por exemplo, o nome científico e o estado taxonómico.", "Un registro indica, por ejemplo, el nombre científico y el estado taxonómico.", "Une notice indique par exemple le nom scientifique et le statut taxonomique.", "Una scheda indica per esempio il nome scientifico e lo stato tassonomico."],
    ["Ein Synonym kann im selben Schema als abweichender Name stehen.", "A synonym can sit in the same schema as an alternate name.", "Um sinónimo pode figurar no mesmo esquema como nome alternativo.", "Un sinónimo puede figurar en el mismo esquema como nombre alternativo.", "Un synonyme peut figurer dans le même schéma comme nom alternatif.", "Un sinonimo può figurare nello stesso schema come nome alternativo."],
  ),
  entry(
    "drupe",
    "Drupe",
    ["fruit", "berry", "pericarp"],
    ["Steinfrucht", "Drupe", "Drupa", "Drupa", "Drupe", "Drupa"],
    ["Fleischige Frucht mit hartem innerem Stein.", "A fleshy fruit with a hard inner stone.", "Fruto carnudo com um caroço interno duro.", "Fruto carnoso con un hueso interno duro.", "Fruit charnu avec un noyau interne dur.", "Frutto carnoso con un nocciolo interno duro."],
    ["Eine Steinfrucht hat ein fleischiges äußeres Perikarp und ein verholztes Endokarp um den Samen.", "A drupe has a fleshy outer pericarp and a woody endocarp around the seed.", "Uma drupa tem um pericarpo externo carnudo e um endocarpo lenhoso à volta da semente.", "Una drupa tiene un pericarpio externo carnoso y un endocarpo leñoso alrededor de la semilla.", "Une drupe a un péricarpe externe charnu et un endocarpe ligneux autour de la graine.", "Una drupa ha un pericarpo esterno carnoso e un endocarpo legnoso intorno al seme."],
    ["Sie entsteht wie die Beere aus dem Fruchtknoten, doch die innerste Schicht wird steinhart.", "Like a berry it comes from the ovary, but the innermost layer becomes stone-hard.", "Como a baga, vem do ovário, mas a camada mais interna fica dura como pedra.", "Como la baya, procede del ovario, pero la capa más interna se vuelve dura como piedra.", "Comme la baie, elle vient de l’ovaire, mais la couche la plus interne devient dure comme la pierre.", "Come la bacca, viene dall’ovario, ma lo strato più interno diventa duro come pietra."],
    ["Kirsche, Olive und Mango sind Steinfrüchte.", "Cherry, olive and mango are drupes.", "Cereja, azeitona e manga são drupas.", "Cereza, aceituna y mango son drupas.", "Cerise, olive et mangue sont des drupes.", "Ciliegia, oliva e mango sono drupe."],
    ["Die Pitanga ist dagegen beerenartig und ohne einzelnen harten Stein.", "Pitanga, by contrast, is berry-like and has no single hard stone.", "A pitanga, pelo contrário, é baciforme e não tem um só caroço duro.", "La pitanga, en cambio, es abayada y no tiene un solo hueso duro.", "La pitanga, au contraire, est bacciforme et n’a pas un seul noyau dur.", "La pitanga, invece, è baciforme e non ha un solo nocciolo duro."],
  ),
  entry(
    "scion",
    "Scion (botany)",
    ["grafting", "rootstock", "cambium"],
    ["Edelreis", "Scion", "Garfo", "Púa", "Greffon", "Marza"],
    ["Der aufgesetzte Trieb bei der Veredelung.", "The shoot placed on top in a graft.", "O rebento colocado por cima na enxertia.", "El brote colocado encima en el injerto.", "La pousse placée au-dessus dans une greffe.", "Il germoglio posto sopra nell’innesto."],
    ["Das Edelreis ist der Trieb der Sorte, deren Krone und Früchte man haben möchte. Es wird auf die Unterlage gesetzt.", "The scion is the shoot of the variety whose crown and fruit are wanted. It is set onto the rootstock.", "O garfo é o rebento da variedade cuja copa e cujos frutos se querem. É colocado no porta-enxerto.", "La púa es el brote de la variedad cuya copa y cuyos frutos se buscan. Se coloca sobre el portainjerto.", "Le greffon est la pousse de la variété dont on veut le houppier et les fruits. Il est posé sur le porte-greffe.", "La marza è il germoglio della varietà di cui si vogliono chioma e frutti. Si pone sul portainnesto."],
    ["Beide Teile verwachsen am Kambium. Das Edelreis bringt die Sorte, die Unterlage bringt die Wurzel.", "The two parts join at the cambium. The scion supplies the variety; the rootstock supplies the root.", "As duas partes unem-se no câmbio. O garfo traz a variedade; o porta-enxerto traz a raiz.", "Las dos partes se unen en el cambium. La púa aporta la variedad; el portainjerto aporta la raíz.", "Les deux parties s’unissent au cambium. Le greffon apporte la variété ; le porte-greffe apporte la racine.", "Le due parti si uniscono nel cambio. La marza porta la varietà; il portainnesto porta la radice."],
    ["Ein Reis von Psidium guajava kann auf eine geeignete Unterlage gesetzt werden.", "A shoot of Psidium guajava can be set on a suitable rootstock.", "Um garfo de Psidium guajava pode ser colocado num porta-enxerto adequado.", "Una púa de Psidium guajava puede colocarse sobre un portainjerto adecuado.", "Un greffon de Psidium guajava peut être posé sur un porte-greffe convenable.", "Una marza di Psidium guajava può essere posta su un portainnesto adatto."],
    ["Die Angaben im Kladogramm sind Beispiele zur Verwandtschaft, keine Anleitung für den Schnitt.", "The notes on the cladogram are examples of relationship, not instructions for the cut.", "As notas no cladograma são exemplos de parentesco, não instruções de corte.", "Las notas del cladograma son ejemplos de parentesco, no instrucciones de corte.", "Les notes du cladogramme sont des exemples de parenté, non un mode d’emploi de la coupe.", "Le note del cladogramma sono esempi di parentela, non istruzioni di taglio."],
  ),
  entry(
    "embryo",
    "Embryo",
    ["seed", "endosperm", "cotyledon"],
    ["Embryo", "Embryo", "Embrião", "Embrión", "Embryon", "Embrione"],
    ["Die junge Pflanze im Samen.", "The young plant inside the seed.", "A planta jovem dentro da semente.", "La planta joven dentro de la semilla.", "La jeune plante dans la graine.", "La giovane pianta nel seme."],
    ["Der Embryo ist die bereits angelegte neue Pflanze im Samen, mit Keimblättern, Sprossanlage und Wurzelanlage.", "The embryo is the new plant already formed in the seed, with cotyledons, a shoot tip and a root tip.", "O embrião é a nova planta já formada na semente, com cotilédones, ápice caulinar e ápice radicular.", "El embrión es la nueva planta ya formada en la semilla, con cotiledones, ápice del tallo y ápice de la raíz.", "L’embryon est la nouvelle plante déjà formée dans la graine, avec des cotylédons, un apex de tige et un apex de racine.", "L’embrione è la nuova pianta già formata nel seme, con cotiledoni, apice del fusto e apice della radice."],
    ["Das Endosperm oder ein anderes Nährgewebe versorgt ihn, bis das Keimblatt oder das erste Blatt die Versorgung übernimmt.", "The endosperm, or another food tissue, feeds it until the cotyledon or the first leaf takes over.", "O endosperma, ou outro tecido nutritivo, alimenta-o até o cotilédone ou a primeira folha assumirem.", "El endospermo, u otro tejido nutritivo, lo alimenta hasta que el cotiledón o la primera hoja toman el relevo.", "L’endosperme, ou un autre tissu nourricier, le nourrit jusqu’à ce que le cotylédon ou la première feuille prenne le relais.", "L’endosperma, o un altro tessuto nutritivo, lo nutre finché il cotiledone o la prima foglia non subentrano."],
    ["Im Samen der Blütenpflanzen liegt der Embryo neben oder im Endosperm.", "In a flowering-plant seed the embryo lies beside or inside the endosperm.", "Na semente das plantas com flor o embrião fica ao lado ou dentro do endosperma.", "En la semilla de las plantas con flor el embrión queda junto al endospermo o dentro de él.", "Dans la graine des plantes à fleurs l’embryon est à côté de l’endosperme ou dedans.", "Nel seme delle piante con fiore l’embrione sta accanto all’endosperma o dentro di esso."],
    ["Monokotylen haben ein Keimblatt am Embryo, Eudikotylen zwei.", "Monocots have one cotyledon on the embryo, eudicots two.", "As monocotiledóneas têm um cotilédone no embrião, as eudicotiledóneas dois.", "Las monocotiledóneas tienen un cotiledón en el embrión, las eudicotiledóneas dos.", "Les monocotylédones ont un cotylédon sur l’embryon, les eudicotylédones deux.", "Le monocotiledoni hanno un cotiledone sull’embrione, le eudicotiledoni due."],
  ),
  entry(
    "endosperm",
    "Endosperm",
    ["seed", "embryo", "angiosperm"],
    ["Endosperm", "Endosperm", "Endosperma", "Endospermo", "Endosperme", "Endosperma"],
    ["Nährgewebe im Samen der Blütenpflanzen.", "The food tissue in a flowering-plant seed.", "Tecido nutritivo na semente das plantas com flor.", "Tejido nutritivo en la semilla de las plantas con flor.", "Tissu nourricier dans la graine des plantes à fleurs.", "Tessuto nutritivo nel seme delle piante con fiore."],
    ["Das Endosperm ist das Nährgewebe, das bei den Angiospermen nach der doppelten Befruchtung entsteht und den Embryo versorgt.", "The endosperm is the food tissue that, in angiosperms, forms after double fertilisation and feeds the embryo.", "O endosperma é o tecido nutritivo que, nas angiospermas, se forma após a dupla fecundação e alimenta o embrião.", "El endospermo es el tejido nutritivo que, en las angiospermas, se forma tras la doble fecundación y alimenta al embrión.", "L’endosperme est le tissu nourricier qui, chez les angiospermes, se forme après la double fécondation et nourrit l’embryon.", "L’endosperma è il tessuto nutritivo che, nelle angiosperme, si forma dopo la doppia fecondazione e nutre l’embrione."],
    ["Es ist ein Merkmal der Blütenpflanzen. Das Nährgewebe der Nacktsamer entsteht anders und heißt nicht Endosperm.", "It is a feature of the flowering plants. The food tissue of the gymnosperms arises differently and is not called endosperm.", "É uma característica das plantas com flor. O tecido nutritivo das gimnospermas forma-se de outro modo e não se chama endosperma.", "Es un rasgo de las plantas con flor. El tejido nutritivo de las gimnospermas se forma de otro modo y no se llama endospermo.", "C’est un trait des plantes à fleurs. Le tissu nourricier des gymnospermes se forme autrement et ne s’appelle pas endosperme.", "È un tratto delle piante con fiore. Il tessuto nutritivo delle gimnosperme si forma in altro modo e non si chiama endosperma."],
    ["Im Getreidekorn ist das Endosperm der mehlige Vorrat.", "In a cereal grain the endosperm is the starchy store.", "No grão de cereal o endosperma é a reserva farinhenta.", "En el grano de cereal el endospermo es la reserva harinosa.", "Dans un grain de céréale l’endosperme est la réserve farineuse.", "Nella cariosside il endosperma è la riserva farinosa."],
    ["Bei manchen Samen wird das Endosperm vom Embryo schon vor der Reife aufgebraucht.", "In some seeds the embryo uses up the endosperm before the seed is ripe.", "Nalgumas sementes o embrião consome o endosperma antes da maturação.", "En algunas semillas el embrión consume el endospermo antes de la madurez.", "Dans certaines graines l’embryon épuise l’endosperme avant la maturité.", "In alcuni semi l’embrione consuma l’endosperma prima della maturità."],
  ),
  entry(
    "epiphyte",
    "Epiphyte",
    ["habit", "xerophyte", "monocot"],
    ["Epiphyt", "Epiphyte", "Epífita", "Epífita", "Épiphyte", "Epifita"],
    ["Pflanze, die auf einer anderen wächst, ohne deren Saft zu zapfen.", "A plant that grows on another without tapping its sap.", "Planta que cresce sobre outra sem lhe sugar a seiva.", "Planta que crece sobre otra sin chuparle la savia.", "Plante qui pousse sur une autre sans en puiser la sève.", "Pianta che cresce su un’altra senza succhiarne la linfa."],
    ["Ein Epiphyt sitzt auf einem Träger, oft einem Baum, und holt Wasser und Nährstoffe aus Regen, Staub und Humus in den Astgabeln.", "An epiphyte sits on a support, often a tree, and takes water and nutrients from rain, dust and the humus in branch forks.", "Um epífito vive sobre um suporte, muitas vezes uma árvore, e tira água e nutrientes da chuva, do pó e do húmus nas forquilhas.", "Un epífito vive sobre un soporte, a menudo un árbol, y toma agua y nutrientes de la lluvia, del polvo y del humus en las horquillas.", "Un épiphyte vit sur un support, souvent un arbre, et prend eau et nutriments dans la pluie, la poussière et l’humus des fourches.", "Un epifita vive su un supporto, spesso un albero, e prende acqua e nutrienti da pioggia, polvere e humus nelle forcelle."],
    ["Er ist kein Schmarotzer. Im Kladogramm ist das ein Lebensort, keine eigene Klade: viele Orchideen auf dem Monokotylen-Ast leben so.", "It is not a parasite. On the cladogram this is a way of living, not a clade of its own: many orchids on the monocot branch live this way.", "Não é um parasita. No cladograma é um modo de vida, não um clado próprio: muitas orquídeas no ramo das monocotiledóneas vivem assim.", "No es un parásito. En el cladograma es un modo de vida, no un clado propio: muchas orquídeas en la rama de las monocotiledóneas viven así.", "Ce n’est pas un parasite. Sur le cladogramme c’est un mode de vie, non un clade propre : beaucoup d’orchidées sur le rameau des monocotylédones vivent ainsi.", "Non è un parassita. Nel cladogramma è un modo di vita, non un clade proprio: molte orchidee sul ramo delle monocotiledoni vivono così."],
    ["Viele tropische Orchideen sind Epiphyten.", "Many tropical orchids are epiphytes.", "Muitas orquídeas tropicais são epífitas.", "Muchas orquídeas tropicales son epífitas.", "Beaucoup d’orchidées tropicales sont des épiphytes.", "Molte orchidee tropicali sono epifite."],
    ["Ein Xerophyt ist an Trockenheit angepasst und muss nicht auf einem Baum sitzen.", "A xerophyte is adapted to drought and need not sit in a tree.", "Um xerófito está adaptado à seca e não precisa de viver numa árvore.", "Un xerófito está adaptado a la sequía y no tiene que vivir en un árbol.", "Un xérophyte est adapté à la sécheresse et n’a pas à vivre dans un arbre.", "Uno xerofita è adattato alla siccità e non deve vivere su un albero."],
  ),
  entry(
    "eudicot",
    "Eudicots",
    ["angiosperm", "monocot", "family"],
    ["Eudikotylen", "Eudicots", "Eudicotiledóneas", "Eudicotiledóneas", "Eudicotylédones", "Eudicotiledoni"],
    ["Große Klade der Blütenpflanzen mit meist zwei Keimblättern.", "A large clade of flowering plants, usually with two cotyledons.", "Grande clado de plantas com flor, em geral com dois cotilédones.", "Gran clado de plantas con flor, en general con dos cotiledones.", "Grand clade de plantes à fleurs, en général à deux cotylédons.", "Grande clade di piante con fiore, in genere con due cotiledoni."],
    ["Eudikotylen sind die Klade der Blütenpflanzen, deren Pollen meist drei Keimfalten hat. Viele haben zwei Keimblätter und netzadrige Blätter.", "Eudicots are the clade of flowering plants whose pollen usually has three germination furrows. Many have two cotyledons and net-veined leaves.", "As eudicotiledóneas são o clado das plantas com flor cujo pólen tem em geral três sulcos. Muitas têm dois cotilédones e folhas com nervuras em rede.", "Las eudicotiledóneas son el clado de plantas con flor cuyo polen tiene en general tres surcos. Muchas tienen dos cotiledones y hojas con nervios en red.", "Les eudicotylédones sont le clade des plantes à fleurs dont le pollen a en général trois sillons. Beaucoup ont deux cotylédons et des feuilles à nervation réticulée.", "Le eudicotiledoni sono il clade delle piante con fiore il cui polline ha in genere tre solchi. Molte hanno due cotiledoni e foglie a nervatura reticolata."],
    ["Sie stehen im Stammbaum neben den Monokotylen. Rosengewächse, Lippenblütler und Myrtengewächse gehören hierher.", "On the family tree they stand beside the monocots. The rose family, the mint family and the myrtle family belong here.", "Na árvore genealógica ficam ao lado das monocotiledóneas. Rosáceas, lamiáceas e mirtáceas pertencem aqui.", "En el árbol genealógico quedan junto a las monocotiledóneas. Rosáceas, lamiáceas y mirtáceas pertenecen aquí.", "Dans l’arbre généalogique elles sont à côté des monocotylédones. Rosacées, Lamiacées et Myrtacées en font partie.", "Nell’albero genealogico stanno accanto alle monocotiledoni. Rosacee, Lamiacee e Mirtacee appartengono qui."],
    ["Myrtaceae ist eine eudikotyle Familie.", "Myrtaceae is a eudicot family.", "Myrtaceae é uma família eudicotiledónea.", "Myrtaceae es una familia eudicotiledónea.", "Les Myrtaceae sont une famille eudicotylédone.", "Le Myrtaceae sono una famiglia eudicotiledone."],
    ["Gräser und Orchideen liegen auf dem anderen Ast, bei den Monokotylen.", "Grasses and orchids lie on the other branch, with the monocots.", "Gramíneas e orquídeas ficam no outro ramo, nas monocotiledóneas.", "Gramíneas y orquídeas están en la otra rama, en las monocotiledóneas.", "Graminées et orchidées sont sur l’autre rameau, chez les monocotylédones.", "Graminacee e orchidee stanno sull’altro ramo, nelle monocotiledoni."],
  ),
  entry(
    "family",
    "Family (biology)",
    ["order", "genus", "taxon"],
    ["Familie", "Family", "Família", "Familia", "Famille", "Famiglia"],
    ["Rang zwischen Ordnung und Gattung.", "The rank between order and genus.", "Categoria entre a ordem e o género.", "Rango entre el orden y el género.", "Rang entre l’ordre et le genre.", "Rango tra l’ordine e il genere."],
    ["Die Familie fasst verwandte Gattungen. Ihr wissenschaftlicher Name endet bei Pflanzen meist auf -aceae.", "A family gathers related genera. In plants its scientific name usually ends in -aceae.", "A família reúne géneros aparentados. Nas plantas o nome científico termina em geral em -aceae.", "La familia reúne géneros emparentados. En las plantas el nombre científico termina en general en -aceae.", "La famille réunit des genres apparentés. Chez les plantes le nom scientifique se termine en général par -aceae.", "La famiglia riunisce generi affini. Nelle piante il nome scientifico termina in genere in -aceae."],
    ["Im Kladogramm ist Myrtaceae die Familie, um die sich Eugenia, Psidium, Plinia und Syzygium scharen. Darüber liegt die Ordnung Myrtales.", "On the cladogram Myrtaceae is the family around which Eugenia, Psidium, Plinia and Syzygium gather. Above it lies the order Myrtales.", "No cladograma Myrtaceae é a família em torno da qual se reúnem Eugenia, Psidium, Plinia e Syzygium. Acima fica a ordem Myrtales.", "En el cladograma Myrtaceae es la familia en torno a la cual se reúnen Eugenia, Psidium, Plinia y Syzygium. Por encima está el orden Myrtales.", "Sur le cladogramme Myrtaceae est la famille autour de laquelle se réunissent Eugenia, Psidium, Plinia et Syzygium. Au-dessus se trouve l’ordre des Myrtales.", "Nel cladogramma Myrtaceae è la famiglia attorno a cui si riuniscono Eugenia, Psidium, Plinia e Syzygium. Sopra sta l’ordine Myrtales."],
    ["Myrtaceae ist die Familie der Myrtengewächse.", "Myrtaceae is the myrtle family.", "Myrtaceae é a família das mirtáceas.", "Myrtaceae es la familia de las mirtáceas.", "Les Myrtaceae sont la famille des myrtes.", "Le Myrtaceae sono la famiglia delle mirtacee."],
    ["Rosaceae, die Rosengewächse, ist eine andere Familie auf einem benachbarten Ast.", "Rosaceae, the rose family, is another family on a neighbouring branch.", "Rosaceae, as rosáceas, é outra família num ramo vizinho.", "Rosaceae, las rosáceas, es otra familia en una rama vecina.", "Les Rosaceae, les rosacées, sont une autre famille sur un rameau voisin.", "Le Rosaceae, le rosacee, sono un’altra famiglia su un ramo vicino."],
  ),
  entry(
    "fruit",
    "Fruit",
    ["ovary", "seed", "berry"],
    ["Frucht", "Fruit", "Fruto", "Fruto", "Fruit", "Frutto"],
    ["Die reife Struktur, die den Samen umschließt.", "The ripe structure that encloses the seed.", "A estrutura madura que envolve a semente.", "La estructura madura que envuelve la semilla.", "La structure mûre qui enferme la graine.", "La struttura matura che racchiude il seme."],
    ["Die Frucht entsteht bei den Blütenpflanzen aus dem Fruchtknoten, oft unter Beteiligung weiterer Blütenteile. Sie schützt und verbreitet den Samen.", "In flowering plants the fruit develops from the ovary, often with other floral parts taking part. It protects the seed and helps to spread it.", "Nas plantas com flor o fruto desenvolve-se a partir do ovário, muitas vezes com outras peças florais. Protege a semente e ajuda a dispersá-la.", "En las plantas con flor el fruto se desarrolla a partir del ovario, a menudo con otras piezas florales. Protege la semilla y ayuda a dispersarla.", "Chez les plantes à fleurs le fruit se développe à partir de l’ovaire, souvent avec d’autres pièces florales. Il protège la graine et aide à la disperser.", "Nelle piante con fiore il frutto si sviluppa dall’ovario, spesso con altre parti del fiore. Protegge il seme e aiuta a disperderlo."],
    ["Nacktsamer haben Samen, aber keine Frucht in diesem Sinn. Im Kladogramm erklärt das den Unterschied zwischen Kiefer und Myrte.", "Gymnosperms have seeds but no fruit in this sense. On the cladogram that explains the difference between a pine and a myrtle.", "As gimnospermas têm sementes, mas não um fruto neste sentido. No cladograma isso explica a diferença entre um pinheiro e uma mirta.", "Las gimnospermas tienen semillas, pero no un fruto en este sentido. En el cladograma eso explica la diferencia entre un pino y un mirto.", "Les gymnospermes ont des graines, mais pas de fruit en ce sens. Sur le cladogramme cela explique la différence entre un pin et un myrte.", "Le gimnosperme hanno semi, ma non un frutto in questo senso. Nel cladogramma ciò spiega la differenza tra un pino e un mirto."],
    ["Die Guave ist die Frucht von Psidium guajava.", "The guava is the fruit of Psidium guajava.", "A goiaba é o fruto de Psidium guajava.", "La guayaba es el fruto de Psidium guajava.", "La goyave est le fruit de Psidium guajava.", "La guava è il frutto di Psidium guajava."],
    ["Beere, Steinfrucht und Achäne sind Bauformen der Frucht.", "Berry, drupe and achene are ways a fruit is built.", "Baga, drupa e aquénio são formas de construir o fruto.", "Baya, drupa y aquenio son formas de construir el fruto.", "Baie, drupe et akène sont des façons de construire le fruit.", "Bacca, drupa e achenio sono modi di costruire il frutto."],
  ),
  entry(
    "ovary",
    "Ovary (botany)",
    ["flower", "fruit", "pericarp"],
    ["Fruchtknoten", "Ovary", "Ovário", "Ovario", "Ovaire", "Ovario"],
    ["Der Teil des Fruchtblatts, aus dem die Frucht wird.", "The part of the carpel that becomes the fruit.", "A parte do carpelo que se torna o fruto.", "La parte del carpelo que se convierte en el fruto.", "La partie du carpelle qui devient le fruit.", "La parte del carpello che diventa il frutto."],
    ["Der Fruchtknoten umschließt die Samenanlagen. Nach der Befruchtung wird aus seiner Wand das Perikarp.", "The ovary encloses the ovules. After fertilisation its wall becomes the pericarp.", "O ovário encerra os óvulos. Após a fecundação a sua parede torna-se o pericarpo.", "El ovario encierra los óvulos. Tras la fecundación su pared se convierte en el pericarpio.", "L’ovaire enferme les ovules. Après la fécondation sa paroi devient le péricarpe.", "L’ovario racchiude gli ovuli. Dopo la fecondazione la sua parete diventa il pericarpo."],
    ["Er sitzt in der Blüte, oft unter den Staubblättern. Seine Lage, ober- oder unterständig, beschreibt den Blütenbau einer Familie.", "It sits in the flower, often below the stamens. Whether it is superior or inferior describes the floral structure of a family.", "Fica na flor, muitas vezes abaixo dos estames. Ser súpero ou ínfero descreve a estrutura floral de uma família.", "Está en la flor, a menudo bajo los estambres. Ser súpero o ínfero describe la estructura floral de una familia.", "Il est dans la fleur, souvent sous les étamines. Qu’il soit supère ou infère décrit la structure florale d’une famille.", "Sta nel fiore, spesso sotto gli stami. Essere supero o infero descrive la struttura fiorale di una famiglia."],
    ["Bei vielen Myrtengewächsen ist der Fruchtknoten unterständig.", "In many myrtles the ovary is inferior.", "Em muitas mirtáceas o ovário é ínfero.", "En muchas mirtáceas el ovario es ínfero.", "Chez beaucoup de Myrtacées l’ovaire est infère.", "In molte Mirtacee l’ovario è infero."],
    ["Aus dem Fruchtknoten der Guave wird die fleischige Frucht.", "The guava’s ovary becomes the fleshy fruit.", "Do ovário da goiabeira sai o fruto carnudo.", "Del ovario del guayabo sale el fruto carnoso.", "De l’ovaire du goyavier naît le fruit charnu.", "Dall’ovario del guava nasce il frutto carnoso."],
  ),
  entry(
    "genus",
    "Genus",
    ["species", "family", "scientific-name"],
    ["Gattung", "Genus", "Género", "Género", "Genre", "Genere"],
    ["Rang zwischen Familie und Art.", "The rank between family and species.", "Categoria entre a família e a espécie.", "Rango entre la familia y la especie.", "Rang entre la famille et l’espèce.", "Rango tra la famiglia e la specie."],
    ["Die Gattung fasst nahe verwandte Arten unter einem Namen. Dieser Name ist das erste Wort des Artnamens.", "A genus gathers closely related species under one name. That name is the first word of the species name.", "O género reúne espécies muito próximas sob um nome. Esse nome é a primeira palavra do nome da espécie.", "El género reúne especies muy próximas bajo un nombre. Ese nombre es la primera palabra del nombre de la especie.", "Le genre réunit des espèces très proches sous un nom. Ce nom est le premier mot du nom d’espèce.", "Il genere riunisce specie molto affini sotto un nome. Quel nome è la prima parola del nome di specie."],
    ["Im Kladogramm ist eine Gattung ein innerer Knoten mit Arten als Spitzen, etwa Eugenia mit ihren Kirschmyrten.", "On the cladogram a genus is an internal node with species at the tips, such as Eugenia and its cherry myrtles.", "No cladograma um género é um nó interno com espécies nas pontas, como Eugenia e as suas pitangas.", "En el cladograma un género es un nudo interno con especies en las puntas, como Eugenia y sus pitangas.", "Sur le cladogramme un genre est un nœud interne avec des espèces aux extrémités, comme Eugenia et ses pitangas.", "Nel cladogramma un genere è un nodo interno con specie alle punte, come Eugenia e le sue pitange."],
    ["Eugenia, Psidium, Plinia und Syzygium sind Gattungen der Myrtengewächse.", "Eugenia, Psidium, Plinia and Syzygium are genera of the myrtle family.", "Eugenia, Psidium, Plinia e Syzygium são géneros das mirtáceas.", "Eugenia, Psidium, Plinia y Syzygium son géneros de las mirtáceas.", "Eugenia, Psidium, Plinia et Syzygium sont des genres des Myrtacées.", "Eugenia, Psidium, Plinia e Syzygium sono generi delle Mirtacee."],
    ["Der Gattungsname wird kursiv geschrieben, ebenso der Artbeiname.", "The genus name is set in italics, and so is the specific epithet.", "O nome do género escreve-se em itálico, tal como o epíteto específico.", "El nombre del género se escribe en cursiva, igual que el epíteto específico.", "Le nom de genre s’écrit en italique, comme l’épithète spécifique.", "Il nome del genere si scrive in corsivo, come l’epiteto specifico."],
  ),
  entry(
    "gymnosperm",
    "Gymnosperm",
    ["angiosperm", "seed", "species"],
    ["Gymnospermen", "Gymnosperms", "Gimnospermas", "Gimnospermas", "Gymnospermes", "Gimnosperme"],
    ["Nacktsamer: Samen ohne umhüllende Frucht.", "Naked-seeded plants: seeds without an enclosing fruit.", "Plantas com semente nua, sem fruto a envolvê-la.", "Plantas con semilla desnuda, sin fruto que la envuelva.", "Plantes à graine nue, sans fruit qui l’enferme.", "Piante a seme nudo, senza frutto che lo racchiuda."],
    ["Gymnospermen sind Samenpflanzen, deren Samen nicht in einem Fruchtknoten eingeschlossen sind. Kiefern, Palmfarne und Ginkgo gehören dazu.", "Gymnosperms are seed plants whose seeds are not enclosed in an ovary. Pines, cycads and ginkgo belong here.", "As gimnospermas são plantas com semente cujas sementes não estão fechadas num ovário. Pinheiros, cicas e ginkgo pertencem aqui.", "Las gimnospermas son plantas con semilla cuyas semillas no están cerradas en un ovario. Pinos, cicas y ginkgo pertenecen aquí.", "Les gymnospermes sont des plantes à graines dont les graines ne sont pas enfermées dans un ovaire. Pins, cycas et ginkgo en font partie.", "Le gimnosperme sono piante a seme i cui semi non sono chiusi in un ovario. Pini, cicadi e ginkgo ne fanno parte."],
    ["Im Stammbaum stehen sie neben den Blütenpflanzen. Sie haben Samen, aber keine Frucht wie die Myrte.", "On the family tree they stand beside the flowering plants. They have seeds, but not a fruit like a myrtle.", "Na árvore genealógica ficam ao lado das plantas com flor. Têm sementes, mas não um fruto como a mirta.", "En el árbol genealógico quedan junto a las plantas con flor. Tienen semillas, pero no un fruto como el mirto.", "Dans l’arbre généalogique elles sont à côté des plantes à fleurs. Elles ont des graines, mais pas un fruit comme le myrte.", "Nell’albero genealogico stanno accanto alle piante con fiore. Hanno semi, ma non un frutto come il mirto."],
    ["Pinus und Ginkgo sind Nacktsamer im Kladogramm.", "Pinus and Ginkgo are gymnosperms on the cladogram.", "Pinus e Ginkgo são gimnospermas no cladograma.", "Pinus y Ginkgo son gimnospermas en el cladograma.", "Pinus et Ginkgo sont des gymnospermes sur le cladogramme.", "Pinus e Ginkgo sono gimnosperme nel cladogramma."],
    ["Eugenia ist keine Gymnosperme, sondern eine Blütenpflanze.", "Eugenia is not a gymnosperm; it is a flowering plant.", "Eugenia não é uma gimnosperma, mas uma planta com flor.", "Eugenia no es una gimnosperma, sino una planta con flor.", "Eugenia n’est pas une gymnosperme, mais une plante à fleurs.", "Eugenia non è una gimnosperma, ma una pianta con fiore."],
  ),
  entry(
    "habit",
    "Habit (biology)",
    ["growth", "epiphyte", "leaf"],
    ["Habitus", "Habit", "Hábito", "Hábito", "Port", "Portamento"],
    ["Die allgemeine Gestalt der Pflanze.", "The overall form of the plant.", "A forma geral da planta.", "La forma general de la planta.", "La forme générale de la plante.", "La forma generale della pianta."],
    ["Der Habitus beschreibt, ob eine Pflanze als Baum, Strauch, Kraut oder Kletterpflanze wächst.", "Habit describes whether a plant grows as a tree, a shrub, a herb or a climber.", "O hábito descreve se uma planta cresce como árvore, arbusto, erva ou trepadeira.", "El hábito describe si una planta crece como árbol, arbusto, hierba o trepadora.", "Le port décrit si une plante pousse en arbre, en arbuste, en herbe ou en liane.", "Il portamento descrive se una pianta cresce come albero, arbusto, erba o rampicante."],
    ["Er steht in der Übersicht eines Taxons neben Herkunft und Frucht. Er ist kein Rang und keine Klade.", "It sits in a taxon’s overview beside origin and fruit. It is not a rank and not a clade.", "Figura na ficha de um táxon ao lado da origem e do fruto. Não é uma categoria nem um clado.", "Figura en la ficha de un taxón junto al origen y el fruto. No es un rango ni un clado.", "Il figure dans la fiche d’un taxon à côté de l’origine et du fruit. Ce n’est ni un rang ni un clade.", "Figura nella scheda di un taxon accanto a origine e frutto. Non è un rango né un clade."],
    ["Viele Syzygium-Arten haben den Habitus eines immergrünen Baums.", "Many Syzygium species have the habit of an evergreen tree.", "Muitas espécies de Syzygium têm o hábito de árvore perene.", "Muchas especies de Syzygium tienen el hábito de árbol perenne.", "Beaucoup d’espèces de Syzygium ont le port d’un arbre toujours vert.", "Molte specie di Syzygium hanno il portamento di un albero sempreverde."],
    ["Ein Epiphyt beschreibt den Sitz auf einer Trägerpflanze, der Habitus die eigene Gestalt.", "Epiphyte describes sitting on a support; habit describes the plant’s own form.", "Epífito descreve o viver sobre um suporte; o hábito descreve a forma própria.", "Epífito describe el vivir sobre un soporte; el hábito describe la forma propia.", "Épiphyte décrit le fait de vivre sur un support ; le port décrit la forme propre.", "Epifita descrive il vivere su un supporto; il portamento descrive la forma propria."],
  ),
  entry(
    "origin",
    "Native species",
    ["species", "habit", "family"],
    ["Herkunft", "Origin", "Origem", "Origen", "Origine", "Origine"],
    ["Die Region, in der eine Linie wild vorkommt.", "The region where a lineage grows wild.", "A região onde uma linhagem vive em estado selvagem.", "La región donde un linaje vive en estado silvestre.", "La région où une lignée vit à l’état sauvage.", "La regione dove una linea vive allo stato spontaneo."],
    ["Die Herkunft nennt das wilde Areal, nicht das Land, in dem eine Pflanze heute angebaut wird.", "Origin names the wild range, not the country where a plant is grown today.", "A origem indica a área selvagem, não o país onde a planta é hoje cultivada.", "El origen indica el área silvestre, no el país donde la planta se cultiva hoy.", "L’origine indique l’aire sauvage, non le pays où la plante est cultivée aujourd’hui.", "L’origine indica l’areale spontaneo, non il paese dove la pianta è coltivata oggi."],
    ["Im Panel des Kladogramms steht sie als kurze Angabe neben Wuchs und Frucht. Sie verschiebt den Ast nicht.", "In the cladogram panel it is a short note beside growth and fruit. It does not move the branch.", "No painel do cladograma é uma nota breve ao lado do porte e do fruto. Não desloca o ramo.", "En el panel del cladograma es una nota breve junto al porte y el fruto. No desplaza la rama.", "Dans le panneau du cladogramme c’est une note brève à côté du port et du fruit. Elle ne déplace pas le rameau.", "Nel pannello del cladogramma è una nota breve accanto al portamento e al frutto. Non sposta il ramo."],
    ["Viele Myrtengewächse stammen aus den Tropen Amerikas, Afrikas, Asiens oder Australiens.", "Many myrtles come from the tropics of the Americas, Africa, Asia or Australia.", "Muitas mirtáceas vêm dos trópicos das Américas, de África, da Ásia ou da Austrália.", "Muchas mirtáceas vienen de los trópicos de América, África, Asia o Australia.", "Beaucoup de Myrtacées viennent des tropiques des Amériques, d’Afrique, d’Asie ou d’Australie.", "Molte Mirtacee vengono dai tropici delle Americhe, dell’Africa, dell’Asia o dell’Australia."],
    ["Die Herkunft ist kein Synonym und kein wissenschaftlicher Name.", "Origin is not a synonym and not a scientific name.", "A origem não é um sinónimo nem um nome científico.", "El origen no es un sinónimo ni un nombre científico.", "L’origine n’est ni un synonyme ni un nom scientifique.", "L’origine non è un sinonimo né un nome scientifico."],
  ),
  entry(
    "hypocotyl",
    "Hypocotyl",
    ["cotyledon", "embryo", "seed"],
    ["Hypokotyl", "Hypocotyl", "Hipocótilo", "Hipocótilo", "Hypocotyle", "Ipocotile"],
    ["Der Sprossabschnitt unter den Keimblättern.", "The stem section below the cotyledons.", "O troço do caule abaixo dos cotilédones.", "El tramo del tallo bajo los cotiledones.", "Le tronçon de tige sous les cotylédons.", "Il tratto di fusto sotto i cotiledoni."],
    ["Das Hypokotyl verbindet die Wurzelanlage mit den Keimblättern. Beim Keimen streckt es sich oft und hebt die Keimblätter aus dem Boden.", "The hypocotyl joins the root tip to the cotyledons. On germination it often lengthens and lifts the cotyledons out of the soil.", "O hipocótilo liga o ápice da raiz aos cotilédones. Na germinação alonga-se muitas vezes e levanta os cotilédones do solo.", "El hipocótilo une el ápice de la raíz con los cotiledones. En la germinación suele alargarse y levantar los cotiledones del suelo.", "L’hypocotyle relie l’apex de la racine aux cotylédons. À la germination il s’allonge souvent et soulève les cotylédons hors du sol.", "L’ipocotile unisce l’apice della radice ai cotiledoni. Alla germinazione spesso si allunga e solleva i cotiledoni dal suolo."],
    ["Es gehört zum Keimling, nicht zum Stammbaum der Familien. Monokotylen und Eudikotylen keimen dabei verschieden, weil die Zahl der Keimblätter verschieden ist.", "It belongs to the seedling, not to the family tree of the families. Monocots and eudicots germinate differently because the number of cotyledons differs.", "Pertence à plântula, não à árvore das famílias. Monocotiledóneas e eudicotiledóneas germinam de modo diferente porque o número de cotilédones difere.", "Pertenece a la plántula, no al árbol de las familias. Monocotiledóneas y eudicotiledóneas germinan de modo distinto porque el número de cotiledones difiere.", "Il appartient à la plantule, non à l’arbre des familles. Monocotylédones et eudicotylédones germent différemment parce que le nombre de cotylédons diffère.", "Appartiene alla plantula, non all’albero delle famiglie. Monocotiledoni ed eudicotiledoni germinano in modo diverso perché il numero dei cotiledoni è diverso."],
    ["Bei der Gartenbohne hebt das Hypokotyl die beiden Keimblätter über die Erde.", "In the French bean the hypocotyl lifts the two cotyledons above the ground.", "No feijoeiro o hipocótilo levanta os dois cotilédones acima do solo.", "En la judía el hipocótilo levanta los dos cotiledones sobre el suelo.", "Chez le haricot l’hypocotyle soulève les deux cotylédons au-dessus du sol.", "Nel fagiolo l’ipocotile solleva i due cotiledoni sopra il suolo."],
    ["Oberhalb der Keimblätter beginnt das Epikotyl, nicht mehr das Hypokotyl.", "Above the cotyledons the epicotyl begins; that is no longer the hypocotyl.", "Acima dos cotilédones começa o epicótilo, que já não é o hipocótilo.", "Por encima de los cotiledones empieza el epicótilo, que ya no es el hipocótilo.", "Au-dessus des cotylédons commence l’épicotyle, qui n’est plus l’hypocotyle.", "Sopra i cotiledoni comincia l’epicotile, che non è più l’ipocotile."],
  ),
  entry(
    "inflorescence",
    "Inflorescence",
    ["flower", "bract", "cauliflory"],
    ["Blütenstand", "Inflorescence", "Inflorescência", "Inflorescencia", "Inflorescence", "Infiorescenza"],
    ["Der gemeinsame Spross mehrerer Blüten.", "The shared shoot of several flowers.", "O eixo comum de várias flores.", "El eje común de varias flores.", "L’axe commun de plusieurs fleurs.", "L’asse comune di più fiori."],
    ["Ein Blütenstand ist die Anordnung mehrerer Blüten an einem Spross. Traube, Dolde, Köpfchen und Rispe sind solche Formen.", "An inflorescence is the arrangement of several flowers on one shoot. Raceme, umbel, head and panicle are such forms.", "Uma inflorescência é a disposição de várias flores num eixo. Cacho, umbela, capítulo e panícula são formas assim.", "Una inflorescencia es la disposición de varias flores en un eje. Racimo, umbela, capítulo y panícula son formas así.", "Une inflorescence est la disposition de plusieurs fleurs sur un axe. Grappe, ombelle, capitule et panicule sont de telles formes.", "Un’infiorescenza è la disposizione di più fiori su un asse. Racemo, ombrella, capolino e pannocchia sono forme così."],
    ["Sie beschreibt den Blütenbau und damit oft eine Familie. Die große Klade entscheidet sich aber an mehr Merkmalen als nur an der Rispe.", "It describes floral structure and therefore often a family. The large clade, though, is decided by more characters than the panicle alone.", "Descreve a estrutura floral e, por isso, muitas vezes uma família. O grande clado decide-se, porém, por mais caracteres do que só a panícula.", "Describe la estructura floral y, por eso, a menudo una familia. El gran clado se decide, sin embargo, por más caracteres que solo la panícula.", "Elle décrit la structure florale et donc souvent une famille. Le grand clade se décide toutefois par plus de caractères que la panicule seule.", "Descrive la struttura fiorale e quindi spesso una famiglia. Il grande clade si decide però con più caratteri della sola pannocchia."],
    ["Viele Myrtengewächse tragen ihre Blüten in Rispen oder Büscheln.", "Many myrtles bear their flowers in panicles or clusters.", "Muitas mirtáceas trazem as flores em panículas ou fascículos.", "Muchas mirtáceas llevan las flores en panículas o fascículos.", "Beaucoup de Myrtacées portent leurs fleurs en panicules ou en fascicules.", "Molte Mirtacee portano i fiori in pannocchie o fascetti."],
    ["Cauliflorie betrifft den Ort am Stamm, der Blütenstand die Anordnung der Blüten untereinander.", "Cauliflory concerns the place on the trunk; the inflorescence concerns how the flowers are arranged together.", "A caulifloria diz respeito ao lugar no tronco; a inflorescência, à disposição das flores entre si.", "La caulifloria se refiere al lugar en el tronco; la inflorescencia, a la disposición de las flores entre sí.", "La cauliflorie concerne l’endroit sur le tronc ; l’inflorescence, la disposition des fleurs entre elles.", "La caulifloria riguarda il luogo sul tronco; l’infiorescenza, la disposizione dei fiori tra loro."],
  ),
  entry(
    "internode",
    "Internode (botany)",
    ["leaf", "whorl", "habit"],
    ["Internodium", "Internode", "Entrenó", "Entrenudo", "Entre-nœud", "Internodo"],
    ["Der Sprossabschnitt zwischen zwei Knoten.", "The stem section between two nodes.", "O troço do caule entre dois nós.", "El tramo del tallo entre dos nudos.", "Le tronçon de tige entre deux nœuds.", "Il tratto di fusto tra due nodi."],
    ["Das Internodium ist das Stück Spross zwischen den Stellen, an denen Blätter oder Seitentriebe ansetzen.", "The internode is the piece of stem between the points where leaves or side shoots attach.", "O entrenó é o pedaço de caule entre os pontos onde nascem folhas ou rebentos laterais.", "El entrenudo es el tramo de tallo entre los puntos donde nacen hojas o brotes laterales.", "L’entre-nœud est le morceau de tige entre les points où naissent feuilles ou pousses latérales.", "L’internodo è il pezzo di fusto tra i punti dove nascono foglie o getti laterali."],
    ["Kurze Internodien ergeben einen gedrungenen Wuchs, lange einen gestreckten. Das ist Morphologie, keine Rangstufe.", "Short internodes give a compact habit, long ones a drawn-out habit. That is morphology, not a rank.", "Entrenós curtos dão um porte compacto, longos um porte alongado. Isso é morfologia, não uma categoria.", "Entrenudos cortos dan un porte compacto, largos un porte alargado. Eso es morfología, no un rango.", "Des entre-nœuds courts donnent un port compact, des longs un port allongé. C’est de la morphologie, non un rang.", "Internodi corti danno un portamento compatto, lunghi un portamento allungato. È morfologia, non un rango."],
    ["An einem Knoten kann ein Quirl aus mehreren Blättern stehen, dazwischen liegt das Internodium.", "A whorl of several leaves can stand at a node; the internode lies between nodes.", "Num nó pode haver um verticilo de várias folhas; entre os nós fica o entrenó.", "En un nudo puede haber un verticilo de varias hojas; entre los nudos queda el entrenudo.", "À un nœud peut se tenir un verticille de plusieurs feuilles ; entre les nœuds se trouve l’entre-nœud.", "A un nodo può stare un verticillo di più foglie; tra i nodi sta l’internodo."],
    ["Das Hypokotyl ist ein besonderes Internodium des Keimlings unter den Keimblättern.", "The hypocotyl is a special internode of the seedling, below the cotyledons.", "O hipocótilo é um entrenó especial da plântula, abaixo dos cotilédones.", "El hipocótilo es un entrenudo especial de la plántula, bajo los cotiledones.", "L’hypocotyle est un entre-nœud particulier de la plantule, sous les cotylédons.", "L’ipocotile è un internodo particolare della plantula, sotto i cotiledoni."],
  ),
  entry(
    "growth-ring",
    "Dendrochronology",
    ["cambium", "xylem", "habit"],
    ["Jahresring", "Growth ring", "Anel de crescimento", "Anillo de crecimiento", "Cerne", "Anello di crescita"],
    ["Eine Zuwachsschicht des Holzes aus einer Wachstumszeit.", "A layer of wood added in one growing season.", "Uma camada de madeira acrescentada numa estação de crescimento.", "Una capa de madera añadida en una estación de crecimiento.", "Une couche de bois ajoutée pendant une saison de croissance.", "Uno strato di legno aggiunto in una stagione di crescita."],
    ["Ein Jahresring entsteht, wenn das Kambium im Lauf einer Wachstumszeit unterschiedliches Holz bildet. In gemäßigten Jahren ist der Wechsel oft gut sichtbar.", "A growth ring forms when the cambium produces different wood through a growing season. In temperate years the change is often easy to see.", "Um anel de crescimento forma-se quando o câmbio produz madeira diferente ao longo de uma estação. Nos anos temperados a mudança vê-se muitas vezes bem.", "Un anillo de crecimiento se forma cuando el cambium produce madera distinta a lo largo de una estación. En los años templados el cambio se ve a menudo bien.", "Un cerne se forme quand le cambium produit un bois différent au cours d’une saison. Sous climat tempéré le changement se voit souvent bien.", "Un anello di crescita si forma quando il cambio produce legno diverso nel corso di una stagione. Negli anni temperati il cambiamento si vede spesso bene."],
    ["Viele immergrüne Tropenbäume, darunter zahlreiche Myrtengewächse, bilden keine deutlichen Jahresringe, weil die Jahreszeiten wenig wechseln.", "Many evergreen tropical trees, including numerous myrtles, do not form clear growth rings, because the seasons change little.", "Muitas árvores tropicais perenes, entre elas numerosas mirtáceas, não formam anéis nítidos, porque as estações mudam pouco.", "Muchos árboles tropicales perennes, entre ellos numerosas mirtáceas, no forman anillos nítidos, porque las estaciones cambian poco.", "Beaucoup d’arbres tropicaux toujours verts, dont de nombreuses Myrtacées, ne forment pas de cernes nets, parce que les saisons changent peu.", "Molti alberi tropicali sempreverdi, tra cui numerose Mirtacee, non formano anelli netti, perché le stagioni cambiano poco."],
    ["Eine Eiche in Mitteleuropa zeigt meist klare Jahresringe.", "An oak in central Europe usually shows clear growth rings.", "Um carvalho na Europa central mostra em geral anéis nítidos.", "Un roble en Europa central muestra en general anillos nítidos.", "Un chêne en Europe centrale montre en général des cernes nets.", "Una quercia in Europa centrale mostra in genere anelli netti."],
    ["Der Ring liegt im Xylem, das das Kambium nach innen abgibt.", "The ring lies in the xylem, which the cambium adds inward.", "O anel fica no xilema, que o câmbio acrescenta para dentro.", "El anillo queda en el xilema, que el cambium añade hacia dentro.", "Le cerne est dans le xylème, que le cambium ajoute vers l’intérieur.", "L’anello sta nello xilema, che il cambio aggiunge verso l’interno."],
  ),
  entry(
    "cambium",
    "Cambium",
    ["grafting", "xylem", "phloem"],
    ["Kambium", "Cambium", "Câmbio", "Cambium", "Cambium", "Cambio"],
    ["Teilungsgewebe zwischen Holz und Bast.", "The dividing tissue between wood and inner bark.", "Tecido de divisão entre a madeira e o líber.", "Tejido de división entre la madera y el líber.", "Tissu de division entre le bois et le liber.", "Tessuto di divisione tra il legno e il libro."],
    ["Das Kambium ist eine dünne Schicht teilungsfähiger Zellen. Nach innen bildet sie Xylem, nach außen Phloem.", "The cambium is a thin layer of cells that can divide. Inward it forms xylem, outward phloem.", "O câmbio é uma camada fina de células capazes de se dividir. Para dentro forma xilema, para fora floema.", "El cambium es una capa fina de células capaces de dividirse. Hacia dentro forma xilema, hacia fuera floema.", "Le cambium est une fine couche de cellules capables de se diviser. Vers l’intérieur il forme le xylème, vers l’extérieur le phloème.", "Il cambio è uno strato sottile di cellule capaci di dividersi. Verso l’interno forma xilema, verso l’esterno floema."],
    ["Bei der Veredelung müssen die Kambien von Edelreis und Unterlage aufeinandertreffen, sonst verwächst die Stelle nicht.", "In a graft the cambia of scion and rootstock must meet, or the join does not take.", "Na enxertia os câmbios do garfo e do porta-enxerto têm de se encontrar, senão a união não pega.", "En el injerto los cambium de la púa y del portainjerto tienen que coincidir, si no la unión no prende.", "Dans une greffe les cambiums du greffon et du porte-greffe doivent se rencontrer, sinon la soudure ne prend pas.", "Nell’innesto i cambi di marza e portainnesto devono coincidere, altrimenti l’unione non attecchisce."],
    ["Ein sauberer Veredelungsschnitt legt das helle Kambium frei.", "A clean grafting cut exposes the pale cambium.", "Um corte limpo de enxertia expõe o câmbio claro.", "Un corte limpio de injerto deja ver el cambium claro.", "Une coupe nette de greffe met à nu le cambium clair.", "Un taglio netto d’innesto mette a nudo il cambio chiaro."],
    ["Jahresringe sind das Holz, das das Kambium in aufeinanderfolgenden Zeiten ablegt.", "Growth rings are the wood the cambium lays down in successive seasons.", "Os anéis de crescimento são a madeira que o câmbio deposita em estações sucessivas.", "Los anillos de crecimiento son la madera que el cambium deposita en estaciones sucesivas.", "Les cernes sont le bois que le cambium dépose au fil des saisons.", "Gli anelli di crescita sono il legno che il cambio deposita nelle stagioni successive."],
  ),
  entry(
    "cotyledon",
    "Cotyledon",
    ["monocot", "eudicot", "embryo"],
    ["Keimblatt", "Cotyledon", "Cotilédone", "Cotiledón", "Cotylédon", "Cotiledone"],
    ["Das erste Blatt des Embryos.", "The first leaf of the embryo.", "A primeira folha do embrião.", "La primera hoja del embrión.", "La première feuille de l’embryon.", "La prima foglia dell’embrione."],
    ["Das Keimblatt sitzt am Embryo im Samen. Es speichert oder nimmt Nahrung auf, bis die Laubblätter arbeiten.", "The cotyledon sits on the embryo in the seed. It stores food or takes it up until the foliage leaves are working.", "O cotilédone fica no embrião, dentro da semente. Armazena alimento ou absorve-o até as folhas definitivas trabalharem.", "El cotiledón está en el embrión, dentro de la semilla. Almacena alimento o lo absorbe hasta que las hojas definitivas trabajan.", "Le cotylédon est sur l’embryon, dans la graine. Il stocke la nourriture ou l’absorbe jusqu’à ce que les feuilles travaillent.", "Il cotiledone sta sull’embrione, nel seme. Accumula nutrimento o lo assorbe finché le foglie definitive non lavorano."],
    ["Die Zahl der Keimblätter hat den großen Ästen der Blütenpflanzen die Namen gegeben: eines bei den Monokotylen, zwei bei den Eudikotylen.", "The number of cotyledons gave the great branches of the flowering plants their names: one in the monocots, two in the eudicots.", "O número de cotilédones deu nome aos grandes ramos das plantas com flor: um nas monocotiledóneas, dois nas eudicotiledóneas.", "El número de cotiledones dio nombre a las grandes ramas de las plantas con flor: uno en las monocotiledóneas, dos en las eudicotiledóneas.", "Le nombre de cotylédons a donné leur nom aux grands rameaux des plantes à fleurs : un chez les monocotylédones, deux chez les eudicotylédones.", "Il numero dei cotiledoni ha dato il nome ai grandi rami delle piante con fiore: uno nelle monocotiledoni, due nelle eudicotiledoni."],
    ["Eine Bohne zeigt zwei dicke Keimblätter.", "A bean shows two thick cotyledons.", "Um feijão mostra dois cotilédones grossos.", "Una judía muestra dos cotiledones gruesos.", "Un haricot montre deux cotylédons épais.", "Un fagiolo mostra due cotiledoni spessi."],
    ["Ein Gras, auf dem Monokotylen-Ast, hat ein Keimblatt.", "A grass, on the monocot branch, has one cotyledon.", "Uma gramínea, no ramo das monocotiledóneas, tem um cotilédone.", "Una gramínea, en la rama de las monocotiledóneas, tiene un cotiledón.", "Une graminée, sur le rameau des monocotylédones, a un cotylédon.", "Una graminacea, sul ramo delle monocotiledoni, ha un cotiledone."],
  ),
  entry(
    "clade",
    "Clade",
    ["cladogram", "phylogeny", "sister"],
    ["Klade", "Clade", "Clado", "Clado", "Clade", "Clade"],
    ["Vorfahre und alle seine Nachkommen.", "An ancestor and all of its descendants.", "Um antepassado e todos os seus descendentes.", "Un antepasado y todos sus descendientes.", "Un ancêtre et tous ses descendants.", "Un antenato e tutti i suoi discendenti."],
    ["Eine Klade ist eine Abstammungsgemeinschaft: ein Vorfahre und sämtliche Linien, die aus ihm hervorgegangen sind.", "A clade is a group of common descent: an ancestor and every lineage that came from it.", "Um clado é um grupo de descendência comum: um antepassado e todas as linhagens que dele vieram.", "Un clado es un grupo de descendencia común: un antepasado y todos los linajes que vinieron de él.", "Un clade est un groupe de descendance commune : un ancêtre et toutes les lignées qui en sont issues.", "Un clade è un gruppo di discendenza comune: un antenato e tutte le linee che ne sono uscite."],
    ["Im Kladogramm ist jeder vollständige Zweig eine Klade. Schneidet man einen Nachkommen weg, ist der Rest keine Klade mehr.", "On the cladogram every complete branch is a clade. If one descendant is left out, the remainder is no longer a clade.", "No cladograma cada ramo completo é um clado. Se se deixa de fora um descendente, o resto deixa de ser um clado.", "En el cladograma cada rama completa es un clado. Si se deja fuera un descendente, el resto deja de ser un clado.", "Sur le cladogramme chaque rameau complet est un clade. Si un descendant est laissé de côté, le reste n’est plus un clade.", "Nel cladogramma ogni ramo completo è un clade. Se si lascia fuori un discendente, il resto non è più un clade."],
    ["Die Myrtengewächse sind eine Klade innerhalb der Myrtenartigen.", "The myrtle family is a clade within the order Myrtales.", "As mirtáceas são um clado dentro da ordem Myrtales.", "Las mirtáceas son un clado dentro del orden Myrtales.", "Les Myrtacées sont un clade dans l’ordre des Myrtales.", "Le Mirtacee sono un clade dentro l’ordine Myrtales."],
    ["Eugenia bleibt eine Klade, auch wenn ein Ast im Bild eingeklappt ist.", "Eugenia remains a clade even when a branch is collapsed in the picture.", "Eugenia continua a ser um clado mesmo com um ramo recolhido na imagem.", "Eugenia sigue siendo un clado aunque una rama esté plegada en la imagen.", "Eugenia reste un clade même si un rameau est replié sur l’image.", "Eugenia resta un clade anche se un ramo è chiuso nell’immagine."],
  ),
  entry(
    "cladogram",
    "Cladogram",
    ["clade", "phylogeny", "branch"],
    ["Kladogramm", "Cladogram", "Cladograma", "Cladograma", "Cladogramme", "Cladogramma"],
    ["Eine Verzweigungszeichnung der Abstammung.", "A branching diagram of descent.", "Um diagrama ramificado da descendência.", "Un diagrama ramificado de la descendencia.", "Un diagramme ramifié de l’ascendance.", "Un diagramma ramificato della discendenza."],
    ["Ein Kladogramm zeichnet Kladen als Gabelungen. Die Länge der Äste muss dabei keine Zeit in Jahren bedeuten.", "A cladogram draws clades as forks. The length of the branches need not mean time in years.", "Um cladograma desenha clados como bifurcações. O comprimento dos ramos não tem de significar tempo em anos.", "Un cladograma dibuja clados como bifurcaciones. La longitud de las ramas no tiene que significar tiempo en años.", "Un cladogramme dessine des clades comme des fourches. La longueur des rameaux ne signifie pas forcément le temps en années.", "Un cladogramma disegna i cladi come biforcazioni. La lunghezza dei rami non deve per forza significare tempo in anni."],
    ["In exotimap liegt die Basis unten und die Gegenwart oben. Auf dem Globus liegt dieselbe Basis am Südpol.", "In exotimap the base is at the bottom and the present at the top. On the globe that same base sits at the south pole.", "No exotimap a base fica em baixo e o presente em cima. No globo essa mesma base fica no polo sul.", "En exotimap la base está abajo y el presente arriba. En el globo esa misma base está en el polo sur.", "Dans exotimap la base est en bas et le présent en haut. Sur le globe cette même base est au pôle Sud.", "In exotimap la base sta in basso e il presente in alto. Sul globo quella stessa base sta al polo sud."],
    ["Der Weg von den Landpflanzen bis zu Eugenia uniflora ist eine Linie in diesem Kladogramm.", "The path from the land plants to Eugenia uniflora is one line on this cladogram.", "O caminho das plantas terrestres até Eugenia uniflora é uma linha neste cladograma.", "El camino desde las plantas terrestres hasta Eugenia uniflora es una línea en este cladograma.", "Le chemin des plantes terrestres jusqu’à Eugenia uniflora est une ligne de ce cladogramme.", "Il cammino dalle piante terrestri fino a Eugenia uniflora è una linea di questo cladogramma."],
    ["Eine Schwestergruppe ist die Linie, die an derselben Gabelung abzweigt.", "A sister group is the line that splits off at the same fork.", "Um grupo-irmão é a linha que se separa na mesma bifurcação.", "Un grupo hermano es la línea que se separa en la misma bifurcación.", "Un groupe frère est la lignée qui se sépare à la même fourche.", "Un gruppo fratello è la linea che si separa nella stessa biforcazione."],
  ),
  entry(
    "compatibility",
    "Grafting",
    ["grafting", "rootstock", "scion"],
    ["Kompatibilität", "Compatibility", "Compatibilidade", "Compatibilidad", "Compatibilité", "Compatibilità"],
    ["Wie verlässlich zwei Pflanzen bei der Veredelung verwachsen.", "How reliably two plants join in a graft.", "A fiabilidade com que duas plantas se unem na enxertia.", "La fiabilidad con que dos plantas se unen en el injerto.", "La fiabilité avec laquelle deux plantes se soudent dans une greffe.", "L’affidabilità con cui due piante si uniscono nell’innesto."],
    ["Kompatibilität beschreibt, ob Edelreis und Unterlage dauerhaft verwachsen. Nahe Verwandte gelingen häufiger, ein Erfolg ist damit nicht zugesichert.", "Compatibility describes whether scion and rootstock join for good. Close relatives succeed more often; success is not guaranteed.", "A compatibilidade descreve se o garfo e o porta-enxerto se unem de forma duradoura. Parentes próximos resultam mais vezes; o êxito não está garantido.", "La compatibilidad describe si la púa y el portainjerto se unen de forma duradera. Los parientes próximos salen mejor más a menudo; el éxito no está garantizado.", "La compatibilité décrit si le greffon et le porte-greffe s’unissent durablement. Les proches parents réussissent plus souvent ; le succès n’est pas garanti.", "La compatibilità descrive se marza e portainnesto si uniscono in modo durevole. I parenti stretti riescono più spesso; il successo non è garantito."],
    ["Im Kladogramm sind die Veredelungsangaben lokale Beispiele an einzelnen Arten, keine Kulturanleitung und keine Garantie.", "On the cladogram the grafting notes are local examples on single species, not growing instructions and not a guarantee.", "No cladograma as notas de enxertia são exemplos locais em espécies isoladas, não um guia de cultivo nem uma garantia.", "En el cladograma las notas de injerto son ejemplos locales en especies concretas, no una guía de cultivo ni una garantía.", "Sur le cladogramme les notes de greffe sont des exemples locaux sur des espèces précises, ni un guide de culture ni une garantie.", "Nel cladogramma le note di innesto sono esempi locali su singole specie, non una guida di coltivazione né una garanzia."],
    ["Zwei Arten derselben Gattung verwachsen oft leichter als Arten aus entfernten Familien.", "Two species of the same genus often join more readily than species from distant families.", "Duas espécies do mesmo género unem-se muitas vezes com mais facilidade do que espécies de famílias distantes.", "Dos especies del mismo género se unen a menudo con más facilidad que especies de familias lejanas.", "Deux espèces du même genre s’unissent souvent plus aisément que des espèces de familles éloignées.", "Due specie dello stesso genere si uniscono spesso più facilmente di specie di famiglie lontane."],
    ["Das Kambium beider Partner muss sich dabei treffen.", "The cambium of both partners has to meet.", "O câmbio dos dois parceiros tem de se encontrar.", "El cambium de ambos socios tiene que coincidir.", "Le cambium des deux partenaires doit se rencontrer.", "Il cambio dei due partner deve coincidere."],
  ),
  entry(
    "leaf",
    "Leaf",
    ["photosynthesis", "stoma", "cotyledon"],
    ["Laubblatt", "Leaf", "Folha", "Hoja", "Feuille", "Foglia"],
    ["Das grüne Organ der Photosynthese am Spross.", "The green organ of photosynthesis on the shoot.", "O órgão verde da fotossíntese no caule.", "El órgano verde de la fotosíntesis en el tallo.", "L’organe vert de la photosynthèse sur la tige.", "L’organo verde della fotosintesi sul fusto."],
    ["Das Laubblatt sitzt an einem Knoten des Sprosses. In ihm läuft der größte Teil der Photosynthese, gesteuert über die Spaltöffnungen.", "The leaf sits at a node of the shoot. Most photosynthesis runs in it, regulated through the stomata.", "A folha fica num nó do caule. Nela corre a maior parte da fotossíntese, regulada pelos estomas.", "La hoja está en un nudo del tallo. En ella ocurre la mayor parte de la fotosíntesis, regulada por los estomas.", "La feuille est à un nœud de la tige. La plus grande part de la photosynthèse s’y déroule, réglée par les stomates.", "La foglia sta a un nodo del fusto. In essa avviene la maggior parte della fotosintesi, regolata dagli stomi."],
    ["Die Aderung hilft beim Erkennen der großen Äste: netzartig bei vielen Eudikotylen, oft parallel bei Monokotylen.", "The venation helps to recognise the great branches: net-like in many eudicots, often parallel in monocots.", "A nervação ajuda a reconhecer os grandes ramos: em rede em muitas eudicotiledóneas, muitas vezes paralela nas monocotiledóneas.", "La nerviación ayuda a reconocer las grandes ramas: en red en muchas eudicotiledóneas, a menudo paralela en las monocotiledóneas.", "La nervation aide à reconnaître les grands rameaux : en réseau chez beaucoup d’eudicotylédones, souvent parallèle chez les monocotylédones.", "La nervatura aiuta a riconoscere i grandi rami: a rete in molte eudicotiledoni, spesso parallela nelle monocotiledoni."],
    ["Die Blätter vieler Myrtengewächse sind gegenständig und lederig.", "The leaves of many myrtles are opposite and leathery.", "As folhas de muitas mirtáceas são opostas e coriáceas.", "Las hojas de muchas mirtáceas son opuestas y coriáceas.", "Les feuilles de beaucoup de Myrtacées sont opposées et coriaces.", "Le foglie di molte Mirtacee sono opposte e coriacee."],
    ["Das Keimblatt ist das erste Blatt des Embryos, nicht das spätere Laubblatt.", "The cotyledon is the embryo’s first leaf, not the later foliage leaf.", "O cotilédone é a primeira folha do embrião, não a folha definitiva.", "El cotiledón es la primera hoja del embrión, no la hoja definitiva.", "Le cotylédon est la première feuille de l’embryon, non la feuille définitive.", "Il cotiledone è la prima foglia dell’embrione, non la foglia definitiva."],
  ),
  entry(
    "bundle",
    "Vascular bundle",
    ["xylem", "phloem", "leaf"],
    ["Leitbündel", "Vascular bundle", "Feixe vascular", "Haz vascular", "Faisceau conducteur", "Fascio vascolare"],
    ["Ein Strang aus Xylem und Phloem.", "A strand of xylem and phloem.", "Um cordão de xilema e floema.", "Un cordón de xilema y floema.", "Un cordon de xylème et de phloème.", "Un cordone di xilema e floema."],
    ["Ein Leitbündel führt Wasser im Xylem und Zucker im Phloem. Im Blatt sieht man die Bündel als Adern.", "A vascular bundle carries water in the xylem and sugars in the phloem. In the leaf the bundles show as veins.", "Um feixe vascular conduz água no xilema e açúcares no floema. Na folha os feixes aparecem como nervuras.", "Un haz vascular conduce agua en el xilema y azúcares en el floema. En la hoja los haces se ven como nervios.", "Un faisceau conducteur mène l’eau dans le xylème et les sucres dans le phloème. Dans la feuille les faisceaux se voient comme des nervures.", "Un fascio vascolare porta acqua nello xilema e zuccheri nel floema. Nella foglia i fasci si vedono come nervature."],
    ["Die Anordnung der Bündel im Spross unterscheidet viele Monokotylen von vielen Eudikotylen. Das Kambium der Gehölze verbindet sie später zu einem Ring.", "The arrangement of the bundles in the stem sets many monocots apart from many eudicots. The cambium of woody plants later joins them into a ring.", "A disposição dos feixes no caule separa muitas monocotiledóneas de muitas eudicotiledóneas. O câmbio das lenhosas junta-os depois num anel.", "La disposición de los haces en el tallo separa muchas monocotiledóneas de muchas eudicotiledóneas. El cambium de las leñosas los une después en un anillo.", "La disposition des faisceaux dans la tige sépare beaucoup de monocotylédones de beaucoup d’eudicotylédones. Le cambium des ligneux les réunit ensuite en un anneau.", "La disposizione dei fasci nel fusto separa molte monocotiledoni da molte eudicotiledoni. Il cambio delle legnose li unisce poi in un anello."],
    ["Die Mittelrippe eines Myrtenblatts ist ein starkes Leitbündel.", "The midrib of a myrtle leaf is a strong vascular bundle.", "A nervura central de uma folha de mirta é um feixe vascular forte.", "El nervio central de una hoja de mirto es un haz vascular fuerte.", "La nervure centrale d’une feuille de myrte est un fort faisceau conducteur.", "La nervatura centrale di una foglia di mirto è un fascio vascolare forte."],
    ["Xylem und Phloem sind die beiden Gewebe im Bündel, nicht zwei verschiedene Bündelarten als Rang.", "Xylem and phloem are the two tissues in the bundle, not two ranks of bundle.", "Xilema e floema são os dois tecidos do feixe, não duas categorias de feixe.", "Xilema y floema son los dos tejidos del haz, no dos rangos de haz.", "Xylème et phloème sont les deux tissus du faisceau, non deux rangs de faisceau.", "Xilema e floema sono i due tessuti del fascio, non due ranghi di fascio."],
  ),
  entry(
    "monocot",
    "Monocotyledon",
    ["eudicot", "angiosperm", "cotyledon"],
    ["Monokotylen", "Monocots", "Monocotiledóneas", "Monocotiledóneas", "Monocotylédones", "Monocotiledoni"],
    ["Klade der Blütenpflanzen mit einem Keimblatt.", "The clade of flowering plants with one cotyledon.", "Clado das plantas com flor com um cotilédone.", "Clado de las plantas con flor con un cotiledón.", "Clade des plantes à fleurs à un cotylédon.", "Clade delle piante con fiore con un cotiledone."],
    ["Monokotylen sind die Blütenpflanzen mit einem Keimblatt. Blätter sind oft parallelnervig, die Leitbündel im Spross zerstreut.", "Monocots are the flowering plants with one cotyledon. Leaves are often parallel-veined, and the vascular bundles in the stem are scattered.", "As monocotiledóneas são as plantas com flor com um cotilédone. As folhas são muitas vezes de nervuras paralelas, e os feixes no caule estão dispersos.", "Las monocotiledóneas son las plantas con flor con un cotiledón. Las hojas son a menudo de nervios paralelos, y los haces en el tallo están dispersos.", "Les monocotylédones sont les plantes à fleurs à un cotylédon. Les feuilles sont souvent à nervation parallèle, et les faisceaux dans la tige sont dispersés.", "Le monocotiledoni sono le piante con fiore con un cotiledone. Le foglie sono spesso a nervature parallele, e i fasci nel fusto sono sparsi."],
    ["Im Kladogramm zweigen sie innerhalb der Blütenpflanzen neben den Eudikotylen ab. Gräser und Orchideen liegen auf diesem Ast, die Myrtengewächse nicht.", "On the cladogram they branch off within the flowering plants beside the eudicots. Grasses and orchids lie on this branch; the myrtle family does not.", "No cladograma separam-se, dentro das plantas com flor, ao lado das eudicotiledóneas. Gramíneas e orquídeas ficam neste ramo; as mirtáceas não.", "En el cladograma se separan, dentro de las plantas con flor, junto a las eudicotiledóneas. Gramíneas y orquídeas están en esta rama; las mirtáceas no.", "Sur le cladogramme elles se séparent, parmi les plantes à fleurs, à côté des eudicotylédones. Graminées et orchidées sont sur ce rameau ; les Myrtacées non.", "Nel cladogramma si separano, tra le piante con fiore, accanto alle eudicotiledoni. Graminacee e orchidee stanno su questo ramo; le Mirtacee no."],
    ["Reis und Vanille stehen im Kladogramm auf dem Monokotylen-Ast.", "Rice and vanilla stand on the monocot branch of the cladogram.", "O arroz e a baunilha estão no cladograma no ramo das monocotiledóneas.", "El arroz y la vainilla están en el cladograma en la rama de las monocotiledóneas.", "Le riz et la vanille sont sur le rameau des monocotylédones du cladogramme.", "Riso e vaniglia stanno nel cladogramma sul ramo delle monocotiledoni."],
    ["Eugenia hat zwei Keimblätter und gehört zu den Eudikotylen.", "Eugenia has two cotyledons and belongs with the eudicots.", "Eugenia tem dois cotilédones e pertence às eudicotiledóneas.", "Eugenia tiene dos cotiledones y pertenece a las eudicotiledóneas.", "Eugenia a deux cotylédons et appartient aux eudicotylédones.", "Eugenia ha due cotiledoni e appartiene alle eudicotiledoni."],
  ),
  entry(
    "morphology",
    "Plant morphology",
    ["phylogeny", "flower", "habit"],
    ["Morphologie", "Morphology", "Morfologia", "Morfología", "Morphologie", "Morfologia"],
    ["Die Lehre von der äußeren Gestalt.", "The study of outward form.", "O estudo da forma externa.", "El estudio de la forma externa.", "L’étude de la forme extérieure.", "Lo studio della forma esterna."],
    ["Morphologie beschreibt Bau und Gestalt: Blattstellung, Blüte, Frucht, Habitus. Sie liefert Merkmale, aus denen sich Verwandtschaft prüfen lässt.", "Morphology describes structure and form: leaf arrangement, flower, fruit, habit. It supplies characters from which relationship can be tested.", "A morfologia descreve estrutura e forma: disposição das folhas, flor, fruto, hábito. Fornece caracteres com que se pode testar o parentesco.", "La morfología describe estructura y forma: disposición de las hojas, flor, fruto, hábito. Aporta caracteres con los que se puede probar el parentesco.", "La morphologie décrit structure et forme : disposition des feuilles, fleur, fruit, port. Elle fournit des caractères avec lesquels la parenté peut être mise à l’épreuve.", "La morfologia descrive struttura e forma: disposizione delle foglie, fiore, frutto, portamento. Fornisce caratteri con cui si può mettere alla prova la parentela."],
    ["Eine ähnliche Gestalt kann in entfernten Kladen entstehen. Deshalb folgt das Kladogramm der Abstammung und nicht nur dem Aussehen.", "A similar form can arise in distant clades. That is why the cladogram follows descent and not appearance alone.", "Uma forma parecida pode surgir em clados distantes. Por isso o cladograma segue a descendência e não só o aspecto.", "Una forma parecida puede surgir en clados distantes. Por eso el cladograma sigue la descendencia y no solo el aspecto.", "Une forme semblable peut apparaître dans des clades éloignés. C’est pourquoi le cladogramme suit l’ascendance et non le seul aspect.", "Una forma simile può comparire in cladi lontani. Per questo il cladogramma segue la discendenza e non solo l’aspetto."],
    ["Gegenständige, lederige Blätter und viele Staubblätter prägen die Morphologie vieler Myrten.", "Opposite, leathery leaves and many stamens mark the morphology of many myrtles.", "Folhas opostas e coriáceas e muitos estames marcam a morfologia de muitas mirtas.", "Hojas opuestas y coriáceas y muchos estambres marcan la morfología de muchos mirtos.", "Des feuilles opposées et coriaces et de nombreuses étamines marquent la morphologie de beaucoup de myrtes.", "Foglie opposte e coriacee e molti stami segnano la morfologia di molti mirti."],
    ["Die Phylogenie fragt nach der Abstammung, die Morphologie nach der Form.", "Phylogeny asks about descent; morphology asks about form.", "A filogenia pergunta pela descendência; a morfologia, pela forma.", "La filogenia pregunta por la descendencia; la morfología, por la forma.", "La phylogénie interroge l’ascendance ; la morphologie, la forme.", "La filogenesi chiede della discendenza; la morfologia, della forma."],
  ),
  entry(
    "mycorrhiza",
    "Mycorrhiza",
    ["root", "habit", "seed"],
    ["Mykorrhiza", "Mycorrhiza", "Micorriza", "Micorriza", "Mycorhize", "Micorriza"],
    ["Lebensgemeinschaft von Wurzel und Pilz.", "A partnership of root and fungus.", "Uma parceria de raiz e fungo.", "Una asociación de raíz y hongo.", "Une association de racine et de champignon.", "Un’associazione di radice e fungo."],
    ["Eine Mykorrhiza ist das Zusammenleben einer Pflanzenwurzel mit einem Pilz. Der Pilz vergrößert die Aufnahme von Wasser und Nährsalzen, die Pflanze liefert Zucker.", "A mycorrhiza is the living-together of a plant root and a fungus. The fungus extends the uptake of water and mineral nutrients; the plant supplies sugar.", "Uma micorriza é a vida em comum de uma raiz e de um fungo. O fungo alarga a absorção de água e sais; a planta fornece açúcar.", "Una micorriza es la vida en común de una raíz y un hongo. El hongo amplía la absorción de agua y sales; la planta aporta azúcar.", "Une mycorhize est la vie commune d’une racine et d’un champignon. Le champignon étend l’absorption d’eau et de sels ; la plante fournit le sucre.", "Una micorriza è la vita in comune di una radice e di un fungo. Il fungo estende l’assorbimento di acqua e sali; la pianta fornisce zucchero."],
    ["Sie ist weit unter den Landpflanzen verbreitet und keine eigene Familie im Kladogramm. Viele Gehölze, auch Myrtengewächse, gehen solche Gemeinschaften ein.", "It is widespread among land plants and is not a family of its own on the cladogram. Many woody plants, myrtles included, form such partnerships.", "Está espalhada entre as plantas terrestres e não é uma família própria no cladograma. Muitas lenhosas, incluindo mirtáceas, formam essas parcerias.", "Está extendida entre las plantas terrestres y no es una familia propia en el cladograma. Muchas leñosas, mirtáceas incluidas, forman esas asociaciones.", "Elle est répandue chez les plantes terrestres et n’est pas une famille propre sur le cladogramme. Beaucoup de ligneux, Myrtacées comprises, forment de telles associations.", "È diffusa tra le piante terrestri e non è una famiglia a sé nel cladogramma. Molte legnose, Mirtacee comprese, formano queste associazioni."],
    ["Ein Waldboden-Pilz an den Wurzeln eines Baums ist oft eine Mykorrhiza.", "A woodland fungus on a tree’s roots is often a mycorrhiza.", "Um fungo do solo florestal nas raízes de uma árvore é muitas vezes uma micorriza.", "Un hongo del suelo del bosque en las raíces de un árbol es a menudo una micorriza.", "Un champignon du sol forestier sur les racines d’un arbre est souvent une mycorhize.", "Un fungo del suolo boschivo sulle radici di un albero è spesso una micorriza."],
    ["Die Wurzel bleibt das Organ der Pflanze; der Pilz ist ein Partner, kein Teil des Stamms.", "The root remains the plant’s organ; the fungus is a partner, not part of the stem.", "A raiz continua a ser o órgão da planta; o fungo é um parceiro, não parte do caule.", "La raíz sigue siendo el órgano de la planta; el hongo es un socio, no parte del tallo.", "La racine reste l’organe de la plante ; le champignon est un partenaire, non une partie de la tige.", "La radice resta l’organo della pianta; il fungo è un partner, non parte del fusto."],
  ),
  entry(
    "stigma",
    "Stigma (botany)",
    ["flower", "pollen", "ovary"],
    ["Narbe", "Stigma", "Estigma", "Estigma", "Stigmate", "Stigma"],
    ["Die empfängliche Spitze des Fruchtblatts.", "The receptive tip of the carpel.", "A ponta recetiva do carpelo.", "La punta receptiva del carpelo.", "La pointe réceptive du carpelle.", "La punta recettiva del carpello."],
    ["Die Narbe nimmt den Pollen auf. Von dort wächst der Pollenschlauch durch den Griffel zu den Samenanlagen.", "The stigma receives the pollen. From there the pollen tube grows through the style to the ovules.", "O estigma recebe o pólen. Dali o tubo polínico cresce pelo estilete até aos óvulos.", "El estigma recibe el polen. Desde allí el tubo polínico crece por el estilo hasta los óvulos.", "Le stigmate reçoit le pollen. De là le tube pollinique croît dans le style jusqu’aux ovules.", "Lo stigma riceve il polline. Di lì il tubetto pollinico cresce nello stilo fino agli ovuli."],
    ["Sie gehört zur Blüte der Angiospermen. Ihre Form ist ein morphologisches Merkmal, keine Rangstufe.", "It belongs to the angiosperm flower. Its form is a morphological character, not a rank.", "Pertence à flor das angiospermas. A sua forma é um carácter morfológico, não uma categoria.", "Pertenece a la flor de las angiospermas. Su forma es un carácter morfológico, no un rango.", "Il appartient à la fleur des angiospermes. Sa forme est un caractère morphologique, non un rang.", "Appartiene al fiore delle angiosperme. La sua forma è un carattere morfologico, non un rango."],
    ["Eine klebrige oder gefiederte Narbe hält den Pollen fest.", "A sticky or feathery stigma holds the pollen.", "Um estigma pegajoso ou plumoso segura o pólen.", "Un estigma pegajoso o plumoso sujeta el polen.", "Un stigmate collant ou plumeux retient le pollen.", "Uno stigma appiccicoso o piumoso trattiene il polline."],
    ["Die Anthere gibt den Pollen ab, die Narbe nimmt ihn auf.", "The anther releases the pollen; the stigma receives it.", "A antera liberta o pólen; o estigma recebe-o.", "La antera libera el polen; el estigma lo recibe.", "L’anthère libère le pollen ; le stigmate le reçoit.", "L’antera libera il polline; lo stigma lo riceve."],
  ),
  entry(
    "nectary",
    "Nectar",
    ["flower", "stamen", "stigma"],
    ["Nektarium", "Nectary", "Nectário", "Nectario", "Nectaire", "Nettario"],
    ["Gewebe, das Nektar abscheidet.", "Tissue that secretes nectar.", "Tecido que segrega néctar.", "Tejido que segrega néctar.", "Tissu qui sécrète le nectar.", "Tessuto che secerne nettare."],
    ["Ein Nektarium ist ein Drüsengewebe der Blüte oder seltener außerhalb der Blüte. Der Nektar lockt Tiere, die Pollen übertragen.", "A nectary is glandular tissue in the flower, or more rarely outside it. The nectar draws animals that carry pollen.", "Um nectário é tecido glandular na flor, ou mais raramente fora dela. O néctar atrai animais que transportam pólen.", "Un nectario es tejido glandular en la flor, o más raramente fuera de ella. El néctar atrae animales que transportan polen.", "Un nectaire est un tissu glandulaire dans la fleur, ou plus rarement en dehors. Le nectar attire des animaux qui transportent le pollen.", "Un nettario è tessuto ghiandolare nel fiore, o più raramente fuori di esso. Il nettare attira animali che trasportano polline."],
    ["Es erklärt die Bestäubung, nicht die Stellung im Stammbaum. Zwei entfernte Kladen können beide Nektar anbieten.", "It explains pollination, not the place on the family tree. Two distant clades can both offer nectar.", "Explica a polinização, não o lugar na árvore genealógica. Dois clados distantes podem ambos oferecer néctar.", "Explica la polinización, no el lugar en el árbol genealógico. Dos clados distantes pueden ambos ofrecer néctar.", "Il explique la pollinisation, non la place dans l’arbre généalogique. Deux clades éloignés peuvent tous deux offrir du nectar.", "Spiega l’impollinazione, non il posto nell’albero genealogico. Due cladi lontani possono entrambi offrire nettare."],
    ["Viele Myrtenblüten bieten Nektar zwischen den zahlreichen Staubblättern.", "Many myrtle flowers offer nectar among the numerous stamens.", "Muitas flores de mirta oferecem néctar entre os numerosos estames.", "Muchas flores de mirto ofrecen néctar entre los numerosos estambres.", "Beaucoup de fleurs de myrte offrent du nectar parmi les nombreuses étamines.", "Molti fiori di mirto offrono nettare tra i numerosi stami."],
    ["Die Narbe empfängt Pollen; das Nektarium scheidet Nektar aus.", "The stigma receives pollen; the nectary secretes nectar.", "O estigma recebe pólen; o nectário segrega néctar.", "El estigma recibe polen; el nectario segrega néctar.", "Le stigmate reçoit le pollen ; le nectaire sécrète le nectar.", "Lo stigma riceve il polline; il nettario secerne nettare."],
  ),
  entry(
    "nomenclature",
    "Binomial nomenclature",
    ["scientific-name", "synonym", "taxon"],
    ["Nomenklatur", "Nomenclature", "Nomenclatura", "Nomenclatura", "Nomenclature", "Nomenclatura"],
    ["Die Regeln für die wissenschaftlichen Namen.", "The rules for scientific names.", "As regras dos nomes científicos.", "Las reglas de los nombres científicos.", "Les règles des noms scientifiques.", "Le regole dei nomi scientifici."],
    ["Die Nomenklatur legt fest, wie ein Taxon einen eindeutigen wissenschaftlichen Namen bekommt und welcher Name gilt, wenn mehrere veröffentlicht wurden.", "Nomenclature sets how a taxon receives one scientific name, and which name stands when several have been published.", "A nomenclatura fixa como um táxon recebe um nome científico e qual vale quando vários foram publicados.", "La nomenclatura fija cómo un taxón recibe un nombre científico y cuál vale cuando se han publicado varios.", "La nomenclature fixe comment un taxon reçoit un nom scientifique et lequel vaut quand plusieurs ont été publiés.", "La nomenclatura fissa come un taxon riceve un nome scientifico e quale vale quando ne sono stati pubblicati diversi."],
    ["Ein älterer Name kann zum Synonym werden. Die Suche im Kladogramm findet auch solche Namen.", "An older name can become a synonym. Search on the cladogram also finds those names.", "Um nome mais antigo pode tornar-se sinónimo. A pesquisa no cladograma também encontra esses nomes.", "Un nombre más antiguo puede volverse sinónimo. La búsqueda en el cladograma también encuentra esos nombres.", "Un nom plus ancien peut devenir un synonyme. La recherche du cladogramme trouve aussi ces noms.", "Un nome più antico può diventare un sinonimo. La ricerca nel cladogramma trova anche quei nomi."],
    ["Eugenia uniflora ist nach diesen Regeln ein zweiteiliger Artname.", "Eugenia uniflora is a two-part species name under these rules.", "Eugenia uniflora é, por estas regras, um nome de espécie em duas partes.", "Eugenia uniflora es, por estas reglas, un nombre de especie en dos partes.", "Eugenia uniflora est, selon ces règles, un nom d’espèce en deux parties.", "Eugenia uniflora è, secondo queste regole, un nome di specie in due parti."],
    ["Der Trivialname Pitanga folgt keiner nomenklatorischen Regel und wechselt mit der Sprache.", "The common name pitanga follows no nomenclatural rule and changes with the language.", "O nome comum pitanga não segue uma regra de nomenclatura e muda com a língua.", "El nombre común pitanga no sigue una regla de nomenclatura y cambia con la lengua.", "Le nom vernaculaire pitanga ne suit pas une règle de nomenclature et change avec la langue.", "Il nome comune pitanga non segue una regola di nomenclatura e cambia con la lingua."],
  ),
  entry(
    "order",
    "Order (biology)",
    ["family", "rank", "taxon"],
    ["Ordnung", "Order", "Ordem", "Orden", "Ordre", "Ordine"],
    ["Rang über der Familie.", "The rank above the family.", "Categoria acima da família.", "Rango por encima de la familia.", "Rang au-dessus de la famille.", "Rango sopra la famiglia."],
    ["Die Ordnung fasst verwandte Familien. Bei Pflanzen endet der Name oft auf -ales.", "An order gathers related families. In plants the name often ends in -ales.", "A ordem reúne famílias aparentadas. Nas plantas o nome termina muitas vezes em -ales.", "El orden reúne familias emparentadas. En las plantas el nombre termina a menudo en -ales.", "L’ordre réunit des familles apparentées. Chez les plantes le nom se termine souvent en -ales.", "L’ordine riunisce famiglie affini. Nelle piante il nome termina spesso in -ales."],
    ["Im Kladogramm liegt Myrtales über der Familie Myrtaceae. Eine Ordnung ist eine Klade mit einem bestimmten Rang, nicht jede beliebige Gabelung.", "On the cladogram Myrtales lies above the family Myrtaceae. An order is a clade with a particular rank, not every fork.", "No cladograma Myrtales fica acima da família Myrtaceae. Uma ordem é um clado com uma categoria determinada, não qualquer bifurcação.", "En el cladograma Myrtales está por encima de la familia Myrtaceae. Un orden es un clado con un rango determinado, no cualquier bifurcación.", "Sur le cladogramme les Myrtales sont au-dessus de la famille des Myrtaceae. Un ordre est un clade d’un rang donné, non n’importe quelle fourche.", "Nel cladogramma Myrtales sta sopra la famiglia Myrtaceae. Un ordine è un clade con un rango dato, non qualsiasi biforcazione."],
    ["Myrtales ist die Ordnung der Myrtenartigen.", "Myrtales is the myrtle order.", "Myrtales é a ordem das mirtas e parentes.", "Myrtales es el orden de las mirtas y afines.", "Les Myrtales sont l’ordre des myrtes et alliés.", "Myrtales è l’ordine delle mirte e affini."],
    ["Myrtaceae ist die Familie innerhalb dieser Ordnung, nicht die Ordnung selbst.", "Myrtaceae is the family within that order, not the order itself.", "Myrtaceae é a família dentro dessa ordem, não a ordem em si.", "Myrtaceae es la familia dentro de ese orden, no el orden mismo.", "Les Myrtaceae sont la famille dans cet ordre, non l’ordre lui-même.", "Le Myrtaceae sono la famiglia dentro quell’ordine, non l’ordine stesso."],
  ),
  entry(
    "pericarp",
    "Pericarp",
    ["fruit", "berry", "drupe"],
    ["Perikarp", "Pericarp", "Pericarpo", "Pericarpo", "Péricarpe", "Pericarpo"],
    ["Die Fruchtwand aus der Wand des Fruchtknotens.", "The fruit wall, from the wall of the ovary.", "A parede do fruto, vinda da parede do ovário.", "La pared del fruto, procedente de la pared del ovario.", "La paroi du fruit, issue de la paroi de l’ovaire.", "La parete del frutto, dalla parete dell’ovario."],
    ["Das Perikarp ist die Fruchtwand. Man gliedert es in eine äußere, eine mittlere und eine innere Schicht.", "The pericarp is the fruit wall. It is divided into an outer, a middle and an inner layer.", "O pericarpo é a parede do fruto. Divide-se numa camada externa, numa média e numa interna.", "El pericarpio es la pared del fruto. Se divide en una capa externa, una media y una interna.", "Le péricarpe est la paroi du fruit. On le divise en une couche externe, une moyenne et une interne.", "Il pericarpo è la parete del frutto. Si divide in uno strato esterno, uno medio e uno interno."],
    ["Bei einer Beere werden diese Schichten fleischig. Bei einer Steinfrucht wird die innere Schicht zum harten Stein.", "In a berry these layers become fleshy. In a drupe the inner layer becomes the hard stone.", "Numa baga estas camadas ficam carnudas. Numa drupa a camada interna torna-se o caroço duro.", "En una baya estas capas se vuelven carnosas. En una drupa la capa interna se convierte en el hueso duro.", "Dans une baie ces couches deviennent charnues. Dans une drupe la couche interne devient le noyau dur.", "In una bacca questi strati diventano carnosi. In una drupa lo strato interno diventa il nocciolo duro."],
    ["Das saftige Fleisch der Guave ist Perikarp.", "The juicy flesh of a guava is pericarp.", "A polpa sumarenta da goiaba é pericarpo.", "La pulpa jugosa de la guayaba es pericarpio.", "La pulpe juteuse de la goyave est du péricarpe.", "La polpa succosa della guava è pericarpo."],
    ["Der Samen liegt im Perikarp, ist aber selbst kein Teil der Fruchtwand.", "The seed lies in the pericarp, but it is not itself part of the fruit wall.", "A semente fica no pericarpo, mas não é ela própria parte da parede do fruto.", "La semilla está en el pericarpio, pero ella misma no es parte de la pared del fruto.", "La graine est dans le péricarpe, mais elle n’est pas elle-même une part de la paroi du fruit.", "Il seme sta nel pericarpo, ma non è esso stesso parte della parete del frutto."],
  ),
  entry(
    "phloem",
    "Phloem",
    ["xylem", "cambium", "bundle"],
    ["Phloem", "Phloem", "Floema", "Floema", "Phloème", "Floema"],
    ["Das Gewebe, das Zucker durch die Pflanze leitet.", "The tissue that conducts sugars through the plant.", "O tecido que conduz açúcares pela planta.", "El tejido que conduce azúcares por la planta.", "Le tissu qui conduit les sucres dans la plante.", "Il tessuto che conduce gli zuccheri nella pianta."],
    ["Das Phloem transportiert die Produkte der Photosynthese von den Blättern zu Wurzeln, Knospen und Früchten.", "The phloem carries the products of photosynthesis from the leaves to roots, buds and fruits.", "O floema transporta os produtos da fotossíntese das folhas para raízes, gomos e frutos.", "El floema transporta los productos de la fotosíntesis desde las hojas hacia raíces, yemas y frutos.", "Le phloème transporte les produits de la photosynthèse des feuilles vers les racines, les bourgeons et les fruits.", "Il floema trasporta i prodotti della fotosintesi dalle foglie verso radici, gemme e frutti."],
    ["Es liegt im Leitbündel neben dem Xylem. Das Kambium bildet bei Gehölzen neues Phloem nach außen.", "It lies in the vascular bundle beside the xylem. In woody plants the cambium forms new phloem outward.", "Fica no feixe vascular ao lado do xilema. Nas lenhosas o câmbio forma floema novo para fora.", "Está en el haz vascular junto al xilema. En las leñosas el cambium forma floema nuevo hacia fuera.", "Il est dans le faisceau conducteur à côté du xylème. Chez les ligneux le cambium forme du phloème nouveau vers l’extérieur.", "Sta nel fascio vascolare accanto allo xilema. Nelle legnose il cambio forma nuovo floema verso l’esterno."],
    ["Der Zucker einer reifenden Guave kommt über das Phloem in die Frucht.", "The sugar of a ripening guava reaches the fruit through the phloem.", "O açúcar de uma goiaba a amadurecer chega ao fruto pelo floema.", "El azúcar de una guayaba que madura llega al fruto por el floema.", "Le sucre d’une goyave qui mûrit arrive au fruit par le phloème.", "Lo zucchero di una guava che matura arriva al frutto attraverso il floema."],
    ["Das Xylem leitet Wasser, das Phloem leitet Zucker.", "Xylem conducts water; phloem conducts sugar.", "O xilema conduz água; o floema conduz açúcar.", "El xilema conduce agua; el floema conduce azúcar.", "Le xylème conduit l’eau ; le phloème conduit le sucre.", "Lo xilema conduce acqua; il floema conduce zucchero."],
  ),
  entry(
    "photosynthesis",
    "Photosynthesis",
    ["leaf", "phloem", "stoma"],
    ["Photosynthese", "Photosynthesis", "Fotossíntese", "Fotosíntesis", "Photosynthèse", "Fotosintesi"],
    ["Der Aufbau von Zucker mit Licht in den grünen Geweben.", "The building of sugar with light in the green tissues.", "A formação de açúcar com luz nos tecidos verdes.", "La formación de azúcar con luz en los tejidos verdes.", "La formation de sucre avec la lumière dans les tissus verts.", "La formazione di zucchero con la luce nei tessuti verdi."],
    ["Bei der Photosynthese bauen grüne Pflanzenteile mit Licht aus Kohlendioxid und Wasser Zucker auf und geben Sauerstoff ab.", "In photosynthesis green plant parts use light to build sugar from carbon dioxide and water, and release oxygen.", "Na fotossíntese as partes verdes da planta usam a luz para formar açúcar a partir de dióxido de carbono e água, e libertam oxigénio.", "En la fotosíntesis las partes verdes de la planta usan la luz para formar azúcar a partir de dióxido de carbono y agua, y liberan oxígeno.", "Dans la photosynthèse les parties vertes de la plante utilisent la lumière pour former du sucre à partir de dioxyde de carbone et d’eau, et libèrent de l’oxygène.", "Nella fotosintesi le parti verdi della pianta usano la luce per formare zucchero da diossido di carbonio e acqua, e liberano ossigeno."],
    ["Sie läuft vor allem im Laubblatt. Der Zucker wandert im Phloem dorthin, wo die Pflanze ihn braucht, auch in die Frucht.", "It runs mainly in the leaf. The sugar travels in the phloem to where the plant needs it, including the fruit.", "Ocorre sobretudo na folha. O açúcar segue no floema para onde a planta precisa dele, também para o fruto.", "Ocurre sobre todo en la hoja. El azúcar viaja en el floema adonde la planta lo necesita, también al fruto.", "Elle se déroule surtout dans la feuille. Le sucre voyage dans le phloème là où la plante en a besoin, y compris dans le fruit.", "Avviene soprattutto nella foglia. Lo zucchero viaggia nel floema dove la pianta ne ha bisogno, anche nel frutto."],
    ["Ein Myrtenblatt ist der Ort, an dem diese Zuckerbildung hauptsächlich stattfindet.", "A myrtle leaf is the place where this sugar-building mainly happens.", "Uma folha de mirta é o lugar onde esta formação de açúcar ocorre sobretudo.", "Una hoja de mirto es el lugar donde esta formación de azúcar ocurre sobre todo.", "Une feuille de myrte est le lieu où cette formation de sucre se fait surtout.", "Una foglia di mirto è il luogo dove questa formazione di zucchero avviene soprattutto."],
    ["Die Spaltöffnungen lassen das Kohlendioxid für diesen Vorgang ins Blatt.", "The stomata let the carbon dioxide for this process into the leaf.", "Os estomas deixam entrar na folha o dióxido de carbono deste processo.", "Los estomas dejan entrar en la hoja el dióxido de carbono de este proceso.", "Les stomates laissent entrer dans la feuille le dioxyde de carbone de ce processus.", "Gli stomi lasciano entrare nella foglia il diossido di carbonio di questo processo."],
  ),
  entry(
    "phylogeny",
    "Phylogenetics",
    ["clade", "cladogram", "morphology"],
    ["Phylogenie", "Phylogeny", "Filogenia", "Filogenia", "Phylogénie", "Filogenesi"],
    ["Die Abstammungsgeschichte der Linien.", "The history of descent of the lineages.", "A história da descendência das linhagens.", "La historia de la descendencia de los linajes.", "L’histoire de l’ascendance des lignées.", "La storia della discendenza delle linee."],
    ["Phylogenie ist die rekonstruierte Abstammung der Lebewesen. Eine Klade ist dabei eine vollständige Abstammungsgemeinschaft.", "Phylogeny is the reconstructed descent of living things. A clade, in that reconstruction, is a complete group of common descent.", "A filogenia é a descendência reconstruída dos seres vivos. Um clado, nessa reconstrução, é um grupo completo de descendência comum.", "La filogenia es la descendencia reconstruida de los seres vivos. Un clado, en esa reconstrucción, es un grupo completo de descendencia común.", "La phylogénie est l’ascendance reconstruite des êtres vivants. Un clade, dans cette reconstruction, est un groupe complet de descendance commune.", "La filogenesi è la discendenza ricostruita degli esseri viventi. Un clade, in quella ricostruzione, è un gruppo completo di discendenza comune."],
    ["Das Kladogramm ist eine Zeichnung dieser Geschichte. Ähnliche Früchte allein beweisen die Phylogenie nicht, weil die Form mehrfach entstehen kann.", "The cladogram is a drawing of that history. Similar fruits alone do not prove the phylogeny, because form can arise more than once.", "O cladograma é um desenho dessa história. Frutos parecidos, só por si, não provam a filogenia, porque a forma pode surgir mais de uma vez.", "El cladograma es un dibujo de esa historia. Frutos parecidos, por sí solos, no prueban la filogenia, porque la forma puede surgir más de una vez.", "Le cladogramme est un dessin de cette histoire. Des fruits semblables, à eux seuls, ne prouvent pas la phylogénie, parce que la forme peut apparaître plus d’une fois.", "Il cladogramma è un disegno di quella storia. Frutti simili, da soli, non provano la filogenesi, perché la forma può comparire più di una volta."],
    ["Die Stellung von Plinia neben Eugenia ist eine Aussage über die Phylogenie, nicht über den Geschmack.", "The place of Plinia beside Eugenia is a statement about phylogeny, not about flavour.", "A posição de Plinia junto de Eugenia é uma afirmação sobre a filogenia, não sobre o sabor.", "La posición de Plinia junto a Eugenia es una afirmación sobre la filogenia, no sobre el sabor.", "La place de Plinia à côté d’Eugenia est une affirmation sur la phylogénie, non sur le goût.", "Il posto di Plinia accanto a Eugenia è un’affermazione sulla filogenesi, non sul gusto."],
    ["Die Morphologie liefert Merkmale; die Phylogenie ordnet sie als Abstammung.", "Morphology supplies characters; phylogeny arranges them as descent.", "A morfologia fornece caracteres; a filogenia ordena-os como descendência.", "La morfología aporta caracteres; la filogenia los ordena como descendencia.", "La morphologie fournit des caractères ; la phylogénie les ordonne comme une ascendance.", "La morfologia fornisce caratteri; la filogenesi li ordina come discendenza."],
  ),
  entry(
    "pollen",
    "Pollen",
    ["anther", "stigma", "eudicot"],
    ["Pollen", "Pollen", "Pólen", "Polen", "Pollen", "Polline"],
    ["Die Pollenkörner, die die männlichen Zellen zur Samenanlage tragen.", "The grains that carry the male cells to the ovule.", "Os grãos que levam as células masculinas até ao óvulo.", "Los granos que llevan las células masculinas hasta el óvulo.", "Les grains qui portent les cellules mâles jusqu’à l’ovule.", "I grani che portano le cellule maschili fino all’ovulo."],
    ["Pollen entsteht in der Anthere. Gelangt er auf die Narbe, kann ein Pollenschlauch zur Samenanlage wachsen.", "Pollen forms in the anther. If it reaches the stigma, a pollen tube can grow to the ovule.", "O pólen forma-se na antera. Se chega ao estigma, um tubo polínico pode crescer até ao óvulo.", "El polen se forma en la antera. Si llega al estigma, un tubo polínico puede crecer hasta el óvulo.", "Le pollen se forme dans l’anthère. S’il atteint le stigmate, un tube pollinique peut croître jusqu’à l’ovule.", "Il polline si forma nell’antera. Se raggiunge lo stigma, un tubetto pollinico può crescere fino all’ovulo."],
    ["Die Öffnungen im Pollenkorn sind ein wichtiges Merkmal der großen Kladen. Eudikotylen haben meist Pollen mit drei Keimfalten.", "The openings in the pollen grain are an important character of the great clades. Eudicots usually have pollen with three furrows.", "As aberturas do grão de pólen são um carácter importante dos grandes clados. As eudicotiledóneas têm em geral pólen com três sulcos.", "Las aberturas del grano de polen son un carácter importante de los grandes clados. Las eudicotiledóneas tienen en general polen con tres surcos.", "Les ouvertures du grain de pollen sont un caractère important des grands clades. Les eudicotylédones ont en général un pollen à trois sillons.", "Le aperture del granulo pollinico sono un carattere importante dei grandi cladi. Le eudicotiledoni hanno in genere polline con tre solchi."],
    ["Die zahlreichen Antheren einer Myrtenblüte entlassen viel Pollen.", "The numerous anthers of a myrtle flower release a great deal of pollen.", "As numerosas anteras de uma flor de mirta libertam muito pólen.", "Las numerosas anteras de una flor de mirto liberan mucho polen.", "Les nombreuses anthères d’une fleur de myrte libèrent beaucoup de pollen.", "Le numerose antere di un fiore di mirto liberano molto polline."],
    ["Der Pollen der Eudikotylen ist ein Grund, warum Myrtengewächse auf diesem Ast stehen.", "Eudicot pollen is one reason the myrtle family stands on that branch.", "O pólen das eudicotiledóneas é uma razão para as mirtáceas estarem nesse ramo.", "El polen de las eudicotiledóneas es una razón de que las mirtáceas estén en esa rama.", "Le pollen des eudicotylédones est une raison pour laquelle les Myrtacées sont sur ce rameau.", "Il polline delle eudicotiledoni è una ragione per cui le Mirtacee stanno su quel ramo."],
  ),
  entry(
    "whorl",
    "Whorl (botany)",
    ["leaf", "internode", "flower"],
    ["Quirl", "Whorl", "Verticilo", "Verticilo", "Verticille", "Verticillo"],
    ["Mehrere gleiche Organe auf einer Höhe am Spross.", "Several like organs at one level on the stem.", "Vários órgãos iguais à mesma altura no caule.", "Varios órganos iguales a la misma altura en el tallo.", "Plusieurs organes semblables à un même niveau sur la tige.", "Più organi uguali alla stessa altezza sul fusto."],
    ["Ein Quirl ist ein Kranz aus Blättern oder Blütenteilen, die an einem Knoten auf gleicher Höhe stehen.", "A whorl is a ring of leaves or flower parts standing at the same height on one node.", "Um verticilo é um anel de folhas ou peças florais à mesma altura num nó.", "Un verticilo es un anillo de hojas o piezas florales a la misma altura en un nudo.", "Un verticille est un anneau de feuilles ou de pièces florales à la même hauteur sur un nœud.", "Un verticillo è un anello di foglie o parti del fiore alla stessa altezza su un nodo."],
    ["Kelch, Krone und Staubblätter stehen in der Blüte oft in solchen Kreisen. Zwischen den Knoten liegt das Internodium.", "Sepals, petals and stamens often stand in such circles in the flower. The internode lies between the nodes.", "Sépalas, pétalas e estames estão muitas vezes nesses círculos na flor. Entre os nós fica o entrenó.", "Sépalos, pétalos y estambres están a menudo en esos círculos en la flor. Entre los nudos queda el entrenudo.", "Sépales, pétales et étamines sont souvent en de tels cercles dans la fleur. Entre les nœuds se trouve l’entre-nœud.", "Sepali, petali e stami stanno spesso in tali cerchi nel fiore. Tra i nodi sta l’internodo."],
    ["Drei oder mehr Blätter auf einer Höhe bilden einen Blattquirl.", "Three or more leaves at one height form a leaf whorl.", "Três ou mais folhas à mesma altura formam um verticilo foliar.", "Tres o más hojas a la misma altura forman un verticilo foliar.", "Trois feuilles ou plus à la même hauteur forment un verticille foliaire.", "Tre o più foglie alla stessa altezza formano un verticillo fogliare."],
    ["Gegenständige Blätter, wie bei vielen Myrten, stehen zu zweit und gelten meist nicht als vielzähliger Quirl.", "Opposite leaves, as in many myrtles, stand in pairs and are usually not called a many-membered whorl.", "Folhas opostas, como em muitas mirtas, estão aos pares e em geral não se chamam verticilo de muitos membros.", "Hojas opuestas, como en muchos mirtos, están por pares y en general no se llaman verticilo de muchos miembros.", "Des feuilles opposées, comme chez beaucoup de myrtes, vont par deux et ne sont en général pas appelées un verticille nombreux.", "Foglie opposte, come in molti mirti, stanno a coppie e di solito non si chiamano un verticillo numeroso."],
  ),
  entry(
    "rank",
    "Taxonomic rank",
    ["taxon", "family", "species"],
    ["Rang", "Rank", "Categoria", "Rango", "Rang", "Rango"],
    ["Die Stufe eines Taxons in der Hierarchie.", "The level of a taxon in the hierarchy.", "O nível de um táxon na hierarquia.", "El nivel de un taxón en la jerarquía.", "Le niveau d’un taxon dans la hiérarchie.", "Il livello di un taxon nella gerarchia."],
    ["Der Rang ist die Stufe eines Namens: Ordnung, Familie, Tribus, Gattung, Art und weitere Stufen dazwischen.", "Rank is the level of a name: order, family, tribe, genus, species and further levels between them.", "A categoria é o nível de um nome: ordem, família, tribo, género, espécie e outros níveis entre eles.", "El rango es el nivel de un nombre: orden, familia, tribu, género, especie y otros niveles entre ellos.", "Le rang est le niveau d’un nom : ordre, famille, tribu, genre, espèce et d’autres niveaux entre eux.", "Il rango è il livello di un nome: ordine, famiglia, tribù, genere, specie e altri livelli tra essi."],
    ["Im Kladogramm reichen die Ränge von den Landpflanzen bis zur Art. Eine Klade kann einen Rang tragen, muss es aber nicht.", "On the cladogram the ranks run from the land plants down to the species. A clade may carry a rank, but it does not have to.", "No cladograma as categorias vão das plantas terrestres até à espécie. Um clado pode ter uma categoria, mas não é obrigatório.", "En el cladograma los rangos van de las plantas terrestres hasta la especie. Un clado puede llevar un rango, pero no es obligatorio.", "Sur le cladogramme les rangs vont des plantes terrestres jusqu’à l’espèce. Un clade peut porter un rang, mais il n’y est pas obligé.", "Nel cladogramma i ranghi vanno dalle piante terrestri fino alla specie. Un clade può portare un rango, ma non è obbligato."],
    ["Myrtaceae hat den Rang einer Familie, Eugenia den einer Gattung.", "Myrtaceae has the rank of a family, Eugenia that of a genus.", "Myrtaceae tem a categoria de família, Eugenia a de género.", "Myrtaceae tiene el rango de familia, Eugenia el de género.", "Les Myrtaceae ont le rang d’une famille, Eugenia celui d’un genre.", "Le Myrtaceae hanno il rango di famiglia, Eugenia quello di genere."],
    ["Subtribus und Unterfamilie sind Ränge zwischen Familie und Gattung.", "Subtribe and subfamily are ranks between family and genus.", "Subtribo e subfamília são categorias entre a família e o género.", "Subtribu y subfamilia son rangos entre la familia y el género.", "Sous-tribu et sous-famille sont des rangs entre la famille et le genre.", "Sottotribù e sottofamiglia sono ranghi tra la famiglia e il genere."],
  ),
  entry(
    "recalcitrant",
    "Recalcitrant seed",
    ["seed", "embryo", "species"],
    ["Rekalzitrant", "Recalcitrant", "Recalcitrante", "Recalcitrante", "Récalcitrant", "Recalcitrante"],
    ["Samen, der das Austrocknen nicht verträgt.", "A seed that does not tolerate drying.", "Semente que não tolera a secagem.", "Semilla que no tolera el secado.", "Graine qui ne tolère pas le dessèchement.", "Seme che non tollera l’essiccazione."],
    ["Ein rekalzitranter Same stirbt, wenn er stark austrocknet oder lange trocken gelagert wird. Er bleibt feucht und keimt oft bald.", "A recalcitrant seed dies if it dries out strongly or is stored dry for long. It stays moist and often germinates soon.", "Uma semente recalcitrante morre se secar muito ou for guardada seca por muito tempo. Mantém-se húmida e muitas vezes germina cedo.", "Una semilla recalcitrante muere si se seca mucho o se guarda seca mucho tiempo. Se mantiene húmeda y a menudo germina pronto.", "Une graine récalcitrante meurt si elle sèche fortement ou si on la garde au sec longtemps. Elle reste humide et germe souvent vite.", "Un seme recalcitrante muore se si secca molto o se si conserva a secco a lungo. Resta umido e spesso germina presto."],
    ["Viele tropische Samen, darunter Samen mancher Eugenia, verhalten sich so. Das ist eine Eigenschaft des Samens, keine Klade.", "Many tropical seeds, including the seeds of some Eugenia, behave this way. It is a property of the seed, not a clade.", "Muitas sementes tropicais, entre elas sementes de algumas Eugenia, comportam-se assim. É uma propriedade da semente, não um clado.", "Muchas semillas tropicales, entre ellas semillas de algunas Eugenia, se comportan así. Es una propiedad de la semilla, no un clado.", "Beaucoup de graines tropicales, dont des graines de certaines Eugenia, se comportent ainsi. C’est une propriété de la graine, non un clade.", "Molti semi tropicali, tra cui semi di alcune Eugenia, si comportano così. È una proprietà del seme, non un clade."],
    ["Ein Same, der das Trocknen verträgt, heißt orthodox und ist das Gegenteil.", "A seed that tolerates drying is called orthodox, and is the opposite.", "Uma semente que tolera a secagem chama-se ortodoxa e é o contrário.", "Una semilla que tolera el secado se llama ortodoxa y es lo contrario.", "Une graine qui tolère le séchage est dite orthodoxe, et c’est le contraire.", "Un seme che tollera l’essiccazione si chiama ortodosso, ed è il contrario."],
    ["Der Embryo in einem rekalzitranten Samen bleibt stoffwechselaktiv und empfindlich.", "The embryo in a recalcitrant seed stays metabolically active and sensitive.", "O embrião numa semente recalcitrante mantém-se metabolicamente ativo e sensível.", "El embrión en una semilla recalcitrante se mantiene metabólicamente activo y sensible.", "L’embryon d’une graine récalcitrante reste actif sur le plan métabolique et sensible.", "L’embrione in un seme recalcitrante resta metabolicamente attivo e sensibile."],
  ),
  entry(
    "rhizome",
    "Rhizome",
    ["root", "habit", "internode"],
    ["Rhizom", "Rhizome", "Rizoma", "Rizoma", "Rhizome", "Rizoma"],
    ["Ein unterirdischer Spross, keine Wurzel.", "An underground shoot, not a root.", "Um caule subterrâneo, não uma raiz.", "Un tallo subterráneo, no una raíz.", "Une tige souterraine, non une racine.", "Un fusto sotterraneo, non una radice."],
    ["Ein Rhizom ist ein Spross, der im Boden wächst. Es hat Knoten und kann Blätter oder Knospen tragen.", "A rhizome is a shoot that grows in the soil. It has nodes and can bear leaves or buds.", "Um rizoma é um caule que cresce no solo. Tem nós e pode trazer folhas ou gomos.", "Un rizoma es un tallo que crece en el suelo. Tiene nudos y puede llevar hojas o yemas.", "Un rhizome est une tige qui pousse dans le sol. Il a des nœuds et peut porter des feuilles ou des bourgeons.", "Un rizoma è un fusto che cresce nel suolo. Ha nodi e può portare foglie o gemme."],
    ["Weil es ein Spross ist, unterscheidet es sich von der Wurzel. Viele Ingwergewächse und manche Gräser auf dem Monokotylen-Ast bilden Rhizome.", "Because it is a shoot, it differs from the root. Many gingers and some grasses on the monocot branch form rhizomes.", "Por ser um caule, distingue-se da raiz. Muitos gengibres e algumas gramíneas no ramo das monocotiledóneas formam rizomas.", "Por ser un tallo, se distingue de la raíz. Muchos jengibres y algunas gramíneas en la rama de las monocotiledóneas forman rizomas.", "Parce que c’est une tige, il se distingue de la racine. Beaucoup de gingembres et certaines graminées sur le rameau des monocotylédones forment des rhizomes.", "Poiché è un fusto, si distingue dalla radice. Molti zenzero e alcune graminacee sul ramo delle monocotiledoni formano rizomi."],
    ["Ingwer wächst aus einem Rhizom.", "Ginger grows from a rhizome.", "O gengibre cresce de um rizoma.", "El jengibre crece de un rizoma.", "Le gingembre pousse à partir d’un rhizome.", "Lo zenzero cresce da un rizoma."],
    ["Die Wurzel einer Guave verankert den Baum und ist kein Rhizom.", "The root of a guava anchors the tree and is not a rhizome.", "A raiz de uma goiabeira ancora a árvore e não é um rizoma.", "La raíz de un guayabo ancla el árbol y no es un rizoma.", "La racine d’un goyavier ancre l’arbre et n’est pas un rhizome.", "La radice di un guava àncora l’albero e non è un rizoma."],
  ),
  entry(
    "seed",
    "Seed",
    ["embryo", "endosperm", "fruit"],
    ["Samen", "Seed", "Semente", "Semilla", "Graine", "Seme"],
    ["Der von Hüllen umgebene Embryo der Samenpflanzen.", "The embryo of a seed plant, enclosed in coats.", "O embrião de uma planta com semente, fechado em tegumentos.", "El embrión de una planta con semilla, cerrado en tegumentos.", "L’embryon d’une plante à graines, enfermé dans des téguments.", "L’embrione di una pianta a seme, chiuso in tegumenti."],
    ["Der Samen enthält den Embryo, oft ein Nährgewebe und eine Samenschale. Bei den Blütenpflanzen liegt er in der Frucht.", "The seed contains the embryo, often a food tissue, and a seed coat. In flowering plants it lies inside the fruit.", "A semente contém o embrião, muitas vezes um tecido nutritivo, e um tegumento. Nas plantas com flor fica dentro do fruto.", "La semilla contiene el embrión, a menudo un tejido nutritivo, y un tegumento. En las plantas con flor queda dentro del fruto.", "La graine contient l’embryon, souvent un tissu nourricier, et un tégument. Chez les plantes à fleurs elle est dans le fruit.", "Il seme contiene l’embrione, spesso un tessuto nutritivo, e un tegumento. Nelle piante con fiore sta dentro il frutto."],
    ["Samenpflanzen umfassen Nacktsamer und Blütenpflanzen. Farne und Moose im unteren Teil des Kladogramms bilden keine Samen.", "Seed plants include gymnosperms and flowering plants. Ferns and mosses in the lower part of the cladogram do not form seeds.", "As plantas com semente incluem gimnospermas e plantas com flor. Fetos e musgos na parte de baixo do cladograma não formam sementes.", "Las plantas con semilla incluyen gimnospermas y plantas con flor. Helechos y musgos en la parte baja del cladograma no forman semillas.", "Les plantes à graines comprennent les gymnospermes et les plantes à fleurs. Fougères et mousses dans le bas du cladogramme ne forment pas de graines.", "Le piante a seme comprendono gimnosperme e piante con fiore. Felci e muschi nella parte bassa del cladogramma non formano semi."],
    ["Ein rekalzitranter Same mancher Eugenia verträgt das Austrocknen nicht.", "A recalcitrant seed of some Eugenia does not tolerate drying.", "Uma semente recalcitrante de algumas Eugenia não tolera a secagem.", "Una semilla recalcitrante de algunas Eugenia no tolera el secado.", "Une graine récalcitrante de certaines Eugenia ne tolère pas le dessèchement.", "Un seme recalcitrante di alcune Eugenia non tollera l’essiccazione."],
    ["Die Frucht umschließt den Samen, ist aber die reife Fruchtwand und nicht der Samen selbst.", "The fruit encloses the seed, but it is the ripe fruit wall and not the seed itself.", "O fruto envolve a semente, mas é a parede madura do fruto e não a semente em si.", "El fruto envuelve la semilla, pero es la pared madura del fruto y no la semilla misma.", "Le fruit enferme la graine, mais c’est la paroi mûre du fruit et non la graine elle-même.", "Il frutto racchiude il seme, ma è la parete matura del frutto e non il seme stesso."],
  ),
  entry(
    "sister",
    "Sister group",
    ["clade", "cladogram", "phylogeny"],
    ["Schwestergruppe", "Sister group", "Grupo-irmão", "Grupo hermano", "Groupe frère", "Gruppo fratello"],
    ["Zwei Linien, die an derselben Gabelung auseinandergehen.", "Two lineages that split at the same fork.", "Duas linhagens que se separam na mesma bifurcação.", "Dos linajes que se separan en la misma bifurcación.", "Deux lignées qui se séparent à la même fourche.", "Due linee che si separano nella stessa biforcazione."],
    ["Schwestergruppen sind zwei Kladen, die aus derselben Gabelung hervorgehen. Sie sind näher miteinander verwandt als mit den Zweigen daneben.", "Sister groups are two clades that come from the same fork. They are more closely related to each other than to the branches beside them.", "Grupos-irmãos são dois clados que saem da mesma bifurcação. São mais próximos entre si do que dos ramos ao lado.", "Grupos hermanos son dos clados que salen de la misma bifurcación. Están más emparentados entre sí que con las ramas de al lado.", "Des groupes frères sont deux clades issus de la même fourche. Ils sont plus proches l’un de l’autre que des rameaux d’à côté.", "Gruppi fratelli sono due cladi usciti dalla stessa biforcazione. Sono più affini tra loro che con i rami accanto."],
    ["Im Kladogramm erkennt man sie an der gemeinsamen Gabel. Welche Linie man als Schwester bezeichnet, hängt davon ab, welchen Ast man gerade betrachtet.", "On the cladogram they are recognised by the shared fork. Which line is called the sister depends on which branch one is looking at.", "No cladograma reconhecem-se pela bifurcação comum. Qual a linha chamada irmã depende do ramo que se está a ver.", "En el cladograma se reconocen por la bifurcación común. Qué línea se llama hermana depende de la rama que se esté mirando.", "Sur le cladogramme on les reconnaît à la fourche commune. Quelle lignée est appelée sœur dépend du rameau que l’on regarde.", "Nel cladogramma si riconoscono dalla biforcazione comune. Quale linea si chiama sorella dipende dal ramo che si sta guardando."],
    ["An einer Gabel innerhalb der Myrtengewächse sind die beiden abgehenden Linien Schwestergruppen.", "At a fork inside the myrtle family the two lines that leave it are sister groups.", "Numa bifurcação dentro das mirtáceas as duas linhas que saem são grupos-irmãos.", "En una bifurcación dentro de las mirtáceas las dos líneas que salen son grupos hermanos.", "À une fourche dans les Myrtacées les deux lignées qui en sortent sont des groupes frères.", "A una biforcazione dentro le Mirtacee le due linee che ne escono sono gruppi fratelli."],
    ["Eine Klade umfasst beide Schwestergruppen plus ihren gemeinsamen Vorfahren, nicht nur eine von ihnen.", "A clade includes both sister groups plus their shared ancestor, not only one of them.", "Um clado inclui os dois grupos-irmãos mais o antepassado comum, não só um deles.", "Un clado incluye los dos grupos hermanos más el antepasado común, no solo uno de ellos.", "Un clade inclut les deux groupes frères plus leur ancêtre commun, non un seul d’entre eux.", "Un clade include entrambi i gruppi fratelli più l’antenato comune, non uno solo di essi."],
  ),
  entry(
    "stamen",
    "Stamen",
    ["anther", "flower", "pollen"],
    ["Staubblatt", "Stamen", "Estame", "Estambre", "Étamine", "Stame"],
    ["Das pollenbildende Organ der Blüte.", "The pollen-forming organ of the flower.", "O órgão da flor que forma o pólen.", "El órgano de la flor que forma el polen.", "L’organe de la fleur qui forme le pollen.", "L’organo del fiore che forma il polline."],
    ["Das Staubblatt besteht aus Staubfaden und Anthere. In der Anthere entsteht der Pollen.", "The stamen consists of a filament and an anther. Pollen forms in the anther.", "O estame é formado por filete e antera. Na antera forma-se o pólen.", "El estambre consta de filamento y antera. En la antera se forma el polen.", "L’étamine se compose d’un filet et d’une anthère. Le pollen se forme dans l’anthère.", "Lo stame è formato da filamento e antera. Nell’antera si forma il polline."],
    ["Zahl und Stellung der Staubblätter beschreiben Familien. Bei den Myrtengewächsen sind es meist viele.", "The number and position of the stamens describe families. In the myrtle family there are usually many.", "O número e a posição dos estames descrevem famílias. Nas mirtáceas são em geral muitos.", "El número y la posición de los estambres describen familias. En las mirtáceas suelen ser muchos.", "Le nombre et la position des étamines décrivent des familles. Chez les Myrtacées elles sont en général nombreuses.", "Numero e posizione degli stami descrivono le famiglie. Nelle Mirtacee sono di solito molti."],
    ["Eine offene Myrtenblüte zeigt einen dichten Kranz von Staubblättern.", "An open myrtle flower shows a dense ring of stamens.", "Uma flor de mirta aberta mostra um anel denso de estames.", "Una flor de mirto abierta muestra un anillo denso de estambres.", "Une fleur de myrte ouverte montre un anneau dense d’étamines.", "Un fiore di mirto aperto mostra un anello denso di stami."],
    ["Die Narbe gehört zum Fruchtblatt, nicht zum Staubblatt.", "The stigma belongs to the carpel, not to the stamen.", "O estigma pertence ao carpelo, não ao estame.", "El estigma pertenece al carpelo, no al estambre.", "Le stigmate appartient au carpelle, non à l’étamine.", "Lo stigma appartiene al carpello, non allo stame."],
  ),
  entry(
    "stoma",
    "Stoma",
    ["leaf", "cuticle", "photosynthesis"],
    ["Spaltöffnung", "Stoma", "Estoma", "Estoma", "Stomate", "Stoma"],
    ["Eine regulierbare Pore in der Oberhaut des Blatts.", "A pore in the leaf epidermis that can open and close.", "Um poro na epiderme da folha que abre e fecha.", "Un poro en la epidermis de la hoja que abre y cierra.", "Un pore de l’épiderme de la feuille qui s’ouvre et se ferme.", "Un poro nell’epidermide della foglia che si apre e si chiude."],
    ["Die Spaltöffnung lässt Kohlendioxid ins Blatt und Wasserdampf hinaus. Zwei Schließzellen regeln die Weite.", "The stoma lets carbon dioxide into the leaf and water vapour out. Two guard cells set the width.", "O estoma deixa entrar dióxido de carbono na folha e sair vapor de água. Duas células-guarda regulam a abertura.", "El estoma deja entrar dióxido de carbono en la hoja y salir vapor de agua. Dos células oclusivas regulan la abertura.", "Le stomate laisse entrer le dioxyde de carbone dans la feuille et sortir la vapeur d’eau. Deux cellules de garde règlent l’ouverture.", "Lo stoma lascia entrare diossido di carbonio nella foglia e uscire vapore acqueo. Due cellule di guardia regolano l’apertura."],
    ["Die Cuticula selbst ist kaum durchlässig. Bei Trockenheit schließen sich die Spalten, auch bei einem Xerophyten.", "The cuticle itself is hardly permeable. In drought the pores close, including on a xerophyte.", "A própria cutícula é pouco permeável. Na seca os poros fecham-se, também num xerófito.", "La propia cutícula es poco permeable. En la sequía los poros se cierran, también en un xerófito.", "La cuticule elle-même est peu perméable. En cas de sécheresse les pores se ferment, y compris chez un xérophyte.", "La cuticola stessa è poco permeabile. Nella siccità i pori si chiudono, anche in uno xerofita."],
    ["Auf der Blattunterseite einer Myrte liegen zahlreiche Spaltöffnungen.", "The underside of a myrtle leaf carries numerous stomata.", "A página inferior de uma folha de mirta tem numerosos estomas.", "El envés de una hoja de mirto tiene numerosos estomas.", "Le dessous d’une feuille de myrte porte de nombreux stomates.", "La pagina inferiore di una foglia di mirto porta numerosi stomi."],
    ["Ohne geöffnete Spaltöffnungen fehlt der Photosynthese das Kohlendioxid aus der Luft.", "Without open stomata, photosynthesis lacks carbon dioxide from the air.", "Sem estomas abertos falta à fotossíntese o dióxido de carbono do ar.", "Sin estomas abiertos a la fotosíntesis le falta el dióxido de carbono del aire.", "Sans stomates ouverts, la photosynthèse manque de dioxyde de carbone de l’air.", "Senza stomi aperti alla fotosintesi manca il diossido di carbonio dell’aria."],
  ),
  entry(
    "subtribe",
    "Subtribe",
    ["tribe", "genus", "rank"],
    ["Subtribus", "Subtribe", "Subtribo", "Subtribu", "Sous-tribu", "Sottotribù"],
    ["Rang zwischen Tribus und Gattung.", "The rank between tribe and genus.", "Categoria entre a tribo e o género.", "Rango entre la tribu y el género.", "Rang entre la tribu et le genre.", "Rango tra la tribù e il genere."],
    ["Die Subtribus gliedert eine Tribus in engere Gruppen von Gattungen. Der Name endet oft auf -inae.", "A subtribe divides a tribe into tighter groups of genera. The name often ends in -inae.", "A subtribo divide uma tribo em grupos mais estreitos de géneros. O nome termina muitas vezes em -inae.", "La subtribu divide una tribu en grupos más estrechos de géneros. El nombre termina a menudo en -inae.", "La sous-tribu divise une tribu en groupes plus serrés de genres. Le nom se termine souvent en -inae.", "La sottotribù divide una tribù in gruppi più stretti di generi. Il nome termina spesso in -inae."],
    ["Im Kladogramm der Myrten liegen unter der Tribus Myrteae mehrere Subtriben, darunter Eugeniinae und Pliniinae.", "On the myrtle cladogram several subtribes lie under the tribe Myrteae, including Eugeniinae and Pliniinae.", "No cladograma das mirtas ficam várias subtribos sob a tribo Myrteae, entre elas Eugeniinae e Pliniinae.", "En el cladograma de los mirtos hay varias subtribus bajo la tribu Myrteae, entre ellas Eugeniinae y Pliniinae.", "Sur le cladogramme des myrtes plusieurs sous-tribus se trouvent sous la tribu des Myrteae, dont les Eugeniinae et les Pliniinae.", "Nel cladogramma dei mirti diverse sottotribù stanno sotto la tribù Myrteae, tra cui Eugeniinae e Pliniinae."],
    ["Pliniinae umfasst unter anderem Plinia und Myrciaria.", "Pliniinae includes Plinia and Myrciaria, among others.", "Pliniinae inclui, entre outras, Plinia e Myrciaria.", "Pliniinae incluye, entre otras, Plinia y Myrciaria.", "Les Pliniinae comprennent notamment Plinia et Myrciaria.", "Le Pliniinae comprendono tra le altre Plinia e Myrciaria."],
    ["Die Tribus steht eine Stufe darüber und fasst die Subtriben.", "The tribe stands one level above and gathers the subtribes.", "A tribo fica um nível acima e reúne as subtribos.", "La tribu está un nivel por encima y reúne las subtribus.", "La tribu est un niveau au-dessus et réunit les sous-tribus.", "La tribù sta un livello sopra e riunisce le sottotribù."],
  ),
  entry(
    "synonym",
    "Synonym (taxonomy)",
    ["scientific-name", "nomenclature", "taxon"],
    ["Synonym", "Synonym", "Sinónimo", "Sinónimo", "Synonyme", "Sinonimo"],
    ["Ein anderer wissenschaftlicher Name für dasselbe Taxon.", "Another scientific name for the same taxon.", "Outro nome científico para o mesmo táxon.", "Otro nombre científico para el mismo taxón.", "Un autre nom scientifique pour le même taxon.", "Un altro nome scientifico per lo stesso taxon."],
    ["Ein Synonym ist ein veröffentlichter Name, der nicht der heute geltende Name desselben Taxons ist. Oft ist es ein älterer Name.", "A synonym is a published name that is not the name currently accepted for the same taxon. It is often an older name.", "Um sinónimo é um nome publicado que não é o nome hoje aceite para o mesmo táxon. Muitas vezes é um nome mais antigo.", "Un sinónimo es un nombre publicado que no es el nombre hoy aceptado para el mismo taxón. A menudo es un nombre más antiguo.", "Un synonyme est un nom publié qui n’est pas le nom aujourd’hui accepté pour le même taxon. C’est souvent un nom plus ancien.", "Un sinonimo è un nome pubblicato che non è il nome oggi accettato per lo stesso taxon. Spesso è un nome più antico."],
    ["Die Suche im Kladogramm findet auch Synonyme und öffnet das Taxon unter dem geltenden Namen.", "Search on the cladogram also finds synonyms and opens the taxon under the accepted name.", "A pesquisa no cladograma também encontra sinónimos e abre o táxon sob o nome aceite.", "La búsqueda en el cladograma también encuentra sinónimos y abre el taxón bajo el nombre aceptado.", "La recherche du cladogramme trouve aussi les synonymes et ouvre le taxon sous le nom accepté.", "La ricerca nel cladogramma trova anche i sinonimi e apre il taxon sotto il nome accettato."],
    ["Steht eine Art heute in einer anderen Gattung, wird der alte Artname zum Synonym.", "If a species is placed in another genus today, the old species name becomes a synonym.", "Se uma espécie passa hoje para outro género, o antigo nome torna-se sinónimo.", "Si una especie pasa hoy a otro género, el nombre antiguo se vuelve sinónimo.", "Si une espèce est placée aujourd’hui dans un autre genre, l’ancien nom devient un synonyme.", "Se una specie è posta oggi in un altro genere, il vecchio nome diventa un sinonimo."],
    ["Der Trivialname ist kein Synonym. Ein Synonym ist ein wissenschaftlicher Name.", "A common name is not a synonym. A synonym is a scientific name.", "O nome comum não é um sinónimo. Um sinónimo é um nome científico.", "El nombre común no es un sinónimo. Un sinónimo es un nombre científico.", "Le nom vernaculaire n’est pas un synonyme. Un synonyme est un nom scientifique.", "Il nome comune non è un sinonimo. Un sinonimo è un nome scientifico."],
  ),
  entry(
    "taxon",
    "Taxon",
    ["rank", "clade", "scientific-name"],
    ["Taxon", "Taxon", "Táxon", "Taxón", "Taxon", "Taxon"],
    ["Eine benannte Einheit der Systematik.", "A named unit of classification.", "Uma unidade nomeada da classificação.", "Una unidad con nombre de la clasificación.", "Une unité nommée de la classification.", "Un’unità nominata della classificazione."],
    ["Ein Taxon ist eine als Einheit benannte Gruppe, gleich auf welcher Rangstufe: eine Familie, eine Gattung oder eine Art.", "A taxon is a group named as a unit, at whatever rank: a family, a genus or a species.", "Um táxon é um grupo nomeado como unidade, em qualquer categoria: uma família, um género ou uma espécie.", "Un taxón es un grupo nombrado como unidad, en cualquier rango: una familia, un género o una especie.", "Un taxon est un groupe nommé comme une unité, à quelque rang que ce soit : une famille, un genre ou une espèce.", "Un taxon è un gruppo nominato come unità, a qualunque rango: una famiglia, un genere o una specie."],
    ["Im Kladogramm ist jeder beschriftete Knoten ein Taxon. Öffnet man ihn, erscheinen Rang, Namen und, wo vorhanden, Darwin-Core-Felder.", "On the cladogram every labelled node is a taxon. Opening it shows rank, names and, where they exist, Darwin Core fields.", "No cladograma cada nó legendado é um táxon. Ao abri-lo aparecem categoria, nomes e, quando existem, campos Darwin Core.", "En el cladograma cada nudo etiquetado es un taxón. Al abrirlo aparecen rango, nombres y, si existen, campos Darwin Core.", "Sur le cladogramme chaque nœud légendé est un taxon. En l’ouvrant on voit le rang, les noms et, s’ils existent, des champs Darwin Core.", "Nel cladogramma ogni nodo etichettato è un taxon. Aprendolo compaiono rango, nomi e, se esistono, campi Darwin Core."],
    ["Myrtaceae, Eugenia und Eugenia uniflora sind drei Taxa auf drei Rängen.", "Myrtaceae, Eugenia and Eugenia uniflora are three taxa at three ranks.", "Myrtaceae, Eugenia e Eugenia uniflora são três táxones em três categorias.", "Myrtaceae, Eugenia y Eugenia uniflora son tres taxones en tres rangos.", "Myrtaceae, Eugenia et Eugenia uniflora sont trois taxons à trois rangs.", "Myrtaceae, Eugenia ed Eugenia uniflora sono tre taxa a tre ranghi."],
    ["Nicht jede Klade muss schon einen eigenen Namen und damit ein Taxon sein.", "Not every clade already has a name of its own, and therefore a taxon.", "Nem todo o clado tem já um nome próprio e, portanto, um táxon.", "No todo clado tiene ya un nombre propio y, por tanto, un taxón.", "Tout clade n’a pas déjà un nom propre et donc un taxon.", "Non ogni clade ha già un nome proprio e quindi un taxon."],
  ),
  entry(
    "taxonomy",
    "Taxonomy (biology)",
    ["taxon", "nomenclature", "phylogeny"],
    ["Taxonomie", "Taxonomy", "Taxonomia", "Taxonomía", "Taxonomie", "Tassonomia"],
    ["Das Benennen und Einordnen der Lebewesen.", "The naming and arranging of living things.", "O nomear e ordenar dos seres vivos.", "El nombrar y ordenar de los seres vivos.", "Le fait de nommer et d’ordonner les êtres vivants.", "Il nominare e ordinare gli esseri viventi."],
    ["Taxonomie ordnet die Lebewesen in Taxa und gibt ihnen Namen nach den Regeln der Nomenklatur.", "Taxonomy arranges living things into taxa and gives them names under the rules of nomenclature.", "A taxonomia ordena os seres vivos em táxones e dá-lhes nomes segundo as regras da nomenclatura.", "La taxonomía ordena los seres vivos en taxones y les da nombres según las reglas de la nomenclatura.", "La taxonomie ordonne les êtres vivants en taxons et leur donne des noms selon les règles de la nomenclature.", "La tassonomia ordina gli esseri viventi in taxa e dà loro nomi secondo le regole della nomenclatura."],
    ["Die Phylogenie liefert die Abstammung, an der sich eine heutige Taxonomie ausrichtet. Das Kladogramm zeigt diese Ordnung als Baum.", "Phylogeny supplies the descent on which a present-day taxonomy is aligned. The cladogram shows that order as a tree.", "A filogenia fornece a descendência a que uma taxonomia actual se alinha. O cladograma mostra essa ordem como árvore.", "La filogenia aporta la descendencia a la que se alinea una taxonomía actual. El cladograma muestra ese orden como árbol.", "La phylogénie fournit l’ascendance sur laquelle une taxonomie actuelle s’aligne. Le cladogramme montre cet ordre comme un arbre.", "La filogenesi fornisce la discendenza a cui si allinea una tassonomia attuale. Il cladogramma mostra quell’ordine come albero."],
    ["Die Stellung von Syzygium in den Myrtengewächsen ist eine taxonomische Aussage.", "The place of Syzygium in the myrtle family is a taxonomic statement.", "A posição de Syzygium nas mirtáceas é uma afirmação taxonómica.", "La posición de Syzygium en las mirtáceas es una afirmación taxonómica.", "La place de Syzygium dans les Myrtacées est une affirmation taxonomique.", "Il posto di Syzygium nelle Mirtacee è un’affermazione tassonomica."],
    ["Ein Synonym erinnert daran, dass die Taxonomie Namen auch wieder verwirft.", "A synonym is a reminder that taxonomy also sets names aside.", "Um sinónimo lembra que a taxonomia também põe nomes de lado.", "Un sinónimo recuerda que la taxonomía también deja nombres de lado.", "Un synonyme rappelle que la taxonomie met aussi des noms de côté.", "Un sinonimo ricorda che la tassonomia mette anche dei nomi da parte."],
  ),
  entry(
    "tribe",
    "Tribe (biology)",
    ["subtribe", "family", "rank"],
    ["Tribus", "Tribe", "Tribo", "Tribu", "Tribu", "Tribù"],
    ["Rang zwischen Unterfamilie und Gattung.", "The rank between subfamily and genus.", "Categoria entre a subfamília e o género.", "Rango entre la subfamilia y el género.", "Rang entre la sous-famille et le genre.", "Rango tra la sottofamiglia e il genere."],
    ["Die Tribus fasst Gattungen innerhalb einer Familie. Der Pflanzenname endet oft auf -eae.", "A tribe gathers genera within a family. The plant name often ends in -eae.", "A tribo reúne géneros dentro de uma família. O nome botânico termina muitas vezes em -eae.", "La tribu reúne géneros dentro de una familia. El nombre botánico termina a menudo en -eae.", "La tribu réunit des genres au sein d’une famille. Le nom botanique se termine souvent en -eae.", "La tribù riunisce generi dentro una famiglia. Il nome botanico termina spesso in -eae."],
    ["Im Kladogramm ist Myrteae die große Tribus, in der die meisten fruchttragenden Myrten der Ansicht stehen, gegliedert in Subtriben.", "On the cladogram Myrteae is the large tribe in which most of the fruiting myrtles of the view stand, divided into subtribes.", "No cladograma Myrteae é a grande tribo em que estão a maioria das mirtas de fruto desta vista, dividida em subtribos.", "En el cladograma Myrteae es la gran tribu en la que están la mayoría de los mirtos de fruto de esta vista, dividida en subtribus.", "Sur le cladogramme les Myrteae sont la grande tribu où se trouvent la plupart des myrtes à fruits de cette vue, divisée en sous-tribus.", "Nel cladogramma Myrteae è la grande tribù in cui stanno la maggior parte dei mirti da frutto di questa vista, divisa in sottotribù."],
    ["Eugeniinae ist eine Subtribus innerhalb der Tribus Myrteae.", "Eugeniinae is a subtribe within the tribe Myrteae.", "Eugeniinae é uma subtribo dentro da tribo Myrteae.", "Eugeniinae es una subtribu dentro de la tribu Myrteae.", "Les Eugeniinae sont une sous-tribu dans la tribu des Myrteae.", "Le Eugeniinae sono una sottotribù dentro la tribù Myrteae."],
    ["Die Familie Myrtaceae steht über der Tribus.", "The family Myrtaceae stands above the tribe.", "A família Myrtaceae fica acima da tribo.", "La familia Myrtaceae está por encima de la tribu.", "La famille des Myrtaceae est au-dessus de la tribu.", "La famiglia Myrtaceae sta sopra la tribù."],
  ),
  entry(
    "common-name",
    "Common name",
    ["scientific-name", "species", "synonym"],
    ["Trivialname", "Common name", "Nome comum", "Nombre común", "Nom vernaculaire", "Nome comune"],
    ["Der alltägliche Name in einer Sprache.", "The everyday name in a language.", "O nome do dia a dia numa língua.", "El nombre cotidiano en una lengua.", "Le nom de tous les jours dans une langue.", "Il nome di tutti i giorni in una lingua."],
    ["Der Trivialname ist der Name, den Menschen in einer Sprache gebrauchen. Er ist nicht eindeutig und folgt nicht den Regeln der Nomenklatur.", "A common name is the name people use in a language. It is not unique and does not follow the rules of nomenclature.", "O nome comum é o nome que as pessoas usam numa língua. Não é único e não segue as regras da nomenclatura.", "El nombre común es el nombre que la gente usa en una lengua. No es único y no sigue las reglas de la nomenclatura.", "Le nom vernaculaire est le nom que les gens utilisent dans une langue. Il n’est pas unique et ne suit pas les règles de la nomenclature.", "Il nome comune è il nome che la gente usa in una lingua. Non è unico e non segue le regole della nomenclatura."],
    ["Die Suche im Kladogramm findet Trivialnamen in den hinterlegten Sprachen und springt zum wissenschaftlichen Taxon.", "Search on the cladogram finds common names in the stored languages and jumps to the scientific taxon.", "A pesquisa no cladograma encontra nomes comuns nas línguas guardadas e salta para o táxon científico.", "La búsqueda en el cladograma encuentra nombres comunes en las lenguas guardadas y salta al taxón científico.", "La recherche du cladogramme trouve les noms vernaculaires dans les langues enregistrées et saute au taxon scientifique.", "La ricerca nel cladogramma trova i nomi comuni nelle lingue registrate e salta al taxon scientifico."],
    ["Pitanga, Guave und Jaboticaba sind Trivialnamen.", "Pitanga, guava and jaboticaba are common names.", "Pitanga, goiaba e jabuticaba são nomes comuns.", "Pitanga, guayaba y jaboticaba son nombres comunes.", "Pitanga, goyave et jaboticaba sont des noms vernaculaires.", "Pitanga, guava e jaboticaba sono nomi comuni."],
    ["Eugenia uniflora ist der wissenschaftliche Name, nicht der Trivialname.", "Eugenia uniflora is the scientific name, not the common name.", "Eugenia uniflora é o nome científico, não o nome comum.", "Eugenia uniflora es el nombre científico, no el nombre común.", "Eugenia uniflora est le nom scientifique, non le nom vernaculaire.", "Eugenia uniflora è il nome scientifico, non il nome comune."],
  ),
  entry(
    "rootstock",
    "Rootstock",
    ["grafting", "scion", "cambium"],
    ["Unterlage", "Rootstock", "Porta-enxerto", "Portainjerto", "Porte-greffe", "Portainnesto"],
    ["Der bewurzelte Partner der Veredelung.", "The rooted partner in a graft.", "O parceiro enraizado da enxertia.", "El socio enraizado del injerto.", "Le partenaire raciné de la greffe.", "Il partner radicato dell’innesto."],
    ["Die Unterlage ist der Teil mit den Wurzeln. Sie trägt das Edelreis und beeinflusst Wuchs und Standort.", "The rootstock is the part with the roots. It carries the scion and influences growth and site.", "O porta-enxerto é a parte com as raízes. Sustenta o garfo e influencia o vigor e o lugar.", "El portainjerto es la parte con las raíces. Sostiene la púa e influye en el vigor y el lugar.", "Le porte-greffe est la partie avec les racines. Il porte le greffon et influence la vigueur et le lieu.", "Il portainnesto è la parte con le radici. Porta la marza e influenza vigore e luogo."],
    ["Die Verwachsung gelingt am Kambium. Im Kladogramm sind passende Paare als Beispiele genannt, nicht als Anbauvorschrift.", "The join succeeds at the cambium. On the cladogram suitable pairs are named as examples, not as a growing rule.", "A união faz-se no câmbio. No cladograma os pares adequados são exemplos, não uma regra de cultivo.", "La unión se hace en el cambium. En el cladograma los pares adecuados son ejemplos, no una regla de cultivo.", "La soudure se fait au cambium. Sur le cladogramme les paires convenables sont des exemples, non une règle de culture.", "L’unione avviene nel cambio. Nel cladogramma le coppie adatte sono esempi, non una regola di coltivazione."],
    ["Eine Sämlingsunterlage trägt die Wurzel, das Edelreis die gewünschte Sorte.", "A seedling rootstock carries the root; the scion carries the variety wanted.", "Um porta-enxerto de sementeira traz a raiz; o garfo traz a variedade desejada.", "Un portainjerto de semilla trae la raíz; la púa trae la variedad deseada.", "Un porte-greffe de semis porte la racine ; le greffon porte la variété voulue.", "Un portainnesto da seme porta la radice; la marza porta la varietà voluta."],
    ["Ohne Kontakt der beiden Kambien verwächst die Unterlage nicht mit dem Edelreis.", "Without contact between the two cambia, the rootstock does not join the scion.", "Sem contacto dos dois câmbios o porta-enxerto não se une ao garfo.", "Sin contacto de los dos cambium el portainjerto no se une a la púa.", "Sans contact des deux cambiums, le porte-greffe ne s’unit pas au greffon.", "Senza contatto dei due cambi il portainnesto non si unisce alla marza."],
  ),
  entry(
    "subfamily",
    "Subfamily",
    ["family", "tribe", "rank"],
    ["Unterfamilie", "Subfamily", "Subfamília", "Subfamilia", "Sous-famille", "Sottofamiglia"],
    ["Rang zwischen Familie und Tribus.", "The rank between family and tribe.", "Categoria entre a família e a tribo.", "Rango entre la familia y la tribu.", "Rang entre la famille et la tribu.", "Rango tra la famiglia e la tribù."],
    ["Die Unterfamilie gliedert eine große Familie. Der Pflanzenname endet oft auf -oideae.", "A subfamily divides a large family. The plant name often ends in -oideae.", "A subfamília divide uma família grande. O nome botânico termina muitas vezes em -oideae.", "La subfamilia divide una familia grande. El nombre botánico termina a menudo en -oideae.", "La sous-famille divise une grande famille. Le nom botanique se termine souvent en -oideae.", "La sottofamiglia divide una famiglia grande. Il nome botanico termina spesso in -oideae."],
    ["Im Kladogramm der Myrtengewächse liegt Myrtoideae als Unterfamilie über der Tribus Myrteae.", "On the myrtle cladogram Myrtoideae lies as a subfamily above the tribe Myrteae.", "No cladograma das mirtáceas Myrtoideae fica como subfamília acima da tribo Myrteae.", "En el cladograma de las mirtáceas Myrtoideae queda como subfamilia por encima de la tribu Myrteae.", "Sur le cladogramme des Myrtacées les Myrtoideae sont une sous-famille au-dessus de la tribu des Myrteae.", "Nel cladogramma delle Mirtacee Myrtoideae sta come sottofamiglia sopra la tribù Myrteae."],
    ["Psiloxyloideae ist die andere Unterfamilie neben den Myrtoideae.", "Psiloxyloideae is the other subfamily beside Myrtoideae.", "Psiloxyloideae é a outra subfamília ao lado de Myrtoideae.", "Psiloxyloideae es la otra subfamilia junto a Myrtoideae.", "Les Psiloxyloideae sont l’autre sous-famille à côté des Myrtoideae.", "Le Psiloxyloideae sono l’altra sottofamiglia accanto a Myrtoideae."],
    ["Die Tribus ist die nächste Stufe unter der Unterfamilie.", "The tribe is the next level under the subfamily.", "A tribo é o nível seguinte abaixo da subfamília.", "La tribu es el nivel siguiente bajo la subfamilia.", "La tribu est le niveau suivant sous la sous-famille.", "La tribù è il livello successivo sotto la sottofamiglia."],
  ),
  entry(
    "grafting",
    "Grafting",
    ["scion", "rootstock", "cambium"],
    ["Veredelung", "Grafting", "Enxertia", "Injerto", "Greffe", "Innesto"],
    ["Das Verbinden von Edelreis und Unterlage zu einer Pflanze.", "Joining a scion and a rootstock into one plant.", "A união de um garfo e de um porta-enxerto numa só planta.", "La unión de una púa y un portainjerto en una sola planta.", "L’union d’un greffon et d’un porte-greffe en une seule plante.", "L’unione di una marza e di un portainnesto in una sola pianta."],
    ["Bei der Veredelung wird ein Edelreis so auf eine Unterlage gesetzt, dass die Kambien verwachsen. Krone und Wurzel bleiben verschiedene Sorten oder Arten.", "In grafting a scion is set on a rootstock so that the cambia join. Crown and root remain different varieties or species.", "Na enxertia um garfo é colocado num porta-enxerto de modo que os câmbios se unam. Copa e raiz continuam variedades ou espécies diferentes.", "En el injerto una púa se coloca sobre un portainjerto de modo que los cambium se unan. Copa y raíz siguen siendo variedades o especies distintas.", "Dans la greffe un greffon est posé sur un porte-greffe de façon que les cambiums s’unissent. Houppier et racine restent des variétés ou des espèces différentes.", "Nell’innesto una marza si pone su un portainnesto così che i cambi si uniscano. Chioma e radice restano varietà o specie diverse."],
    ["Nahe Verwandtschaft macht das Verwachsen wahrscheinlicher. Die Beispiele im Kladogramm, etwa unter Psidium, Plinia oder Syzygium, sind lokale Hinweise und keine Anleitung.", "Close relationship makes the join more likely. The examples on the cladogram, for instance under Psidium, Plinia or Syzygium, are local notes and not instructions.", "O parentesco próximo torna a união mais provável. Os exemplos no cladograma, por exemplo sob Psidium, Plinia ou Syzygium, são notas locais e não instruções.", "El parentesco próximo hace la unión más probable. Los ejemplos del cladograma, por ejemplo bajo Psidium, Plinia o Syzygium, son notas locales y no instrucciones.", "La parenté proche rend la soudure plus probable. Les exemples du cladogramme, par exemple sous Psidium, Plinia ou Syzygium, sont des notes locales et non un mode d’emploi.", "La parentela stretta rende l’unione più probabile. Gli esempi del cladogramma, per esempio sotto Psidium, Plinia o Syzygium, sono note locali e non istruzioni."],
    ["Unterlage und Edelreis müssen mit dem Kambium aufeinanderliegen.", "Rootstock and scion must lie against each other at the cambium.", "Porta-enxerto e garfo têm de ficar juntos pelo câmbio.", "Portainjerto y púa tienen que quedar juntos por el cambium.", "Porte-greffe et greffon doivent se toucher par le cambium.", "Portainnesto e marza devono toccarsi nel cambio."],
    ["Die Kompatibilität sagt, wie verlässlich diese Verbindung bei einem bestimmten Paar gilt.", "Compatibility says how reliable that join is for a given pair.", "A compatibilidade diz quão fiável é essa união num par determinado.", "La compatibilidad dice cuán fiable es esa unión en un par determinado.", "La compatibilité dit combien cette soudure est fiable pour une paire donnée.", "La compatibilità dice quanto è affidabile quell’unione per una data coppia."],
  ),
  entry(
    "variety",
    "Variety (botany)",
    ["species", "rank", "scientific-name"],
    ["Varietät", "Variety", "Variedade", "Variedad", "Variété", "Varietà"],
    ["Eine Rangstufe unter der Art, oder im Anbau eine ausgewählte Form.", "A rank below the species, or, in cultivation, a selected form.", "Uma categoria abaixo da espécie, ou, no cultivo, uma forma seleccionada.", "Un rango bajo la especie o, en cultivo, una forma seleccionada.", "Un rang sous l’espèce ou, en culture, une forme sélectionnée.", "Un rango sotto la specie o, in coltivazione, una forma selezionata."],
    ["Botanisch ist eine Varietät eine Rangstufe unter der Art, abgekürzt var. Im Anbau meint man oft eine Sorte. Der Sortenname ist kein wissenschaftlicher Artname.", "Botanically a variety is a rank below the species, abbreviated var. In cultivation the word often means a cultivar. A cultivar name is not a scientific species name.", "Em botânica uma variedade é uma categoria abaixo da espécie, abreviada var. No cultivo a palavra significa muitas vezes uma cultivar. O nome da cultivar não é um nome científico de espécie.", "En botánica una variedad es un rango bajo la especie, abreviado var. En cultivo la palabra significa a menudo un cultivar. El nombre del cultivar no es un nombre científico de especie.", "En botanique une variété est un rang sous l’espèce, abrégé var. En culture le mot désigne souvent un cultivar. Le nom du cultivar n’est pas un nom scientifique d’espèce.", "In botanica una varietà è un rango sotto la specie, abbreviato var. In coltivazione la parola indica spesso una cultivar. Il nome della cultivar non è un nome scientifico di specie."],
    ["Das Kladogramm zeigt Arten und höhere Gruppen, nicht die einzelnen Sorten einer Obstart.", "The cladogram shows species and higher groups, not the single cultivars of a fruit crop.", "O cladograma mostra espécies e grupos superiores, não as cultivares isoladas de uma fruteira.", "El cladograma muestra especies y grupos superiores, no los cultivares aislados de un frutal.", "Le cladogramme montre des espèces et des groupes supérieurs, non les cultivars isolés d’un fruitier.", "Il cladogramma mostra specie e gruppi superiori, non le singole cultivar di una pianta da frutto."],
    ["Psidium guajava var. etwas wäre eine botanische Varietät unter der Art.", "Psidium guajava var. something would be a botanical variety under the species.", "Psidium guajava var. alguma coisa seria uma variedade botânica sob a espécie.", "Psidium guajava var. algo sería una variedad botánica bajo la especie.", "Psidium guajava var. quelque chose serait une variété botanique sous l’espèce.", "Psidium guajava var. qualcosa sarebbe una varietà botanica sotto la specie."],
    ["Ein Edelreis trägt oft eine Sorte, während die Art im Stammbaum Psidium guajava bleibt.", "A scion often carries a cultivar, while the species on the family tree remains Psidium guajava.", "Um garfo traz muitas vezes uma cultivar, enquanto a espécie na árvore continua Psidium guajava.", "Una púa lleva a menudo un cultivar, mientras la especie en el árbol sigue siendo Psidium guajava.", "Un greffon porte souvent un cultivar, tandis que l’espèce dans l’arbre reste Psidium guajava.", "Una marza porta spesso una cultivar, mentre la specie nell’albero resta Psidium guajava."],
  ),
  entry(
    "growth",
    "Habit (biology)",
    ["habit", "origin", "family"],
    ["Wuchs", "Growth form", "Porte", "Porte", "Port", "Portamento"],
    ["Baum oder Strauch, immergrün oder laubwerfend.", "Tree or shrub, evergreen or deciduous.", "Árvore ou arbusto, perene ou caduco.", "Árbol o arbusto, perenne o caduco.", "Arbre ou arbuste, toujours vert ou caduc.", "Albero o arbusto, sempreverde o caducifoglio."],
    ["Der Wuchs fasst die Gestalt zusammen: Baum oder Strauch, immergrün oder laubwerfend, aufrecht oder ausgebreitet.", "Growth form sums up the shape: tree or shrub, evergreen or deciduous, upright or spreading.", "O porte resume a forma: árvore ou arbusto, perene ou caduco, erecto ou alargado.", "El porte resume la forma: árbol o arbusto, perenne o caduco, erguido o extendido.", "Le port résume la forme : arbre ou arbuste, toujours vert ou caduc, dressé ou étalé.", "Il portamento riassume la forma: albero o arbusto, sempreverde o caducifoglio, eretto o espanso."],
    ["In der Übersicht eines Taxons steht er neben Herkunft und Frucht. Er beschreibt die Pflanze und verschiebt ihre Stelle im Stammbaum nicht.", "In a taxon’s overview it stands beside origin and fruit. It describes the plant and does not move its place on the family tree.", "Na ficha de um táxon fica ao lado da origem e do fruto. Descreve a planta e não muda o lugar dela na árvore genealógica.", "En la ficha de un taxón queda junto al origen y el fruto. Describe la planta y no cambia su lugar en el árbol genealógico.", "Dans la fiche d’un taxon il est à côté de l’origine et du fruit. Il décrit la plante et ne change pas sa place dans l’arbre généalogique.", "Nella scheda di un taxon sta accanto a origine e frutto. Descrive la pianta e non cambia il suo posto nell’albero genealogico."],
    ["Viele Syzygium-Arten wachsen als immergrüne Bäume.", "Many Syzygium species grow as evergreen trees.", "Muitas espécies de Syzygium crescem como árvores perenes.", "Muchas especies de Syzygium crecen como árboles perennes.", "Beaucoup d’espèces de Syzygium poussent en arbres toujours verts.", "Molte specie di Syzygium crescono come alberi sempreverdi."],
    ["Der Habitus ist dasselbe in einem Wort: die allgemeine Gestalt.", "Habit is the same idea in one word: the overall form.", "O hábito é a mesma ideia numa palavra: a forma geral.", "El hábito es la misma idea en una palabra: la forma general.", "Le port est la même idée en un mot : la forme générale.", "Il portamento è la stessa idea in una parola: la forma generale."],
  ),
  entry(
    "root",
    "Root",
    ["rhizome", "rootstock", "mycorrhiza"],
    ["Wurzel", "Root", "Raiz", "Raíz", "Racine", "Radice"],
    ["Das Organ, das die Pflanze verankert und Wasser aufnimmt.", "The organ that anchors the plant and takes up water.", "O órgão que ancora a planta e absorve água.", "El órgano que ancla la planta y absorbe agua.", "L’organe qui ancre la plante et absorbe l’eau.", "L’organo che àncora la pianta e assorbe acqua."],
    ["Die Wurzel verankert die Pflanze und nimmt Wasser und Nährsalze auf. Sie hat keine Blätter und keine Knoten wie ein Spross.", "The root anchors the plant and takes up water and mineral nutrients. It has no leaves and no nodes as a shoot does.", "A raiz ancora a planta e absorve água e sais. Não tem folhas nem nós como um caule.", "La raíz ancla la planta y absorbe agua y sales. No tiene hojas ni nudos como un tallo.", "La racine ancre la plante et absorbe l’eau et les sels. Elle n’a ni feuilles ni nœuds comme une tige.", "La radice àncora la pianta e assorbe acqua e sali. Non ha foglie né nodi come un fusto."],
    ["Bei der Veredelung bleibt die Wurzel der Unterlage. Eine Mykorrhiza ist ein Pilz an dieser Wurzel, kein zweites Organ der Pflanze.", "In a graft the root remains that of the rootstock. A mycorrhiza is a fungus on that root, not a second organ of the plant.", "Na enxertia a raiz continua a ser a do porta-enxerto. Uma micorriza é um fungo nessa raiz, não um segundo órgão da planta.", "En el injerto la raíz sigue siendo la del portainjerto. Una micorriza es un hongo en esa raíz, no un segundo órgano de la planta.", "Dans une greffe la racine reste celle du porte-greffe. Une mycorhize est un champignon sur cette racine, non un second organe de la plante.", "Nell’innesto la radice resta quella del portainnesto. Una micorriza è un fungo su quella radice, non un secondo organo della pianta."],
    ["Ein Rhizom sieht unterirdisch aus, ist aber ein Spross und keine Wurzel.", "A rhizome looks underground, but it is a shoot and not a root.", "Um rizoma parece subterrâneo, mas é um caule e não uma raiz.", "Un rizoma parece subterráneo, pero es un tallo y no una raíz.", "Un rhizome a l’air souterrain, mais c’est une tige et non une racine.", "Un rizoma sembra sotterraneo, ma è un fusto e non una radice."],
    ["Die Guave auf eigener Wurzel trägt keine fremde Unterlage.", "A guava on its own roots carries no foreign rootstock.", "Uma goiabeira na própria raiz não traz porta-enxerto alheio.", "Un guayabo en su propia raíz no lleva portainjerto ajeno.", "Un goyavier sur ses propres racines ne porte pas de porte-greffe étranger.", "Un guava sulle proprie radici non porta un portainnesto estraneo."],
  ),
  entry(
    "scientific-name",
    "Binomial nomenclature",
    ["species", "genus", "common-name"],
    ["Wissenschaftlicher Name", "Scientific name", "Nome científico", "Nombre científico", "Nom scientifique", "Nome scientifico"],
    ["Der geregelte Name eines Taxons, bei Arten zweiteilig.", "The regulated name of a taxon; for species, two words.", "O nome regulado de um táxon; nas espécies, duas palavras.", "El nombre regulado de un taxón; en las especies, dos palabras.", "Le nom réglementé d’un taxon ; pour les espèces, deux mots.", "Il nome regolato di un taxon; per le specie, due parole."],
    ["Der wissenschaftliche Name einer Art besteht aus Gattungsname und Artbeinamen, etwa Eugenia uniflora. Beide Wörter stehen kursiv.", "The scientific name of a species is a genus name plus a specific epithet, such as Eugenia uniflora. Both words are set in italics.", "O nome científico de uma espécie é o nome do género mais o epíteto específico, como Eugenia uniflora. As duas palavras vão em itálico.", "El nombre científico de una especie es el nombre del género más el epíteto específico, como Eugenia uniflora. Las dos palabras van en cursiva.", "Le nom scientifique d’une espèce est le nom de genre plus l’épithète spécifique, comme Eugenia uniflora. Les deux mots sont en italique.", "Il nome scientifico di una specie è il nome del genere più l’epiteto specifico, come Eugenia uniflora. Le due parole vanno in corsivo."],
    ["Familiennamen wie Myrtaceae stehen nicht kursiv. Die Suche findet den wissenschaftlichen Namen, die Autorenschaft und auch Synonyme.", "Family names such as Myrtaceae are not set in italics. Search finds the scientific name, the authorship and synonyms as well.", "Nomes de família como Myrtaceae não vão em itálico. A pesquisa encontra o nome científico, a autoria e também sinónimos.", "Los nombres de familia como Myrtaceae no van en cursiva. La búsqueda encuentra el nombre científico, la autoría y también sinónimos.", "Les noms de famille comme Myrtaceae ne sont pas en italique. La recherche trouve le nom scientifique, l’autorité et aussi les synonymes.", "I nomi di famiglia come Myrtaceae non vanno in corsivo. La ricerca trova il nome scientifico, l’autorità e anche i sinonimi."],
    ["Psidium guajava ist der wissenschaftliche Name der Guave.", "Psidium guajava is the scientific name of the guava.", "Psidium guajava é o nome científico da goiaba.", "Psidium guajava es el nombre científico de la guayaba.", "Psidium guajava est le nom scientifique de la goyave.", "Psidium guajava è il nome scientifico della guava."],
    ["Guave ist der Trivialname und wechselt je nach Sprache.", "Guava is the common name and changes with the language.", "Goiaba é o nome comum e muda com a língua.", "Guayaba es el nombre común y cambia con la lengua.", "Goyave est le nom vernaculaire et change avec la langue.", "Guava è il nome comune e cambia con la lingua."],
  ),
  entry(
    "xerophyte",
    "Xerophyte",
    ["epiphyte", "cuticle", "stoma"],
    ["Xerophyt", "Xerophyte", "Xerófita", "Xerófito", "Xérophyte", "Xerofita"],
    ["Eine Pflanze trockener Standorte.", "A plant of dry places.", "Uma planta de lugares secos.", "Una planta de lugares secos.", "Une plante des lieux secs.", "Una pianta dei luoghi secchi."],
    ["Ein Xerophyt kommt mit wenig verfügbarem Wasser aus. Dicke Cuticula, kleine Blätter oder ein besonderes Öffnen der Spaltöffnungen gehören zu diesen Anpassungen.", "A xerophyte gets by with little available water. A thick cuticle, small leaves or a particular opening of the stomata are among these adaptations.", "Um xerófito vive com pouca água disponível. Cutícula espessa, folhas pequenas ou uma abertura particular dos estomas estão entre essas adaptações.", "Un xerófito vive con poca agua disponible. Cutícula gruesa, hojas pequeñas o una abertura particular de los estomas están entre esas adaptaciones.", "Un xérophyte vit avec peu d’eau disponible. Cuticule épaisse, petites feuilles ou une ouverture particulière des stomates font partie de ces adaptations.", "Uno xerofita vive con poca acqua disponibile. Cuticola spessa, foglie piccole o un’apertura particolare degli stomi sono tra questi adattamenti."],
    ["Das ist ein Lebensort, keine Klade. Trockenheitsanpassung kommt auf mehreren Ästen des Stammbaums vor.", "This is a way of living, not a clade. Adaptation to drought occurs on several branches of the family tree.", "É um modo de vida, não um clado. A adaptação à seca ocorre em vários ramos da árvore genealógica.", "Es un modo de vida, no un clado. La adaptación a la sequía ocurre en varias ramas del árbol genealógico.", "C’est un mode de vie, non un clade. L’adaptation à la sécheresse se rencontre sur plusieurs rameaux de l’arbre généalogique.", "È un modo di vita, non un clade. L’adattamento alla siccità compare su diversi rami dell’albero genealogico."],
    ["Viele Kakteen sind Xerophyten, ohne mit den Myrtengewächsen nahe verwandt zu sein.", "Many cacti are xerophytes, without being closely related to the myrtle family.", "Muitos cactos são xerófitos, sem serem parentes próximos das mirtáceas.", "Muchos cactus son xerófitos, sin ser parientes próximos de las mirtáceas.", "Beaucoup de cactus sont des xérophytes, sans être proches parents des Myrtacées.", "Molti cactus sono xerofite, senza essere parenti stretti delle Mirtacee."],
    ["Ein Epiphyt sitzt auf einem Baum; er kann zusätzlich trockenheitsangepasst sein, ist aber nicht dasselbe.", "An epiphyte sits on a tree; it may also be adapted to drought, but it is not the same thing.", "Um epífito vive numa árvore; pode também estar adaptado à seca, mas não é a mesma coisa.", "Un epífito vive en un árbol; también puede estar adaptado a la sequía, pero no es lo mismo.", "Un épiphyte vit sur un arbre ; il peut aussi être adapté à la sécheresse, mais ce n’est pas la même chose.", "Un epifita vive su un albero; può anche essere adattato alla siccità, ma non è la stessa cosa."],
  ),
  entry(
    "xylem",
    "Xylem",
    ["phloem", "cambium", "bundle"],
    ["Xylem", "Xylem", "Xilema", "Xilema", "Xylème", "Xilema"],
    ["Das Gewebe, das Wasser von der Wurzel nach oben leitet.", "The tissue that conducts water upward from the root.", "O tecido que conduz a água da raiz para cima.", "El tejido que conduce el agua desde la raíz hacia arriba.", "Le tissu qui conduit l’eau de la racine vers le haut.", "Il tessuto che conduce l’acqua dalla radice verso l’alto."],
    ["Das Xylem leitet Wasser und darin gelöste Salze von den Wurzeln in den Spross. Im Holz der Bäume ist es der feste, tragende Teil.", "Xylem conducts water and dissolved salts from the roots into the shoot. In the wood of trees it is the firm, supporting part.", "O xilema conduz água e sais dissolvidos das raízes para o caule. Na madeira das árvores é a parte firme, de suporte.", "El xilema conduce agua y sales disueltas desde las raíces al tallo. En la madera de los árboles es la parte firme, de sostén.", "Le xylème conduit l’eau et les sels dissous des racines vers la tige. Dans le bois des arbres c’est la partie ferme, porteuse.", "Lo xilema conduce acqua e sali disciolti dalle radici al fusto. Nel legno degli alberi è la parte ferma, portante."],
    ["Das Kambium gibt das Xylem nach innen ab. Jahresringe sind aufeinanderfolgende Schichten dieses Holzes.", "The cambium adds xylem inward. Growth rings are successive layers of this wood.", "O câmbio acrescenta o xilema para dentro. Os anéis de crescimento são camadas sucessivas dessa madeira.", "El cambium añade el xilema hacia dentro. Los anillos de crecimiento son capas sucesivas de esa madera.", "Le cambium ajoute le xylème vers l’intérieur. Les cernes sont des couches successives de ce bois.", "Il cambio aggiunge lo xilema verso l’interno. Gli anelli di crescita sono strati successivi di questo legno."],
    ["Der Stamm einer Eugenia trägt Wasser im Xylem zu den Blättern.", "The trunk of a Eugenia carries water in the xylem to the leaves.", "O tronco de uma Eugenia leva água no xilema até às folhas.", "El tronco de una Eugenia lleva agua en el xilema hasta las hojas.", "Le tronc d’une Eugenia porte l’eau dans le xylème jusqu’aux feuilles.", "Il tronco di una Eugenia porta acqua nello xilema fino alle foglie."],
    ["Das Phloem daneben leitet Zucker, nicht das Wasser der Wurzel.", "The phloem beside it conducts sugar, not the water from the root.", "O floema ao lado conduz açúcar, não a água da raiz.", "El floema al lado conduce azúcar, no el agua de la raíz.", "Le phloème à côté conduit le sucre, non l’eau de la racine.", "Il floema accanto conduce zucchero, non l’acqua della radice."],
  ),
  entry(
    "zygomorphy",
    "Floral symmetry",
    ["flower", "morphology", "monocot"],
    ["Zygomorphie", "Zygomorphy", "Zigomorfia", "Zigomorfia", "Zygomorphie", "Zigomorfia"],
    ["Eine Blüte mit nur einer Symmetrieebene.", "A flower with only one plane of symmetry.", "Uma flor com um só plano de simetria.", "Una flor con un solo plano de simetría.", "Une fleur avec un seul plan de symétrie.", "Un fiore con un solo piano di simetria."],
    ["Eine zygomorphe Blüte lässt sich nur durch eine Ebene in zwei spiegelgleiche Hälften teilen. Eine radiäre Blüte hat mehrere solche Ebenen.", "A zygomorphic flower can be split into two mirror halves by only one plane. A radial flower has several such planes.", "Uma flor zigomorfa só se divide em duas metades especulares por um plano. Uma flor radiada tem vários desses planos.", "Una flor zigomorfa solo se divide en dos mitades especulares por un plano. Una flor radiada tiene varios de esos planos.", "Une fleur zygomorphe ne se partage en deux moitiés miroir que par un seul plan. Une fleur radiaire a plusieurs de ces plans.", "Un fiore zigomorfo si divide in due metà speculari solo con un piano. Un fiore raggiato ha diversi di questi piani."],
    ["Sie ist ein Merkmal der Blütenmorphologie. Im Kladogramm zeigen sie zum Beispiel viele Orchideen und die Lippenblütler, nicht die radiären Myrtenblüten.", "It is a character of floral morphology. On the cladogram, many orchids and the mint family show it, not the radial myrtle flowers.", "É um carácter da morfologia floral. No cladograma mostram-no, por exemplo, muitas orquídeas e as lamiáceas, não as flores radiadas das mirtas.", "Es un carácter de la morfología floral. En el cladograma lo muestran, por ejemplo, muchas orquídeas y las lamiáceas, no las flores radiadas de los mirtos.", "C’est un caractère de la morphologie florale. Sur le cladogramme, beaucoup d’orchidées et les Lamiacées le montrent, non les fleurs radiaires des myrtes.", "È un carattere della morfologia fiorale. Nel cladogramma lo mostrano, per esempio, molte orchidee e le Lamiacee, non i fiori raggianti dei mirti."],
    ["Salbei und Vanille haben zygomorphe Blüten.", "Sage and vanilla have zygomorphic flowers.", "A sálvia e a baunilha têm flores zigomorfas.", "La salvia y la vainilla tienen flores zigomorfas.", "La sauge et la vanille ont des fleurs zygomorphes.", "Salvia e vaniglia hanno fiori zigomorfi."],
    ["Die Myrtenblüte ist eher radiär: mehrere Schnitte ergeben spiegelgleiche Hälften.", "The myrtle flower is rather radial: several cuts give mirror halves.", "A flor da mirta é antes radiada: vários cortes dão metades especulares.", "La flor del mirto es más bien radiada: varios cortes dan mitades especulares.", "La fleur du myrte est plutôt radiaire : plusieurs coupes donnent des moitiés miroir.", "Il fiore del mirto è piuttosto raggiato: diversi tagli danno metà speculari."],
  ),
];

const byId = new Map(LEXICON_ENTRIES.map((item) => [item.id, item]));

for (const item of LEXICON_ENTRIES) {
  if (byId.get(item.id) !== item) throw new Error(`Duplicate lexicon id ${item.id}`);
  for (const related of item.related) {
    if (!byId.has(related)) throw new Error(`Unknown related id ${related} on ${item.id}`);
  }
}

export function letterOf(term: string) {
  const base = term.normalize("NFD").replace(/\p{M}/gu, "").charAt(0).toUpperCase();
  return /[A-Z]/.test(base) ? base : "#";
}

export function groupTerms(locale: Locale) {
  const groups = new Map<string, LexiconEntry[]>();
  for (const item of LEXICON_ENTRIES) {
    const letter = letterOf(item.term[locale]);
    const list = groups.get(letter) ?? [];
    list.push(item);
    groups.set(letter, list);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => a.term[locale].localeCompare(b.term[locale], locale));
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b, locale))
    .map(([letter, entries]) => ({ letter, entries }));
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function findEntry(query: string, locale: Locale, id?: string) {
  if (id && byId.has(id)) return byId.get(id) ?? null;
  const needle = normalize(query);
  if (!needle) return null;
  const exact = (entry: LexiconEntry, language: Locale) => normalize(entry.term[language]) === needle;
  return (
    LEXICON_ENTRIES.find((item) => exact(item, locale)) ??
    LEXICON_ENTRIES.find((item) => LOCALES.some((language) => exact(item, language))) ??
    LEXICON_ENTRIES.find((item) => normalize(item.term[locale]).startsWith(needle)) ??
    (needle.length >= 4 ? LEXICON_ENTRIES.find((item) => normalize(item.term[locale]).includes(needle)) : null) ??
    null
  );
}

function relatedTerms(entry: LexiconEntry, locale: Locale) {
  return entry.related.map((id) => byId.get(id)?.term[locale]).filter((term): term is string => Boolean(term));
}

export function explanationFromEntry(entry: LexiconEntry, locale: Locale): LexiconExplanation {
  return {
    term: entry.term[locale],
    definition: entry.definition[locale],
    context: entry.context[locale],
    examples: entry.examples[locale],
    related: relatedTerms(entry, locale),
    imageUrl: null,
    imageAlt: entry.term[locale],
    source: "lexicon",
    topic: "term",
  };
}

const unknownCopy: Record<Locale, { definition: string; context: string; examples: [string, string] }> = {
  de: {
    definition: "„{query}“ ist hier als botanischer Suchbegriff gelesen. Ein eigener Lexikoneintrag fehlt, deshalb werden keine Art, kein Rang und keine Herkunft erfunden.",
    context: "Die Einordnung gilt diesem Wort. „{query}“ wäre nur dann eine Abstammungsgemeinschaft, wenn es selbst eine Klade benennt, und nur dann eine Veredelung, wenn es eine Technik oder ein Werkzeug davon ist.",
    examples: [
      "Ist „{query}“ ein Pflanzenname, entscheiden die taxonomischen Quellen über Familie und Artliste.",
      "Ist „{query}“ ein morphologischer Fachbegriff, beschreibt es ein Organ oder ein Merkmal dieser Pflanze.",
    ],
  },
  en: {
    definition: "“{query}” is read here as a botanical search term. There is no lexicon entry of its own, so no species, rank or origin is invented.",
    context: "The note stays with this word. “{query}” would be a group of descent only if it itself names a clade, and a graft only if it is a technique or a tool of grafting.",
    examples: [
      "If “{query}” is a plant name, the taxonomic sources decide family and species list.",
      "If “{query}” is a morphological term, it describes an organ or a feature of that plant.",
    ],
  },
  pt: {
    definition: "“{query}” é lido aqui como termo botânico de pesquisa. Não há uma entrada própria no léxico, por isso não se inventa espécie, categoria nem origem.",
    context: "A nota fica neste vocábulo. “{query}” só seria uma comunidade de descendência se ele próprio nomeasse um clado, e só uma enxertia se fosse uma técnica ou uma ferramenta dela.",
    examples: [
      "Se “{query}” for um nome de planta, as fontes taxonómicas decidem a família e a lista de espécies.",
      "Se “{query}” for um termo de morfologia, descreve um órgão ou um traço dessa planta.",
    ],
  },
  es: {
    definition: "“{query}” se lee aquí como término botánico de búsqueda. No hay una entrada propia en el léxico, así que no se inventa especie, rango ni origen.",
    context: "La nota se queda en esta palabra. “{query}” solo sería una comunidad de descendencia si nombrara un clado, y solo un injerto si fuera una técnica o una herramienta de injerto.",
    examples: [
      "Si “{query}” es un nombre de planta, las fuentes taxonómicas deciden la familia y la lista de especies.",
      "Si “{query}” es un término morfológico, describe un órgano o un rasgo de esa planta.",
    ],
  },
  fr: {
    definition: "« {query} » est lu ici comme un terme botanique recherché. Il n’a pas d’entrée propre dans le lexique, donc ni espèce, ni rang, ni origine ne sont inventés.",
    context: "La note reste sur ce mot. « {query} » ne serait une communauté de descendance que s’il nommait lui-même un clade, et une greffe que s’il était une technique ou un outil de greffe.",
    examples: [
      "Si « {query} » est un nom de plante, les sources taxonomiques décident de la famille et de la liste d’espèces.",
      "Si « {query} » est un terme de morphologie, il décrit un organe ou un trait de cette plante.",
    ],
  },
  it: {
    definition: "«{query}» è letto qui come termine botanico di ricerca. Non ha una voce propria nel lessico, quindi non si inventano specie, rango o origine.",
    context: "La nota resta su questa parola. «{query}» sarebbe una comunità di discendenza solo se nominasse esso stesso un clade, e un innesto solo se fosse una tecnica o un attrezzo di innesto.",
    examples: [
      "Se «{query}» è un nome di pianta, le fonti tassonomiche decidono famiglia e lista di specie.",
      "Se «{query}» è un termine morfologico, descrive un organo o un tratto di quella pianta.",
    ],
  },
};

function clip(value: string, max: number) {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trim()}…` : clean;
}

export function unknownExplanation(query: string, locale: Locale): LexiconExplanation {
  const safe = clip(query, 80) || "—";
  const copy = unknownCopy[locale];
  const clade = byId.get("clade");
  const taxon = byId.get("taxon");
  const grafting = byId.get("grafting");
  const apply = (value: string) => value.replaceAll("{query}", safe);
  return {
    term: safe,
    definition: apply(copy.definition),
    context: apply(copy.context),
    examples: [apply(copy.examples[0]), apply(copy.examples[1])],
    related: [clade, taxon, grafting].map((item) => item?.term[locale]).filter((term): term is string => Boolean(term)),
    imageUrl: null,
    imageAlt: safe,
    source: "lexicon",
    topic: "term",
    sparse: true,
  };
}

export function explainLocally(query: string, locale: Locale, id?: string): LexiconExplanation {
  const match = findEntry(query, locale, id);
  const named = explainBotanicalName(query, locale);
  const exact = Boolean(match && normalize(match.term[locale]) === normalize(query));
  if (match && (id || exact || !named?.italic)) return explanationFromEntry(match, locale);
  if (named) {
    return {
      term: named.term,
      definition: named.definition,
      context: named.context,
      examples: named.examples,
      related: named.related,
      imageUrl: null,
      imageAlt: named.term,
      source: "lexicon",
      topic: "name",
      italic: named.italic,
      sparse: named.sparse,
    };
  }
  return unknownExplanation(query, locale);
}
