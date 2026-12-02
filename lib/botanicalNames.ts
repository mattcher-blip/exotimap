import type { Locale } from "@/lib/i18n";

export type BotanicalNameExplanation = {
  term: string;
  definition: string;
  context: string;
  examples: string[];
  related: string[];
  imageQueries: string[];
  italic: boolean;
  sparse?: boolean;
};

type Text = Record<Locale, string>;
type Pair = Record<Locale, [string, string]>;

const LOCALES: Locale[] = ["de", "en", "pt", "es", "fr", "it"];

function text(values: string[]): Text {
  return { de: values[0], en: values[1], pt: values[2], es: values[3], fr: values[4], it: values[5] };
}

function pair(first: string[], second: string[]): Pair {
  const out = {} as Pair;
  LOCALES.forEach((locale, index) => {
    out[locale] = [first[index], second[index]];
  });
  return out;
}

const RELATED: Record<Locale, string[]> = {
  de: ["Artepitheton", "Binomen", "Standort-Epitheton", "Habitat"],
  en: ["Specific epithet", "Binomial", "Habitat epithet", "Habitat"],
  pt: ["Epíteto específico", "Binómio", "Epíteto de habitat", "Habitat"],
  es: ["Epíteto específico", "Binomio", "Epíteto de hábitat", "Hábitat"],
  fr: ["Épithète spécifique", "Binôme", "Épithète d’habitat", "Habitat"],
  it: ["Epiteto specifico", "Binomio", "Epiteto di habitat", "Habitat"],
};

type Epithet = {
  wiki?: string;
  root: string;
  meaning: Text;
  place: Text;
  examples: Pair;
};

const EPITHETS: Record<string, Epithet> = {
  rivularis: {
    wiki: "Crassula granvikii",
    root: "lateinisch rivulus, kleiner Bach",
    meaning: text([
      "rivularis kommt von lateinisch rivulus, dem kleinen Bach. Das Epitheton bedeutet an Bächen oder Fließgewässern wachsend.",
      "rivularis comes from Latin rivulus, a small brook. The epithet means growing by brooks or flowing water.",
      "rivularis vem do latim rivulus, o ribeiro. O epíteto significa que cresce junto de ribeiros ou água corrente.",
      "rivularis viene del latín rivulus, el arroyo. El epíteto significa que crece junto a arroyos o agua corriente.",
      "rivularis vient du latin rivulus, le ruisselet. L’épithète signifie qui pousse au bord des ruisseaux.",
      "rivularis viene dal latino rivulus, il ruscello. L’epiteto significa che cresce lungo ruscelli o acqua corrente.",
    ]),
    place: text([
      "Es ist ein Standort-Epitheton für ufer- und feuchtigkeitsliebende Pflanzen, kein Gattungsname und keine eigene Familie. Im Kladogramm der Myrtengewächse ist es kein Artname.",
      "It is a habitat epithet for plants of banks and wet ground, not a genus and not a family. It is not a species name on the myrtle cladogram.",
      "É um epíteto de habitat para plantas de margens e sítios húmidos, não um género nem uma família. Não é um nome de espécie no cladograma das mirtáceas.",
      "Es un epíteto de hábitat para plantas de orillas y sitios húmedos, no un género ni una familia. No es un nombre de especie en el cladograma de las mirtáceas.",
      "C’est une épithète d’habitat pour des plantes de berges et de lieux humides, ni un genre ni une famille. Ce n’est pas un nom d’espèce du cladogramme des Myrtacées.",
      "È un epiteto di habitat per piante di rive e luoghi umidi, non un genere né una famiglia. Non è un nome di specie nel cladogramma delle Mirtacee.",
    ]),
    examples: pair(
      [
        "Crassula rivularis ist ein veröffentlichter Name einer feuchtigkeitsliebenden Dickblattpflanze und wird als Synonym von Crassula granvikii geführt.",
        "Crassula rivularis is a published name of a moisture-loving stonecrop and is treated as a synonym of Crassula granvikii.",
        "Crassula rivularis é um nome publicado de uma crassulácea de sítios húmidos e é tratado como sinónimo de Crassula granvikii.",
        "Crassula rivularis es un nombre publicado de una crasulácea de sitios húmedos y se trata como sinónimo de Crassula granvikii.",
        "Crassula rivularis est un nom publié d’une crassule des lieux humides et est traité comme un synonyme de Crassula granvikii.",
        "Crassula rivularis è un nome pubblicato di una crassulacea dei luoghi umidi ed è trattato come sinonimo di Crassula granvikii.",
      ],
      [
        "Zum Vergleich benennen cauliflora und uniflora bei Plinia und Eugenia den Blütenbau, nicht das Ufer.",
        "By contrast, cauliflora and uniflora in Plinia and Eugenia name the flowering habit, not a stream bank.",
        "Em contraste, cauliflora e uniflora em Plinia e Eugenia nomeiam a floração, não a margem.",
        "En contraste, cauliflora y uniflora en Plinia y Eugenia nombran la floración, no la orilla.",
        "À l’inverse, cauliflora et uniflora chez Plinia et Eugenia nomment la floraison, non la berge.",
        "Per contrasto, cauliflora e uniflora in Plinia ed Eugenia nominano la fioritura, non la riva.",
      ],
    ),
  },
  cauliflora: {
    wiki: "Plinia cauliflora",
    root: "lateinisch caulis, Stamm, und flos, Blüte",
    meaning: text([
      "cauliflora setzt sich aus lateinisch caulis, Stamm, und flos, Blüte, zusammen. Es bedeutet stammblütig: die Blüten entspringen dem Stamm oder älterem Holz.",
      "cauliflora joins Latin caulis, stem, and flos, flower. It means cauliflorous: the flowers spring from the trunk or from older wood.",
      "cauliflora junta o latim caulis, caule, e flos, flor. Significa cauliflora: as flores nascem do tronco ou de madeira velha.",
      "cauliflora une el latín caulis, tallo, y flos, flor. Significa cauliflora: las flores nacen del tronco o de madera vieja.",
      "cauliflora joint le latin caulis, tige, et flos, fleur. Cela signifie cauliflore : les fleurs naissent du tronc ou du vieux bois.",
      "cauliflora unisce il latino caulis, fusto, e flos, fiore. Significa cauliflora: i fiori nascono dal tronco o dal legno vecchio.",
    ]),
    place: text([
      "Das Epitheton beschreibt den Ort der Blüte an der Pflanze, nicht einen feuchten Standort. Im Kladogramm ist das die Jaboticaba in der Gattung Plinia, bei den Myrtengewächsen.",
      "The epithet describes where the flowers sit on the plant, not a wet habitat. On the cladogram this is the jaboticaba in the genus Plinia, in the myrtle family.",
      "O epíteto descreve o lugar da flor na planta, não um habitat húmido. No cladograma é a jabuticaba, no género Plinia, nas mirtáceas.",
      "El epíteto describe el lugar de la flor en la planta, no un hábitat húmedo. En el cladograma es la jaboticaba, en el género Plinia, en las mirtáceas.",
      "L’épithète décrit la place de la fleur sur la plante, non un habitat humide. Sur le cladogramme c’est le jaboticaba, dans le genre Plinia, chez les Myrtacées.",
      "L’epiteto descrive il posto del fiore sulla pianta, non un habitat umido. Nel cladogramma è il jaboticaba, nel genere Plinia, nelle Mirtacee.",
    ]),
    examples: pair(
      [
        "Plinia cauliflora, die Jaboticaba, blüht und fruchtet am Stamm.",
        "Plinia cauliflora, the jaboticaba, flowers and fruits on the trunk.",
        "Plinia cauliflora, a jabuticaba, floresce e frutifica no tronco.",
        "Plinia cauliflora, la jaboticaba, florece y fructifica en el tronco.",
        "Plinia cauliflora, le jaboticaba, fleurit et fructifie sur le tronc.",
        "Plinia cauliflora, il jaboticaba, fiorisce e fruttifica sul tronco.",
      ],
      [
        "Myrciaria cauliflora ist ein Synonym desselben Taxons, kein zweites Epitheton mit anderer Bedeutung.",
        "Myrciaria cauliflora is a synonym of the same taxon, not a second epithet with another meaning.",
        "Myrciaria cauliflora é um sinónimo do mesmo táxon, não um segundo epíteto com outro sentido.",
        "Myrciaria cauliflora es un sinónimo del mismo taxón, no un segundo epíteto con otro sentido.",
        "Myrciaria cauliflora est un synonyme du même taxon, non une seconde épithète d’un autre sens.",
        "Myrciaria cauliflora è un sinonimo dello stesso taxon, non un secondo epiteto con un altro senso.",
      ],
    ),
  },
  uniflora: {
    wiki: "Eugenia uniflora",
    root: "lateinisch unus, eins, und flos, Blüte",
    meaning: text([
      "uniflora kommt von lateinisch unus, eins, und flos, Blüte. Das Epitheton bedeutet einblütig, also mit einzeln stehenden Blüten.",
      "uniflora comes from Latin unus, one, and flos, flower. The epithet means one-flowered, with flowers borne singly.",
      "uniflora vem do latim unus, um, e flos, flor. O epíteto significa uniflora, com flores isoladas.",
      "uniflora viene del latín unus, uno, y flos, flor. El epíteto significa uniflora, con flores aisladas.",
      "uniflora vient du latin unus, un, et flos, fleur. L’épithète signifie uniflore, à fleurs isolées.",
      "uniflora viene dal latino unus, uno, e flos, fiore. L’epiteto significa uniflora, con fiori isolati.",
    ]),
    place: text([
      "Es beschreibt den Blütenstand, nicht die Herkunft. Im Kladogramm ist Eugenia uniflora die Surinamkirsche oder Pitanga, eine Art der Gattung Eugenia in den Myrtengewächsen.",
      "It describes the flowering, not the origin. On the cladogram Eugenia uniflora is the Surinam cherry, or pitanga, a species of Eugenia in the myrtle family.",
      "Descreve a floração, não a origem. No cladograma Eugenia uniflora é a pitanga, uma espécie de Eugenia nas mirtáceas.",
      "Describe la floración, no el origen. En el cladograma Eugenia uniflora es la pitanga, una especie de Eugenia en las mirtáceas.",
      "Elle décrit la floraison, non l’origine. Sur le cladogramme Eugenia uniflora est la pitanga, une espèce d’Eugenia chez les Myrtacées.",
      "Descrive la fioritura, non l’origine. Nel cladogramma Eugenia uniflora è la pitanga, una specie di Eugenia nelle Mirtacee.",
    ]),
    examples: pair(
      [
        "Eugenia uniflora trägt gerippte, kirschgroße Früchte; Pitanga ist der übliche Name in Brasilien.",
        "Eugenia uniflora bears ribbed, cherry-sized fruit; pitanga is the usual name in Brazil.",
        "Eugenia uniflora tem frutos sulcados, do tamanho de uma cereja; pitanga é o nome usual no Brasil.",
        "Eugenia uniflora tiene frutos acostillados, del tamaño de una cereza; pitanga es el nombre usual en Brasil.",
        "Eugenia uniflora porte des fruits côtelés, de la taille d’une cerise ; pitanga est le nom usuel au Brésil.",
        "Eugenia uniflora porta frutti costoluti, grandi come una ciliegia; pitanga è il nome usuale in Brasile.",
      ],
      [
        "Das Epitheton uniflora ist nicht mit cauliflora zu verwechseln: eines zählt die Blüten, das andere setzt sie an den Stamm.",
        "The epithet uniflora is not the same as cauliflora: one counts the flowers, the other places them on the trunk.",
        "O epíteto uniflora não se confunde com cauliflora: um conta as flores, o outro coloca-as no tronco.",
        "El epíteto uniflora no se confunde con cauliflora: uno cuenta las flores, el otro las sitúa en el tronco.",
        "L’épithète uniflora ne se confond pas avec cauliflora : l’une compte les fleurs, l’autre les place sur le tronc.",
        "L’epiteto uniflora non si confonde con cauliflora: uno conta i fiori, l’altro li pone sul tronco.",
      ],
    ),
  },
  arborea: {
    wiki: "Erica arborea",
    root: "lateinisch arbor, Baum",
    meaning: text([
      "arborea kommt von lateinisch arbor, Baum. Das Epitheton bedeutet baumartig oder als Baum wachsend, im Gegensatz zu einem niedrigen Strauch.",
      "arborea comes from Latin arbor, tree. The epithet means tree-like, or growing as a tree, as against a low shrub.",
      "arborea vem do latim arbor, árvore. O epíteto significa arbóreo, que cresce como árvore e não como arbusto baixo.",
      "arborea viene del latín arbor, árbol. El epíteto significa arbóreo, que crece como árbol y no como arbusto bajo.",
      "arborea vient du latin arbor, arbre. L’épithète signifie arborescent, qui pousse en arbre et non en petit arbuste.",
      "arborea viene dal latino arbor, albero. L’epiteto significa arboreo, che cresce come albero e non come arbusto basso.",
    ]),
    place: text([
      "Es ein Wuchs-Epitheton. Es legt nicht die Familie fest. Viele Myrtengewächse sind Bäume, etwa Syzygium, ohne dass jede Art deshalb arborea heißt.",
      "It is a growth epithet. It does not fix the family. Many myrtles are trees, Syzygium among them, without every species being called arborea.",
      "É um epíteto de porte. Não fixa a família. Muitas mirtáceas são árvores, entre elas Syzygium, sem que cada espécie se chame arborea.",
      "Es un epíteto de porte. No fija la familia. Muchas mirtáceas son árboles, entre ellas Syzygium, sin que cada especie se llame arborea.",
      "C’est une épithète de port. Elle ne fixe pas la famille. Beaucoup de Myrtacées sont des arbres, dont Syzygium, sans que chaque espèce s’appelle arborea.",
      "È un epiteto di portamento. Non fissa la famiglia. Molte Mirtacee sono alberi, tra cui Syzygium, senza che ogni specie si chiami arborea.",
    ]),
    examples: pair(
      [
        "Erica arborea, die Baumheide, ist das klassische Beispiel für dieses Epitheton.",
        "Erica arborea, the tree heath, is the classic example of this epithet.",
        "Erica arborea, a urze-arbórea, é o exemplo clássico deste epíteto.",
        "Erica arborea, el brezo arbóreo, es el ejemplo clásico de este epíteto.",
        "Erica arborea, la bruyère arborescente, est l’exemple classique de cette épithète.",
        "Erica arborea, l’erica arborea, è l’esempio classico di questo epiteto.",
      ],
      [
        "Im Kladogramm beschreibt der Wuchs von Syzygium immergrüne Bäume, ohne das Epitheton arborea zu tragen.",
        "On the cladogram the growth note for Syzygium describes evergreen trees, without the epithet arborea.",
        "No cladograma o porte de Syzygium descreve árvores perenes, sem o epíteto arborea.",
        "En el cladograma el porte de Syzygium describe árboles perennes, sin el epíteto arborea.",
        "Sur le cladogramme le port de Syzygium décrit des arbres toujours verts, sans l’épithète arborea.",
        "Nel cladogramma il portamento di Syzygium descrive alberi sempreverdi, senza l’epiteto arborea.",
      ],
    ),
  },
  communis: {
    wiki: "Myrtus communis",
    root: "lateinisch communis, gemeinsam, gewöhnlich",
    meaning: text([
      "communis ist lateinisch und bedeutet gemeinsam oder gewöhnlich. Als Epitheton bezeichnet es die verbreitete oder typische Art einer Gattung.",
      "communis is Latin for shared or common. As an epithet it marks the widespread or typical species of a genus.",
      "communis é latim e significa comum. Como epíteto marca a espécie espalhada ou típica de um género.",
      "communis es latín y significa común. Como epíteto marca la especie extendida o típica de un género.",
      "communis est du latin et signifie commun. Comme épithète il marque l’espèce répandue ou typique d’un genre.",
      "communis è latino e significa comune. Come epiteto segna la specie diffusa o tipica di un genere.",
    ]),
    place: text([
      "Es sagt nichts über Blatt oder Standort. Im Kladogramm ist Myrtus communis die Brautmyrte, die namengebende Art der Myrtengewächse.",
      "It says nothing about the leaf or the site. On the cladogram Myrtus communis is the common myrtle, the name-giving species of the myrtle family.",
      "Nada diz sobre a folha ou o sítio. No cladograma Myrtus communis é a murta, a espécie que dá o nome às mirtáceas.",
      "No dice nada de la hoja o el sitio. En el cladograma Myrtus communis es el mirto, la especie que da nombre a las mirtáceas.",
      "Il ne dit rien de la feuille ni du lieu. Sur le cladogramme Myrtus communis est le myrte commun, l’espèce qui donne son nom aux Myrtacées.",
      "Non dice nulla della foglia o del luogo. Nel cladogramma Myrtus communis è il mirto, la specie che dà il nome alle Mirtacee.",
    ]),
    examples: pair(
      [
        "Myrtus communis ist die Brautmyrte.",
        "Myrtus communis is the common myrtle.",
        "Myrtus communis é a murta.",
        "Myrtus communis es el mirto.",
        "Myrtus communis est le myrte commun.",
        "Myrtus communis è il mirto.",
      ],
      [
        "Dasselbe Wort communis kommt in vielen Gattungen vor und meint dort jeweils die gewöhnliche Art, nicht dieselbe Pflanze.",
        "The same word communis occurs in many genera and there means the ordinary species of that genus, not the same plant.",
        "A mesma palavra communis ocorre em muitos géneros e significa a espécie ordinária desse género, não a mesma planta.",
        "La misma palabra communis aparece en muchos géneros y significa la especie ordinaria de ese género, no la misma planta.",
        "Le même mot communis se retrouve dans beaucoup de genres et y désigne l’espèce ordinaire de ce genre, non la même plante.",
        "La stessa parola communis ricorre in molti generi e lì indica la specie ordinaria di quel genere, non la stessa pianta.",
      ],
    ),
  },
  edulis: {
    wiki: "Plinia edulis",
    root: "lateinisch edulis, essbar",
    meaning: text([
      "edulis ist lateinisch und bedeutet essbar. Das Epitheton weist auf eine genutzte Frucht oder einen genutzten Pflanzenteil hin.",
      "edulis is Latin and means edible. The epithet points to a fruit or plant part that is eaten.",
      "edulis é latim e significa comestível. O epíteto aponta para um fruto ou parte da planta que se come.",
      "edulis es latín y significa comestible. El epíteto señala un fruto o una parte de la planta que se come.",
      "edulis est du latin et signifie comestible. L’épithète désigne un fruit ou une partie de plante que l’on mange.",
      "edulis è latino e significa commestibile. L’epiteto indica un frutto o una parte di pianta che si mangia.",
    ]),
    place: text([
      "Es kein Hinweis auf die Familie. Im Kladogramm trägt Plinia edulis, der Cambucá, dieses Epitheton innerhalb der Myrtengewächse.",
      "It is not a clue to the family. On the cladogram Plinia edulis, the cambucá, carries this epithet within the myrtle family.",
      "Não indica a família. No cladograma Plinia edulis, o cambucá, traz este epíteto nas mirtáceas.",
      "No indica la familia. En el cladograma Plinia edulis, el cambucá, lleva este epíteto en las mirtáceas.",
      "Il n’indique pas la famille. Sur le cladogramme Plinia edulis, le cambucá, porte cette épithète chez les Myrtacées.",
      "Non indica la famiglia. Nel cladogramma Plinia edulis, il cambucá, porta questo epiteto nelle Mirtacee.",
    ]),
    examples: pair(
      [
        "Plinia edulis ist der Cambucá, eine stammnahe Verwandte der Jaboticaba.",
        "Plinia edulis is the cambucá, a close relative of the jaboticaba.",
        "Plinia edulis é o cambucá, parente próximo da jabuticaba.",
        "Plinia edulis es el cambucá, pariente próximo de la jaboticaba.",
        "Plinia edulis est le cambucá, proche parent du jaboticaba.",
        "Plinia edulis è il cambucá, parente stretto del jaboticaba.",
      ],
      [
        "Essbar im Namen ist keine Kulturanleitung und keine Garantie für jede Pflanze mit diesem Epitheton.",
        "Edible in the name is not a growing instruction and not a guarantee for every plant that bears the epithet.",
        "Comestível no nome não é um guia de cultivo nem uma garantia para toda a planta com este epíteto.",
        "Comestible en el nombre no es una guía de cultivo ni una garantía para toda planta con este epíteto.",
        "Comestible dans le nom n’est ni un guide de culture ni une garantie pour toute plante qui porte cette épithète.",
        "Commestibile nel nome non è una guida di coltivazione né una garanzia per ogni pianta con questo epiteto.",
      ],
    ),
  },
  brasiliensis: {
    wiki: "Eugenia brasiliensis",
    root: "lateinisch Brasilia, Brasilien, mit der Endung -ensis",
    meaning: text([
      "brasiliensis ist ein Herkunfts-Epitheton. Die Endung -ensis bedeutet von einem Ort, hier von Brasilien.",
      "brasiliensis is an origin epithet. The ending -ensis means from a place, here from Brazil.",
      "brasiliensis é um epíteto de origem. A terminação -ensis significa de um lugar, aqui do Brasil.",
      "brasiliensis es un epíteto de origen. La terminación -ensis significa de un lugar, aquí de Brasil.",
      "brasiliensis est une épithète d’origine. La finale -ensis signifie d’un lieu, ici du Brésil.",
      "brasiliensis è un epiteto di origine. La desinenza -ensis significa di un luogo, qui del Brasile.",
    ]),
    place: text([
      "Es legt die Heimat nahe, nicht die Gestalt. Eugenia brasiliensis, die Grumichama, steht im Kladogramm bei den Kirschmyrten.",
      "It suggests the home range, not the form. Eugenia brasiliensis, the grumichama, stands on the cladogram among the cherry myrtles.",
      "Indica a área de origem, não a forma. Eugenia brasiliensis, a grumixama, está no cladograma entre as pitangas e parentes.",
      "Indica el área de origen, no la forma. Eugenia brasiliensis, la grumichama, está en el cladograma entre las cerezas de cayena y afines.",
      "Il indique l’aire d’origine, non la forme. Eugenia brasiliensis, la grumichama, est sur le cladogramme parmi les cerises de Cayenne et alliées.",
      "Indica l’areale d’origine, non la forma. Eugenia brasiliensis, la grumichama, sta nel cladogramma tra le pitange e affini.",
    ]),
    examples: pair(
      [
        "Eugenia brasiliensis ist die Grumichama.",
        "Eugenia brasiliensis is the grumichama.",
        "Eugenia brasiliensis é a grumixama.",
        "Eugenia brasiliensis es la grumichama.",
        "Eugenia brasiliensis est la grumichama.",
        "Eugenia brasiliensis è la grumichama.",
      ],
      [
        "Dieselbe Endung -ensis bildet viele weitere Herkunftsnamen, etwa von einer Insel oder einer Stadt. Die Wurzel davor nennt den Ort.",
        "The same ending -ensis builds many other origin names, for an island or a city. The root before it names the place.",
        "A mesma terminação -ensis forma muitos outros nomes de origem, de uma ilha ou de uma cidade. A raiz anterior diz o lugar.",
        "La misma terminación -ensis forma muchos otros nombres de origen, de una isla o de una ciudad. La raíz anterior dice el lugar.",
        "La même finale -ensis forme beaucoup d’autres noms d’origine, d’une île ou d’une ville. La racine qui précède nomme le lieu.",
        "La stessa desinenza -ensis forma molti altri nomi di origine, di un’isola o di una città. La radice precedente dice il luogo.",
      ],
    ),
  },
  australis: {
    wiki: "Syzygium australe",
    root: "lateinisch auster, Südwind, Süden",
    meaning: text([
      "australis kommt von lateinisch auster, dem Südwind. Das Epitheton bedeutet südlich.",
      "australis comes from Latin auster, the south wind. The epithet means southern.",
      "australis vem do latim auster, o vento sul. O epíteto significa austral, do sul.",
      "australis viene del latín auster, el viento del sur. El epíteto significa austral, del sur.",
      "australis vient du latin auster, le vent du sud. L’épithète signifie austral, du sud.",
      "australis viene dal latino auster, il vento del sud. L’epiteto significa australe, del sud.",
    ]),
    place: text([
      "Südlich meint die Lage im Verbreitungsgebiet der Gattung, nicht automatisch Australien. Syzygium australe steht im Kladogramm bei den Nelkenbäumen.",
      "Southern means the position in the range of the genus, not automatically Australia. Syzygium australe stands on the cladogram among the lilly pillies.",
      "Austral quer dizer a posição na área do género, não automaticamente a Austrália. Syzygium australe está no cladograma entre os jamboeiros.",
      "Austral quiere decir la posición en el área del género, no automáticamente Australia. Syzygium australe está en el cladograma entre los jamboleros.",
      "Austral désigne la position dans l’aire du genre, non automatiquement l’Australie. Syzygium australe est sur le cladogramme parmi les jamrosats.",
      "Australe indica la posizione nell’areale del genere, non automaticamente l’Australia. Syzygium australe sta nel cladogramma tra i jambloni.",
    ]),
    examples: pair(
      [
        "Syzygium australe ist eine südliche Art der Gattung Syzygium.",
        "Syzygium australe is a southern species of the genus Syzygium.",
        "Syzygium australe é uma espécie austral do género Syzygium.",
        "Syzygium australe es una especie austral del género Syzygium.",
        "Syzygium australe est une espèce australe du genre Syzygium.",
        "Syzygium australe è una specie australe del genere Syzygium.",
      ],
      [
        "Australis ist nicht dasselbe wie brasiliensis: eines sagt Süden, das andere nennt Brasilien.",
        "Australis is not the same as brasiliensis: one says south, the other names Brazil.",
        "Australis não é o mesmo que brasiliensis: um diz sul, o outro nomeia o Brasil.",
        "Australis no es lo mismo que brasiliensis: uno dice sur, el otro nombra Brasil.",
        "Australis n’est pas brasiliensis : l’un dit le sud, l’autre nomme le Brésil.",
        "Australis non è brasiliensis: uno dice sud, l’altro nomina il Brasile.",
      ],
    ),
  },
  dioica: {
    wiki: "Pimenta dioica",
    root: "griechisch di-, zwei, und oikos, Haus",
    meaning: text([
      "dioica kommt von griechisch di-, zwei, und oikos, Haus. Das Epitheton bedeutet zweihäusig: männliche und weibliche Blüten stehen auf verschiedenen Pflanzen.",
      "dioica comes from Greek di-, two, and oikos, house. The epithet means dioecious: male and female flowers stand on different plants.",
      "dioica vem do grego di-, dois, e oikos, casa. O epíteto significa dióico: flores masculinas e femininas em plantas diferentes.",
      "dioica viene del griego di-, dos, y oikos, casa. El epíteto significa dioico: flores masculinas y femeninas en plantas distintas.",
      "dioica vient du grec di-, deux, et oikos, maison. L’épithète signifie dioïque : fleurs mâles et femelles sur des plantes différentes.",
      "dioica viene dal greco di-, due, e oikos, casa. L’epiteto significa dioico: fiori maschili e femminili su piante diverse.",
    ]),
    place: text([
      "Es ein Merkmal der Blütenverteilung, kein Standort. Im Kladogramm ist Pimenta dioica der Nelkenpfeffer, bei den Myrtengewächsen.",
      "It is a feature of how the flowers are distributed, not a habitat. On the cladogram Pimenta dioica is allspice, in the myrtle family.",
      "É um traço da distribuição das flores, não um habitat. No cladograma Pimenta dioica é a pimenta-da-jamaica, nas mirtáceas.",
      "Es un rasgo de la distribución de las flores, no un hábitat. En el cladograma Pimenta dioica es la pimienta de Jamaica, en las mirtáceas.",
      "C’est un trait de la répartition des fleurs, non un habitat. Sur le cladogramme Pimenta dioica est le piment de la Jamaïque, chez les Myrtacées.",
      "È un tratto della distribuzione dei fiori, non un habitat. Nel cladogramma Pimenta dioica è il pimento, nelle Mirtacee.",
    ]),
    examples: pair(
      [
        "Pimenta dioica liefert den Nelkenpfeffer.",
        "Pimenta dioica yields allspice.",
        "Pimenta dioica dá a pimenta-da-jamaica.",
        "Pimenta dioica da la pimienta de Jamaica.",
        "Pimenta dioica donne le piment de la Jamaïque.",
        "Pimenta dioica dà il pimento.",
      ],
      [
        "Zweihäusig ist nicht dasselbe wie einblütig: uniflora zählt Blüten, dioica verteilt die Geschlechter.",
        "Dioecious is not the same as one-flowered: uniflora counts flowers, dioica separates the sexes.",
        "Dióico não é o mesmo que uniflora: uniflora conta flores, dioica separa os sexos.",
        "Dioico no es lo mismo que uniflora: uniflora cuenta flores, dioica separa los sexos.",
        "Dioïque n’est pas uniflore : uniflora compte les fleurs, dioica sépare les sexes.",
        "Dioico non è uniflora: uniflora conta i fiori, dioica separa i sessi.",
      ],
    ),
  },
  fragrans: {
    wiki: "Myrcianthes fragrans",
    root: "lateinisch fragrans, duftend",
    meaning: text([
      "fragrans ist das lateinische Partizip von fragrare, duften. Das Epitheton bedeutet wohlriechend.",
      "fragrans is the Latin participle of fragrare, to smell sweet. The epithet means fragrant.",
      "fragrans é o particípio latino de fragrare, cheirar bem. O epíteto significa fragrante.",
      "fragrans es el participio latino de fragrare, oler bien. El epíteto significa fragante.",
      "fragrans est le participe latin de fragrare, sentir bon. L’épithète signifie fragrant.",
      "fragrans è il participio latino di fragrare, odorare. L’epiteto significa fragrante.",
    ]),
    place: text([
      "Es nennt einen Duft, nicht die Verwandtschaft. Myrcianthes fragrans steht im Kladogramm bei den Myrtengewächsen.",
      "It names a scent, not the relationship. Myrcianthes fragrans stands on the cladogram in the myrtle family.",
      "Nomeia um aroma, não o parentesco. Myrcianthes fragrans está no cladograma nas mirtáceas.",
      "Nombra un aroma, no el parentesco. Myrcianthes fragrans está en el cladograma en las mirtáceas.",
      "Il nomme un parfum, non la parenté. Myrcianthes fragrans est sur le cladogramme chez les Myrtacées.",
      "Nomina un profumo, non la parentela. Myrcianthes fragrans sta nel cladogramma nelle Mirtacee.",
    ]),
    examples: pair(
      [
        "Myrcianthes fragrans ist die duftende Myrcianthes des Kladogramms.",
        "Myrcianthes fragrans is the fragrant Myrcianthes of the cladogram.",
        "Myrcianthes fragrans é a Myrcianthes fragrante do cladograma.",
        "Myrcianthes fragrans es la Myrcianthes fragante del cladograma.",
        "Myrcianthes fragrans est le Myrcianthes fragrant du cladogramme.",
        "Myrcianthes fragrans è la Myrcianthes fragrante del cladogramma.",
      ],
      [
        "Duft-Epitheta wie fragrans beschreiben ein Merkmal und können in weit entfernten Gattungen wiederkehren.",
        "Scent epithets such as fragrans describe a feature and can recur in distant genera.",
        "Epítetos de aroma como fragrans descrevem um traço e podem repetir-se em géneros distantes.",
        "Epítetos de aroma como fragrans describen un rasgo y pueden repetirse en géneros lejanos.",
        "Les épithètes d’odeur comme fragrans décrivent un trait et peuvent revenir dans des genres éloignés.",
        "Epiteti di profumo come fragrans descrivono un tratto e possono tornare in generi lontani.",
      ],
    ),
  },
  tomentosa: {
    wiki: "Rhodomyrtus tomentosa",
    root: "lateinisch tomentum, Filz",
    meaning: text([
      "tomentosa kommt von lateinisch tomentum, dem Filz. Das Epitheton bedeutet filzig behaart.",
      "tomentosa comes from Latin tomentum, felt. The epithet means covered in felted hairs.",
      "tomentosa vem do latim tomentum, o feltro. O epíteto significa coberto de pelos feltrosos.",
      "tomentosa viene del latín tomentum, el fieltro. El epíteto significa cubierto de pelos afieltrados.",
      "tomentosa vient du latin tomentum, le feutre. L’épithète signifie couvert de poils feutrés.",
      "tomentosa viene dal latino tomentum, il feltro. L’epiteto significa coperto di peli feltrati.",
    ]),
    place: text([
      "Es ein Behaarungsmerkmal von Blatt oder Trieb. Rhodomyrtus tomentosa, die Hügelguave, steht im Kladogramm bei den Myrtengewächsen.",
      "It is a hairiness of leaf or shoot. Rhodomyrtus tomentosa, the hill gooseberry, stands on the cladogram in the myrtle family.",
      "É um traço de pilosidade da folha ou do ramo. Rhodomyrtus tomentosa está no cladograma nas mirtáceas.",
      "Es un rasgo de pilosidad de la hoja o del brote. Rhodomyrtus tomentosa está en el cladograma en las mirtáceas.",
      "C’est un trait de pilosité de la feuille ou du rameau. Rhodomyrtus tomentosa est sur le cladogramme chez les Myrtacées.",
      "È un tratto di pelosità della foglia o del ramo. Rhodomyrtus tomentosa sta nel cladogramma nelle Mirtacee.",
    ]),
    examples: pair(
      [
        "Rhodomyrtus tomentosa ist die filzige Hügelguave.",
        "Rhodomyrtus tomentosa is the downy hill gooseberry.",
        "Rhodomyrtus tomentosa é a goiaba-do-morro felpuda.",
        "Rhodomyrtus tomentosa es la guayaba de cerro afieltrada.",
        "Rhodomyrtus tomentosa est la goyave de colline tomenteuse.",
        "Rhodomyrtus tomentosa è la guava di collina tomentosa.",
      ],
      [
        "Glatt, glabra, ist das Gegenstück zu filzig.",
        "Hairless, glabra, is the counterpart of felted.",
        "Glabro, glabra, é o contrário de felpudo.",
        "Glabro, glabra, es lo contrario de afieltrado.",
        "Glabre, glabra, est le contraire de tomenteux.",
        "Glabro, glabra, è il contrario di tomentoso.",
      ],
    ),
  },
  latifolia: {
    wiki: "Eugenia latifolia",
    root: "lateinisch latus, breit, und folium, Blatt",
    meaning: text([
      "latifolia setzt lateinisch latus, breit, und folium, Blatt, zusammen. Das Epitheton bedeutet breitblättrig.",
      "latifolia joins Latin latus, broad, and folium, leaf. The epithet means broad-leaved.",
      "latifolia junta o latim latus, largo, e folium, folha. O epíteto significa de folha larga.",
      "latifolia une el latín latus, ancho, y folium, hoja. El epíteto significa de hoja ancha.",
      "latifolia joint le latin latus, large, et folium, feuille. L’épithète signifie à feuilles larges.",
      "latifolia unisce il latino latus, largo, e folium, foglia. L’epiteto significa a foglie larghe.",
    ]),
    place: text([
      "Es ein Blattmerkmal. Eugenia latifolia steht im Kladogramm innerhalb der Gattung Eugenia.",
      "It is a leaf character. Eugenia latifolia stands on the cladogram within the genus Eugenia.",
      "É um carácter foliar. Eugenia latifolia está no cladograma dentro do género Eugenia.",
      "Es un carácter foliar. Eugenia latifolia está en el cladograma dentro del género Eugenia.",
      "C’est un caractère foliaire. Eugenia latifolia est sur le cladogramme dans le genre Eugenia.",
      "È un carattere fogliare. Eugenia latifolia sta nel cladogramma nel genere Eugenia.",
    ]),
    examples: pair(
      [
        "Eugenia latifolia trägt das Epitheton der breiten Blätter.",
        "Eugenia latifolia carries the epithet of broad leaves.",
        "Eugenia latifolia traz o epíteto das folhas largas.",
        "Eugenia latifolia lleva el epíteto de las hojas anchas.",
        "Eugenia latifolia porte l’épithète des feuilles larges.",
        "Eugenia latifolia porta l’epiteto delle foglie larghe.",
      ],
      [
        "angustifolia, schmalblättrig, ist das Gegenstück und wird leicht mit latifolia verwechselt.",
        "angustifolia, narrow-leaved, is the counterpart and is easily confused with latifolia.",
        "angustifolia, de folha estreita, é o contrário e confunde-se facilmente com latifolia.",
        "angustifolia, de hoja estrecha, es lo contrario y se confunde fácilmente con latifolia.",
        "angustifolia, à feuilles étroites, est le contraire et se confond aisément avec latifolia.",
        "angustifolia, a foglie strette, è il contrario e si confonde facilmente con latifolia.",
      ],
    ),
  },
  angustifolia: {
    root: "lateinisch angustus, schmal, und folium, Blatt",
    meaning: text([
      "angustifolia setzt lateinisch angustus, schmal, und folium, Blatt, zusammen. Das Epitheton bedeutet schmalblättrig.",
      "angustifolia joins Latin angustus, narrow, and folium, leaf. The epithet means narrow-leaved.",
      "angustifolia junta o latim angustus, estreito, e folium, folha. O epíteto significa de folha estreita.",
      "angustifolia une el latín angustus, estrecho, y folium, hoja. El epíteto significa de hoja estrecha.",
      "angustifolia joint le latin angustus, étroit, et folium, feuille. L’épithète signifie à feuilles étroites.",
      "angustifolia unisce il latino angustus, stretto, e folium, foglia. L’epiteto significa a foglie strette.",
    ]),
    place: text([
      "Es ein Blattmerkmal und keine Herkunft. Schmale Blätter kommen in vielen Familien vor, auch bei Gehölzen trockenerer Standorte.",
      "It is a leaf character, not an origin. Narrow leaves occur in many families, including woody plants of drier sites.",
      "É um carácter foliar, não uma origem. Folhas estreitas ocorrem em muitas famílias, também em lenhosas de sítios mais secos.",
      "Es un carácter foliar, no un origen. Las hojas estrechas aparecen en muchas familias, también en leñosas de sitios más secos.",
      "C’est un caractère foliaire, non une origine. Les feuilles étroites existent dans beaucoup de familles, y compris chez des ligneux de lieux plus secs.",
      "È un carattere fogliare, non un’origine. Foglie strette compaiono in molte famiglie, anche in legnose di luoghi più secchi.",
    ]),
    examples: pair(
      [
        "Das Gegenstück im selben Baumuster ist latifolia, breitblättrig, bei Eugenia latifolia.",
        "The counterpart in the same pattern is latifolia, broad-leaved, in Eugenia latifolia.",
        "O contrário no mesmo modelo é latifolia, de folha larga, em Eugenia latifolia.",
        "Lo contrario en el mismo modelo es latifolia, de hoja ancha, en Eugenia latifolia.",
        "Le contraire sur le même modèle est latifolia, à feuilles larges, chez Eugenia latifolia.",
        "Il contrario nello stesso modello è latifolia, a foglie larghe, in Eugenia latifolia.",
      ],
      [
        "Ein schmales Blatt allein sagt nicht, zu welcher Gattung die Pflanze gehört.",
        "A narrow leaf alone does not say which genus the plant belongs to.",
        "Uma folha estreita, só por si, não diz a que género a planta pertence.",
        "Una hoja estrecha, por sí sola, no dice a qué género pertenece la planta.",
        "Une feuille étroite, à elle seule, ne dit pas à quel genre la plante appartient.",
        "Una foglia stretta, da sola, non dice a quale genere appartiene la pianta.",
      ],
    ),
  },
  palustris: {
    root: "lateinisch palus, Sumpf",
    meaning: text([
      "palustris kommt von lateinisch palus, Sumpf. Das Epitheton bedeutet sumpfbewohnend.",
      "palustris comes from Latin palus, marsh. The epithet means living in marshes.",
      "palustris vem do latim palus, pântano. O epíteto significa que vive em pântanos.",
      "palustris viene del latín palus, pantano. El epíteto significa que vive en pantanos.",
      "palustris vient du latin palus, marais. L’épithète signifie qui vit dans les marais.",
      "palustris viene dal latino palus, palude. L’epiteto significa che vive nelle paludi.",
    ]),
    place: text([
      "Es ein Standort-Epitheton für nasse, sumpfige Böden, verwandt mit rivularis, aber der Sumpf ist stehendes Wasser und nicht der Bach.",
      "It is a habitat epithet for wet, marshy ground, related to rivularis, but a marsh is standing water and not a brook.",
      "É um epíteto de habitat para solos húmidos e pantanosos, próximo de rivularis, mas o pântano é água parada e não o ribeiro.",
      "Es un epíteto de hábitat para suelos húmedos y pantanosos, próximo a rivularis, pero el pantano es agua quieta y no el arroyo.",
      "C’est une épithète d’habitat pour les sols humides et marécageux, proche de rivularis, mais le marais est une eau dormante et non le ruisseau.",
      "È un epiteto di habitat per suoli umidi e paludosi, vicino a rivularis, ma la palude è acqua ferma e non il ruscello.",
    ]),
    examples: pair(
      [
        "Viele Sumpfpflanzen verschiedener Familien tragen palustris. Die Familie ergibt sich erst aus dem Gattungsnamen davor.",
        "Many marsh plants of different families carry palustris. The family follows only from the genus name in front.",
        "Muitas plantas de pântano de famílias diferentes trazem palustris. A família só resulta do nome do género à frente.",
        "Muchas plantas de pantano de familias distintas llevan palustris. La familia solo resulta del nombre del género delante.",
        "Beaucoup de plantes de marais de familles différentes portent palustris. La famille ne résulte que du nom de genre placé devant.",
        "Molte piante di palude di famiglie diverse portano palustris. La famiglia risulta solo dal nome del genere davanti.",
      ],
      [
        "rivularis nennt den Bach, palustris den Sumpf, aquatica das Wasser ganz allgemein.",
        "rivularis names the brook, palustris the marsh, aquatica water in general.",
        "rivularis nomeia o ribeiro, palustris o pântano, aquatica a água em geral.",
        "rivularis nombra el arroyo, palustris el pantano, aquatica el agua en general.",
        "rivularis nomme le ruisseau, palustris le marais, aquatica l’eau en général.",
        "rivularis nomina il ruscello, palustris la palude, aquatica l’acqua in generale.",
      ],
    ),
  },
  aquatica: {
    root: "lateinisch aqua, Wasser",
    meaning: text([
      "aquatica kommt von lateinisch aqua, Wasser. Das Epitheton bedeutet im oder am Wasser wachsend.",
      "aquatica comes from Latin aqua, water. The epithet means growing in or by water.",
      "aquatica vem do latim aqua, água. O epíteto significa que cresce na água ou à beira dela.",
      "aquatica viene del latín aqua, agua. El epíteto significa que crece en el agua o a su orilla.",
      "aquatica vient du latin aqua, eau. L’épithète signifie qui pousse dans l’eau ou à son bord.",
      "aquatica viene dal latino aqua, acqua. L’epiteto significa che cresce nell’acqua o al suo bordo.",
    ]),
    place: text([
      "Es ein Standort-Epitheton und weiter als rivularis. Es sagt nicht, ob die Pflanze ein Baum, ein Kraut oder eine Myrte ist.",
      "It is a habitat epithet, and broader than rivularis. It does not say whether the plant is a tree, a herb, or a myrtle.",
      "É um epíteto de habitat, mais largo do que rivularis. Não diz se a planta é árvore, erva ou mirta.",
      "Es un epíteto de hábitat, más amplio que rivularis. No dice si la planta es árbol, hierba o mirto.",
      "C’est une épithète d’habitat, plus large que rivularis. Elle ne dit pas si la plante est un arbre, une herbe ou un myrte.",
      "È un epiteto di habitat, più ampio di rivularis. Non dice se la pianta è un albero, un’erba o un mirto.",
    ]),
    examples: pair(
      [
        "Der Gattungsname davor entscheidet, welche Wasserpflanze gemeint ist.",
        "The genus name in front decides which water plant is meant.",
        "O nome do género à frente decide qual a planta aquática.",
        "El nombre del género delante decide cuál es la planta acuática.",
        "Le nom de genre devant décide de quelle plante aquatique il s’agit.",
        "Il nome del genere davanti decide quale pianta acquatica si intende.",
      ],
      [
        "Neben aquatica stehen rivularis für den Bach und palustris für den Sumpf.",
        "Beside aquatica stand rivularis for the brook and palustris for the marsh.",
        "Ao lado de aquatica estão rivularis para o ribeiro e palustris para o pântano.",
        "Junto a aquatica están rivularis para el arroyo y palustris para el pantano.",
        "À côté d’aquatica se trouvent rivularis pour le ruisseau et palustris pour le marais.",
        "Accanto ad aquatica stanno rivularis per il ruscello e palustris per la palude.",
      ],
    ),
  },
  montana: {
    root: "lateinisch mons, Berg",
    meaning: text([
      "montana kommt von lateinisch mons, Berg. Das Epitheton bedeutet bergbewohnend.",
      "montana comes from Latin mons, mountain. The epithet means living in the mountains.",
      "montana vem do latim mons, montanha. O epíteto significa que vive na montanha.",
      "montana viene del latín mons, montaña. El epíteto significa que vive en la montaña.",
      "montana vient du latin mons, montagne. L’épithète signifie qui vit en montagne.",
      "montana viene dal latino mons, montagna. L’epiteto significa che vive in montagna.",
    ]),
    place: text([
      "Es ein Standort-Epitheton für Gebirgslagen. Die Höhe allein legt weder Gattung noch Familie fest.",
      "It is a habitat epithet for mountain country. Elevation alone fixes neither genus nor family.",
      "É um epíteto de habitat para zonas de montanha. A altitude, só por si, não fixa género nem família.",
      "Es un epíteto de hábitat para zonas de montaña. La altitud, por sí sola, no fija género ni familia.",
      "C’est une épithète d’habitat pour les pays de montagne. L’altitude, à elle seule, ne fixe ni le genre ni la famille.",
      "È un epiteto di habitat per zone di montagna. La quota, da sola, non fissa né genere né famiglia.",
    ]),
    examples: pair(
      [
        "alpina ist enger und meint die alpine Stufe, montana den Berg ganz allgemein.",
        "alpina is narrower and means the alpine belt; montana means the mountain in general.",
        "alpina é mais estreito e significa o andar alpino; montana significa a montanha em geral.",
        "alpina es más estrecho y significa el piso alpino; montana significa la montaña en general.",
        "alpina est plus étroit et désigne l’étage alpin ; montana désigne la montagne en général.",
        "alpina è più stretto e indica il piano alpino; montana indica la montagna in generale.",
      ],
      [
        "Ein Berg-Epitheton kann in tropischen und in gemäßigten Gattungen vorkommen.",
        "A mountain epithet can occur in tropical and in temperate genera.",
        "Um epíteto de montanha pode ocorrer em géneros tropicais e temperados.",
        "Un epíteto de montaña puede aparecer en géneros tropicales y templados.",
        "Une épithète de montagne peut se trouver dans des genres tropicaux et tempérés.",
        "Un epiteto di montagna può trovarsi in generi tropicali e temperati.",
      ],
    ),
  },
  nana: {
    root: "lateinisch nanus, zwerghaft, aus dem Griechischen",
    meaning: text([
      "nana kommt von lateinisch nanus, zwerghaft, das selbst aus dem Griechischen stammt. Das Epitheton bedeutet kleinwüchsig oder zwergig.",
      "nana comes from Latin nanus, dwarf, itself from Greek. The epithet means small-growing or dwarf.",
      "nana vem do latim nanus, anão, por sua vez do grego. O epíteto significa de porte pequeno ou anão.",
      "nana viene del latín nanus, enano, a su vez del griego. El epíteto significa de porte pequeño o enano.",
      "nana vient du latin nanus, nain, lui-même du grec. L’épithète signifie de petit port ou nain.",
      "nana viene dal latino nanus, nano, a sua volta dal greco. L’epiteto significa di portamento piccolo o nano.",
    ]),
    place: text([
      "Es ein Wuchs-Epitheton, das Gegenstück zu baumhohen Formen wie arborea. Die Pflanze bleibt niedrig, unabhängig von der Familie.",
      "It is a growth epithet, the counterpart of tree-sized forms such as arborea. The plant stays low, whatever the family.",
      "É um epíteto de porte, o contrário de formas arbóreas como arborea. A planta fica baixa, qualquer que seja a família.",
      "Es un epíteto de porte, lo contrario de formas arbóreas como arborea. La planta queda baja, sea cual sea la familia.",
      "C’est une épithète de port, le contraire des formes arborescentes comme arborea. La plante reste basse, quelle que soit la famille.",
      "È un epiteto di portamento, il contrario di forme arboree come arborea. La pianta resta bassa, qualunque sia la famiglia.",
    ]),
    examples: pair(
      [
        "Zwergformen gibt es bei Kräutern und bei Gehölzen. Der Gattungsname nennt die Gruppe.",
        "Dwarf forms occur in herbs and in woody plants. The genus name gives the group.",
        "Formas anãs existem em ervas e em lenhosas. O nome do género diz o grupo.",
        "Hay formas enanas en hierbas y en leñosas. El nombre del género dice el grupo.",
        "Il existe des formes naines chez les herbes et chez les ligneux. Le nom de genre donne le groupe.",
        "Forme nane esistono tra le erbe e tra le legnose. Il nome del genere dice il gruppo.",
      ],
      [
        "arborea und nana beschreiben beide den Wuchs und nicht den Standort.",
        "arborea and nana both describe growth, not the habitat.",
        "arborea e nana descrevem ambas o porte e não o habitat.",
        "arborea y nana describen ambas el porte y no el hábitat.",
        "arborea et nana décrivent toutes deux le port et non l’habitat.",
        "arborea e nana descrivono entrambe il portamento e non l’habitat.",
      ],
    ),
  },
  grandiflora: {
    root: "lateinisch grandis, groß, und flos, Blüte",
    meaning: text([
      "grandiflora setzt lateinisch grandis, groß, und flos, Blüte, zusammen. Das Epitheton bedeutet großblütig.",
      "grandiflora joins Latin grandis, large, and flos, flower. The epithet means large-flowered.",
      "grandiflora junta o latim grandis, grande, e flos, flor. O epíteto significa de flor grande.",
      "grandiflora une el latín grandis, grande, y flos, flor. El epíteto significa de flor grande.",
      "grandiflora joint le latin grandis, grand, et flos, fleur. L’épithète signifie à grandes fleurs.",
      "grandiflora unisce il latino grandis, grande, e flos, fiore. L’epiteto significa a fiori grandi.",
    ]),
    place: text([
      "Es ein Blütenmerkmal. Groß ist immer relativ zur Gattung. parviflora, kleinblütig, ist das Gegenstück.",
      "It is a floral character. Large is always relative to the genus. parviflora, small-flowered, is the counterpart.",
      "É um carácter floral. Grande é sempre relativo ao género. parviflora, de flor pequena, é o contrário.",
      "Es un carácter floral. Grande es siempre relativo al género. parviflora, de flor pequeña, es lo contrario.",
      "C’est un caractère floral. Grand est toujours relatif au genre. parviflora, à petites fleurs, est le contraire.",
      "È un carattere fiorale. Grande è sempre relativo al genere. parviflora, a fiori piccoli, è il contrario.",
    ]),
    examples: pair(
      [
        "uniflora zählt die Blüten, grandiflora misst sie. Beides sind Blüten-Epitheta.",
        "uniflora counts the flowers, grandiflora measures them. Both are flower epithets.",
        "uniflora conta as flores, grandiflora mede-as. Ambos são epítetos florais.",
        "uniflora cuenta las flores, grandiflora las mide. Ambos son epítetos florales.",
        "uniflora compte les fleurs, grandiflora les mesure. Toutes deux sont des épithètes florales.",
        "uniflora conta i fiori, grandiflora li misura. Entrambi sono epiteti fiorali.",
      ],
      [
        "Bei den Myrtengewächsen fällt oft der Kranz vieler Staubblätter auf, nicht allein der Durchmesser der Krone.",
        "In the myrtle family it is often the ring of many stamens that stands out, not the diameter of the corolla alone.",
        "Nas mirtáceas destaca-se muitas vezes o anel de muitos estames, não só o diâmetro da corola.",
        "En las mirtáceas destaca a menudo el anillo de muchos estambres, no solo el diámetro de la corola.",
        "Chez les Myrtacées, c’est souvent l’anneau de nombreuses étamines qui frappe, non le seul diamètre de la corolle.",
        "Nelle Mirtacee spesso colpisce l’anello di molti stami, non solo il diametro della corolla.",
      ],
    ),
  },
  officinalis: {
    wiki: "Salvia officinalis",
    root: "lateinisch officina, Werkstatt, Apotheke",
    meaning: text([
      "officinalis kommt von lateinisch officina, der Werkstatt oder Apotheke. Das Epitheton bedeutet in der Apotheke gebräuchlich, also heilkundlich genutzt.",
      "officinalis comes from Latin officina, the workshop or the pharmacy. The epithet means used in the pharmacy, that is, in medicine.",
      "officinalis vem do latim officina, a oficina ou a botica. O epíteto significa usado na farmácia, isto é, na medicina.",
      "officinalis viene del latín officina, el taller o la botica. El epíteto significa usado en la farmacia, esto es, en la medicina.",
      "officinalis vient du latin officina, l’atelier ou l’officine. L’épithète signifie d’usage à la pharmacie, donc en médecine.",
      "officinalis viene dal latino officina, l’officina o la farmacia. L’epiteto significa usato in farmacia, cioè in medicina.",
    ]),
    place: text([
      "Es ein Nutzungsname aus der alten Apothekersprache, kein Standort und kein Verwandtschaftsmerkmal. Die Pflanze kann zu ganz verschiedenen Familien gehören.",
      "It is a use-name from the old language of the pharmacy, not a habitat and not a mark of relationship. The plant may belong to quite different families.",
      "É um nome de uso da antiga linguagem da botica, não um habitat nem um sinal de parentesco. A planta pode pertencer a famílias muito diferentes.",
      "Es un nombre de uso del antiguo lenguaje de la botica, no un hábitat ni una señal de parentesco. La planta puede pertenecer a familias muy distintas.",
      "C’est un nom d’usage de l’ancienne langue de l’officine, non un habitat ni un signe de parenté. La plante peut appartenir à des familles très différentes.",
      "È un nome d’uso dell’antica lingua della farmacia, non un habitat né un segno di parentela. La pianta può appartenere a famiglie molto diverse.",
    ]),
    examples: pair(
      [
        "Salvia officinalis, der Gartensalbei, ist das bekannte Beispiel. Er gehört zu den Lippenblütlern, nicht zu den Myrtengewächsen.",
        "Salvia officinalis, garden sage, is the familiar example. It belongs with the mints, not with the myrtles.",
        "Salvia officinalis, a sálvia, é o exemplo conhecido. Pertence às lamiáceas, não às mirtáceas.",
        "Salvia officinalis, la salvia, es el ejemplo conocido. Pertenece a las lamiáceas, no a las mirtáceas.",
        "Salvia officinalis, la sauge, est l’exemple connu. Elle appartient aux Lamiacées, non aux Myrtacées.",
        "Salvia officinalis, la salvia, è l’esempio noto. Appartiene alle Lamiacee, non alle Mirtacee.",
      ],
      [
        "Im Kladogramm liegen die Lippenblütler auf einem anderen Ast als Eugenia und Syzygium.",
        "On the cladogram the mint family lies on a different branch from Eugenia and Syzygium.",
        "No cladograma as lamiáceas ficam noutro ramo que Eugenia e Syzygium.",
        "En el cladograma las lamiáceas están en otra rama que Eugenia y Syzygium.",
        "Sur le cladogramme les Lamiacées sont sur un autre rameau qu’Eugenia et Syzygium.",
        "Nel cladogramma le Lamiacee stanno su un altro ramo rispetto a Eugenia e Syzygium.",
      ],
    ),
  },
  sativa: {
    root: "lateinisch sativus, gesät, angebaut",
    meaning: text([
      "sativa kommt von lateinisch sativus, gesät. Das Epitheton bedeutet angebaut oder aus der Kultur, im Gegensatz zur wilden Form.",
      "sativa comes from Latin sativus, sown. The epithet means cultivated, as against the wild form.",
      "sativa vem do latim sativus, semeado. O epíteto significa cultivado, por oposição à forma selvagem.",
      "sativa viene del latín sativus, sembrado. El epíteto significa cultivado, frente a la forma silvestre.",
      "sativa vient du latin sativus, semé. L’épithète signifie cultivé, par opposition à la forme sauvage.",
      "sativa viene dal latino sativus, seminato. L’epiteto significa coltivato, in opposizione alla forma spontanea.",
    ]),
    place: text([
      "Es ein Kulturhinweis im Namen, keine Rangstufe und kein Standort. sylvestris oder die Wildform ist oft das Gegenstück.",
      "It is a note of cultivation in the name, not a rank and not a habitat. sylvestris, or the wild form, is often the counterpart.",
      "É uma nota de cultivo no nome, não uma categoria nem um habitat. sylvestris, a forma selvagem, é muitas vezes o contrário.",
      "Es una nota de cultivo en el nombre, no un rango ni un hábitat. sylvestris, la forma silvestre, es a menudo lo contrario.",
      "C’est une note de culture dans le nom, ni un rang ni un habitat. sylvestris, la forme sauvage, en est souvent le contraire.",
      "È una nota di coltivazione nel nome, non un rango né un habitat. sylvestris, la forma spontanea, ne è spesso il contrario.",
    ]),
    examples: pair(
      [
        "Viele Nutzpflanzen heißen sativa. Welche Pflanze gemeint ist, steht im Gattungsnamen.",
        "Many crop plants are called sativa. Which plant is meant is given by the genus name.",
        "Muitas plantas úteis se chamam sativa. Qual a planta, diz o nome do género.",
        "Muchas plantas útiles se llaman sativa. Cuál es la planta, lo dice el nombre del género.",
        "Beaucoup de plantes utiles s’appellent sativa. Quelle plante, le dit le nom de genre.",
        "Molte piante utili si chiamano sativa. Quale pianta, lo dice il nome del genere.",
      ],
      [
        "Ein Kultur-Epitheton ist keine Anbauanleitung.",
        "A cultivation epithet is not a growing instruction.",
        "Um epíteto de cultivo não é um guia de cultura.",
        "Un epíteto de cultivo no es una guía de cultivo.",
        "Une épithète de culture n’est pas un guide de culture.",
        "Un epiteto di coltivazione non è una guida di coltivazione.",
      ],
    ),
  },
  sylvestris: {
    root: "lateinisch silva, Wald",
    meaning: text([
      "sylvestris, auch silvestris geschrieben, kommt von lateinisch silva, Wald. Das Epitheton bedeutet im Wald wachsend oder wild.",
      "sylvestris, also spelled silvestris, comes from Latin silva, forest. The epithet means growing in woodland, or wild.",
      "sylvestris, também escrito silvestris, vem do latim silva, floresta. O epíteto significa que cresce no bosque, ou selvagem.",
      "sylvestris, también escrito silvestris, viene del latín silva, bosque. El epíteto significa que crece en el bosque, o silvestre.",
      "sylvestris, aussi écrit silvestris, vient du latin silva, forêt. L’épithète signifie qui pousse en forêt, ou sauvage.",
      "sylvestris, anche scritto silvestris, viene dal latino silva, foresta. L’epiteto significa che cresce nel bosco, o spontaneo.",
    ]),
    place: text([
      "Es ein Standort- oder Wildform-Epitheton. Es ist das übliche Gegenstück zu sativa, der angebauten Form.",
      "It is a habitat or wild-form epithet. It is the usual counterpart of sativa, the cultivated form.",
      "É um epíteto de habitat ou de forma selvagem. É o contrário habitual de sativa, a forma cultivada.",
      "Es un epíteto de hábitat o de forma silvestre. Es lo contrario habitual de sativa, la forma cultivada.",
      "C’est une épithète d’habitat ou de forme sauvage. C’est le contraire habituel de sativa, la forme cultivée.",
      "È un epiteto di habitat o di forma spontanea. È il contrario abituale di sativa, la forma coltivata.",
    ]),
    examples: pair(
      [
        "Dieselbe Artgruppe kann eine wilde sylvestris und eine angebaute sativa umfassen. Es sind dann verschiedene Epitheta, nicht automatisch verschiedene Gattungen.",
        "The same species group can include a wild sylvestris and a cultivated sativa. Those are different epithets, not automatically different genera.",
        "O mesmo grupo de espécies pode incluir uma sylvestris selvagem e uma sativa cultivada. São epítetos diferentes, não automaticamente géneros diferentes.",
        "El mismo grupo de especies puede incluir una sylvestris silvestre y una sativa cultivada. Son epítetos distintos, no automáticamente géneros distintos.",
        "Le même groupe d’espèces peut comprendre une sylvestris sauvage et une sativa cultivée. Ce sont des épithètes différentes, non automatiquement des genres différents.",
        "Lo stesso gruppo di specie può comprendere una sylvestris spontanea e una sativa coltivata. Sono epiteti diversi, non automaticamente generi diversi.",
      ],
      [
        "Die Schreibung silvestris mit i ist dieselbe Bedeutung.",
        "The spelling silvestris, with an i, has the same meaning.",
        "A grafia silvestris, com i, tem o mesmo sentido.",
        "La grafía silvestris, con i, tiene el mismo sentido.",
        "La graphie silvestris, avec un i, a le même sens.",
        "La grafia silvestris, con la i, ha lo stesso senso.",
      ],
    ),
  },
  glabra: {
    root: "lateinisch glaber, kahl, glatt",
    meaning: text([
      "glabra kommt von lateinisch glaber, kahl. Das Epitheton bedeutet unbehaart oder glatt.",
      "glabra comes from Latin glaber, hairless. The epithet means without hairs, or smooth.",
      "glabra vem do latim glaber, glabro. O epíteto significa sem pelos, ou liso.",
      "glabra viene del latín glaber, lampiño. El epíteto significa sin pelos, o liso.",
      "glabra vient du latin glaber, glabre. L’épithète signifie sans poils, ou lisse.",
      "glabra viene dal latino glaber, glabro. L’epiteto significa senza peli, o liscio.",
    ]),
    place: text([
      "Es ein Oberflächenmerkmal von Blatt, Frucht oder Trieb. Das Gegenstück ist eine behaarte Form wie tomentosa.",
      "It is a surface character of leaf, fruit or shoot. The counterpart is a hairy form such as tomentosa.",
      "É um carácter de superfície da folha, do fruto ou do ramo. O contrário é uma forma peluda como tomentosa.",
      "Es un carácter de superficie de la hoja, del fruto o del brote. Lo contrario es una forma pelosa como tomentosa.",
      "C’est un caractère de surface de la feuille, du fruit ou du rameau. Le contraire est une forme poilue comme tomentosa.",
      "È un carattere di superficie della foglia, del frutto o del ramo. Il contrario è una forma pelosa come tomentosa.",
    ]),
    examples: pair(
      [
        "Rhodomyrtus tomentosa zeigt im Kladogramm das filzige Gegenstück.",
        "Rhodomyrtus tomentosa shows the felted counterpart on the cladogram.",
        "Rhodomyrtus tomentosa mostra no cladograma o contrário felpudo.",
        "Rhodomyrtus tomentosa muestra en el cladograma lo contrario afieltrado.",
        "Rhodomyrtus tomentosa montre sur le cladogramme le contraire tomenteux.",
        "Rhodomyrtus tomentosa mostra nel cladogramma il contrario tomentoso.",
      ],
      [
        "Kahl oder filzig entscheidet nicht über die Gattung.",
        "Hairless or felted does not decide the genus.",
        "Glabro ou felpudo não decide o género.",
        "Lampiño o afieltrado no decide el género.",
        "Glabre ou tomenteux ne décide pas du genre.",
        "Glabro o tomentoso non decide il genere.",
      ],
    ),
  },
  repens: {
    root: "lateinisch repere, kriechen",
    meaning: text([
      "repens ist das lateinische Partizip von repere, kriechen. Das Epitheton bedeutet kriechend, mit am Boden liegenden Trieben.",
      "repens is the Latin participle of repere, to creep. The epithet means creeping, with shoots lying on the ground.",
      "repens é o particípio latino de repere, rastejar. O epíteto significa rastejante, com rebentos deitados no chão.",
      "repens es el participio latino de repere, reptar. El epíteto significa rastrero, con brotes tendidos en el suelo.",
      "repens est le participe latin de repere, ramper. L’épithète signifie rampant, à pousses couchées au sol.",
      "repens è il participio latino di repere, strisciare. L’epiteto significa strisciante, con getti distesi al suolo.",
    ]),
    place: text([
      "Es ein Wuchs-Epitheton. Kriechend ist das Gegenteil von arborea, dem baumartigen Wuchs, und auch von aufrechten Sträuchern.",
      "It is a growth epithet. Creeping is the opposite of arborea, the tree-like habit, and also of upright shrubs.",
      "É um epíteto de porte. Rastejante é o contrário de arborea, o porte arbóreo, e também de arbustos erectos.",
      "Es un epíteto de porte. Rastrero es lo contrario de arborea, el porte arbóreo, y también de arbustos erguidos.",
      "C’est une épithète de port. Rampant est le contraire d’arborea, le port arborescent, et aussi des arbustes dressés.",
      "È un epiteto di portamento. Strisciante è il contrario di arborea, il portamento arboreo, e anche di arbusti eretti.",
    ]),
    examples: pair(
      [
        "Ein kriechender Wuchs kommt bei Bodendeckern vieler Familien vor. Die Gattung steht im ersten Namen.",
        "A creeping habit occurs in groundcovers of many families. The genus is the first name.",
        "Um porte rastejante ocorre em coberturas de solo de muitas famílias. O género é o primeiro nome.",
        "Un porte rastrero aparece en cubresuelos de muchas familias. El género es el primer nombre.",
        "Un port rampant se rencontre chez des couvre-sols de beaucoup de familles. Le genre est le premier nom.",
        "Un portamento strisciante si trova in tappezzanti di molte famiglie. Il genere è il primo nome.",
      ],
      [
        "repens beschreibt die Lage der Triebe, nicht die Blüte.",
        "repens describes how the shoots lie, not the flower.",
        "repens descreve a posição dos rebentos, não a flor.",
        "repens describe la posición de los brotes, no la flor.",
        "repens décrit la position des pousses, non la fleur.",
        "repens descrive la posizione dei getti, non il fiore.",
      ],
    ),
  },
  sempervirens: {
    root: "lateinisch semper, immer, und virens, grünend",
    meaning: text([
      "sempervirens setzt lateinisch semper, immer, und virens, grünend, zusammen. Das Epitheton bedeutet immergrün.",
      "sempervirens joins Latin semper, always, and virens, greening. The epithet means evergreen.",
      "sempervirens junta o latim semper, sempre, e virens, que verdeja. O epíteto significa perene, sempre verde.",
      "sempervirens une el latín semper, siempre, y virens, que verdea. El epíteto significa perenne, siempre verde.",
      "sempervirens joint le latin semper, toujours, et virens, verdoyant. L’épithète signifie toujours vert.",
      "sempervirens unisce il latino semper, sempre, e virens, verdeggiante. L’epiteto significa sempreverde.",
    ]),
    place: text([
      "Es ein Blattmerkmal über das Jahr. Viele Myrtengewächse sind immergrün, auch wenn die Art nicht sempervirens heißt.",
      "It is a leaf character across the year. Many myrtles are evergreen even when the species is not called sempervirens.",
      "É um carácter foliar ao longo do ano. Muitas mirtáceas são perenes mesmo quando a espécie não se chama sempervirens.",
      "Es un carácter foliar a lo largo del año. Muchas mirtáceas son perennes aunque la especie no se llame sempervirens.",
      "C’est un caractère foliaire au long de l’année. Beaucoup de Myrtacées sont toujours vertes même si l’espèce ne s’appelle pas sempervirens.",
      "È un carattere fogliare lungo l’anno. Molte Mirtacee sono sempreverdi anche se la specie non si chiama sempervirens.",
    ]),
    examples: pair(
      [
        "Syzygium wird im Kladogramm als immergrüner Baum beschrieben, ohne dieses Epitheton im Artnamen zu brauchen.",
        "Syzygium is described on the cladogram as an evergreen tree, without needing this epithet in the species name.",
        "Syzygium é descrito no cladograma como árvore perene, sem precisar deste epíteto no nome da espécie.",
        "Syzygium se describe en el cladograma como árbol perenne, sin necesitar este epíteto en el nombre de la especie.",
        "Syzygium est décrit sur le cladogramme comme un arbre toujours vert, sans avoir besoin de cette épithète dans le nom d’espèce.",
        "Syzygium è descritto nel cladogramma come albero sempreverde, senza aver bisogno di questo epiteto nel nome di specie.",
      ],
      [
        "Immergrün ist der Wuchs über die Jahreszeiten und nicht dasselbe wie baumartig, arborea.",
        "Evergreen is the habit through the seasons and is not the same as tree-like, arborea.",
        "Perene é o porte através das estações e não é o mesmo que arbóreo, arborea.",
        "Perenne es el porte a través de las estaciones y no es lo mismo que arbóreo, arborea.",
        "Toujours vert est le port au fil des saisons et n’est pas la même chose qu’arborescent, arborea.",
        "Sempreverde è il portamento attraverso le stagioni e non è lo stesso di arboreo, arborea.",
      ],
    ),
  },
  japonica: {
    root: "lateinisch Japonia, Japan, oft weit gefasst",
    meaning: text([
      "japonica ist ein Herkunfts-Epitheton zu Japan. In älteren Namen kann der Bezug weiter gefasst sein als der heutige Staat.",
      "japonica is an origin epithet referring to Japan. In older names the reference can be broader than the modern state.",
      "japonica é um epíteto de origem referente ao Japão. Em nomes antigos a referência pode ser mais larga do que o estado actual.",
      "japonica es un epíteto de origen referido a Japón. En nombres antiguos la referencia puede ser más amplia que el estado actual.",
      "japonica est une épithète d’origine renvoyant au Japon. Dans les noms anciens la référence peut être plus large que l’État actuel.",
      "japonica è un epiteto di origine riferito al Giappone. Nei nomi antichi il riferimento può essere più ampio dello stato attuale.",
    ]),
    place: text([
      "Wie brasiliensis nennt es einen Raum und nicht die Gestalt. Die Endung ist hier -ica zur Ortsangabe, nicht -ensis.",
      "Like brasiliensis it names a region and not the form. The ending here is -ica for the place, not -ensis.",
      "Como brasiliensis, nomeia uma região e não a forma. A terminação é aqui -ica para o lugar, não -ensis.",
      "Como brasiliensis, nombra una región y no la forma. La terminación es aquí -ica para el lugar, no -ensis.",
      "Comme brasiliensis, il nomme une région et non la forme. La finale est ici -ica pour le lieu, non -ensis.",
      "Come brasiliensis, nomina una regione e non la forma. La desinenza è qui -ica per il luogo, non -ensis.",
    ]),
    examples: pair(
      [
        "Viele Ziergehölze tragen japonica. Die Gattung davor sagt, welche Pflanze gemeint ist.",
        "Many ornamental woody plants carry japonica. The genus in front says which plant is meant.",
        "Muitas lenhosas de jardim trazem japonica. O género à frente diz qual a planta.",
        "Muchas leñosas de jardín llevan japonica. El género delante dice cuál es la planta.",
        "Beaucoup de ligneux d’ornement portent japonica. Le genre devant dit de quelle plante il s’agit.",
        "Molte legnose da giardino portano japonica. Il genere davanti dice quale pianta si intende.",
      ],
      [
        "chinensis verweist auf China, indica oft auf Indien oder die alten Indien, australis nur auf den Süden.",
        "chinensis points to China, indica often to India or the old Indies, australis only to the south.",
        "chinensis aponta para a China, indica muitas vezes para a Índia ou as Índias antigas, australis só para o sul.",
        "chinensis apunta a China, indica a menudo a la India o las Indias antiguas, australis solo al sur.",
        "chinensis renvoie à la Chine, indica souvent à l’Inde ou aux anciennes Indes, australis seulement au sud.",
        "chinensis rimanda alla Cina, indica spesso all’India o alle Indie antiche, australis solo al sud.",
      ],
    ),
  },
  chinensis: {
    root: "lateinisch zu China",
    meaning: text([
      "chinensis ist ein Herkunfts-Epitheton und bedeutet aus China. Die Endung -ensis bildet Ortsnamen.",
      "chinensis is an origin epithet and means from China. The ending -ensis builds place names.",
      "chinensis é um epíteto de origem e significa da China. A terminação -ensis forma nomes de lugar.",
      "chinensis es un epíteto de origen y significa de China. La terminación -ensis forma nombres de lugar.",
      "chinensis est une épithète d’origine et signifie de Chine. La finale -ensis forme des noms de lieu.",
      "chinensis è un epiteto di origine e significa della Cina. La desinenza -ensis forma nomi di luogo.",
    ]),
    place: text([
      "Es kein Blatt- und kein Blütenmerkmal. japonica ist die benachbarte Herkunftsangabe für Japan.",
      "It is not a leaf or flower character. japonica is the neighbouring origin name for Japan.",
      "Não é um carácter de folha nem de flor. japonica é a indicação de origem vizinha, para o Japão.",
      "No es un carácter de hoja ni de flor. japonica es la indicación de origen vecina, para Japón.",
      "Ce n’est ni un caractère de feuille ni de fleur. japonica est l’indication d’origine voisine, pour le Japon.",
      "Non è un carattere di foglia né di fiore. japonica è l’indicazione di origine vicina, per il Giappone.",
    ]),
    examples: pair(
      [
        "Der Gattungsname entscheidet, welche chinesische Pflanze gemeint ist.",
        "The genus name decides which Chinese plant is meant.",
        "O nome do género decide qual a planta chinesa.",
        "El nombre del género decide cuál es la planta china.",
        "Le nom de genre décide de quelle plante chinoise il s’agit.",
        "Il nome del genere decide quale pianta cinese si intende.",
      ],
      [
        "brasiliensis, japonica und chinensis sind alles Herkunfts-Epitheta und keine Wuchsformen.",
        "brasiliensis, japonica and chinensis are all origin epithets and not growth forms.",
        "brasiliensis, japonica e chinensis são todos epítetos de origem e não portes.",
        "brasiliensis, japonica y chinensis son todos epítetos de origen y no portes.",
        "brasiliensis, japonica et chinensis sont toutes des épithètes d’origine et non des ports.",
        "brasiliensis, japonica e chinensis sono tutti epiteti di origine e non portamenti.",
      ],
    ),
  },
  indica: {
    root: "lateinisch India, Indien oder die Indien",
    meaning: text([
      "indica kommt von lateinisch India. Das Epitheton bedeutet aus Indien. In alten Namen kann es auch die weiteren Indien meinen, nicht nur den heutigen Staat.",
      "indica comes from Latin India. The epithet means from India. In old names it can also mean the wider Indies, not only the modern state.",
      "indica vem do latim India. O epíteto significa da Índia. Em nomes antigos pode também significar as Índias mais largas, não só o estado actual.",
      "indica viene del latín India. El epíteto significa de la India. En nombres antiguos puede significar también las Indias más amplias, no solo el estado actual.",
      "indica vient du latin India. L’épithète signifie de l’Inde. Dans les noms anciens il peut aussi désigner les Indes au sens large, non le seul État actuel.",
      "indica viene dal latino India. L’epiteto significa dell’India. Nei nomi antichi può anche indicare le Indie in senso ampio, non solo lo stato attuale.",
    ]),
    place: text([
      "Es eine Herkunftsangabe. Sie allein sagt nicht, ob die Pflanze eine Myrte, ein Feigenbaum oder ein Ingwergewächs ist.",
      "It is a statement of origin. Alone it does not say whether the plant is a myrtle, a fig or a ginger.",
      "É uma indicação de origem. Só por si não diz se a planta é uma mirta, uma figueira ou uma zingiberácea.",
      "Es una indicación de origen. Por sí sola no dice si la planta es un mirto, una higuera o una zingiberácea.",
      "C’est une indication d’origine. À elle seule elle ne dit pas si la plante est un myrte, un figuier ou une zingibéracée.",
      "È un’indicazione di origine. Da sola non dice se la pianta è un mirto, un fico o una zingiberacea.",
    ]),
    examples: pair(
      [
        "chinensis und japonica sind die benachbarten Herkunfts-Epitheta für China und Japan.",
        "chinensis and japonica are the neighbouring origin epithets for China and Japan.",
        "chinensis e japonica são os epítetos de origem vizinhos, para a China e o Japão.",
        "chinensis y japonica son los epítetos de origen vecinos, para China y Japón.",
        "chinensis et japonica sont les épithètes d’origine voisines, pour la Chine et le Japon.",
        "chinensis e japonica sono gli epiteti di origine vicini, per la Cina e il Giappone.",
      ],
      [
        "Die Gattung im Binomen verhindert die Verwechslung gleich benannter Arten.",
        "The genus in the binomial prevents confusion between species that share the epithet.",
        "O género no binómio evita a confusão entre espécies que partilham o epíteto.",
        "El género en el binomio evita la confusión entre especies que comparten el epíteto.",
        "Le genre dans le binôme évite la confusion entre des espèces qui partagent l’épithète.",
        "Il genere nel binomio evita la confusione tra specie che condividono l’epiteto.",
      ],
    ),
  },
  macrocarpa: {
    root: "griechisch makros, groß, und karpos, Frucht",
    meaning: text([
      "macrocarpa setzt griechisch makros, groß, und karpos, Frucht, zusammen. Das Epitheton bedeutet großfrüchtig.",
      "macrocarpa joins Greek makros, large, and karpos, fruit. The epithet means large-fruited.",
      "macrocarpa junta o grego makros, grande, e karpos, fruto. O epíteto significa de fruto grande.",
      "macrocarpa une el griego makros, grande, y karpos, fruto. El epíteto significa de fruto grande.",
      "macrocarpa joint le grec makros, grand, et karpos, fruit. L’épithète signifie à grand fruit.",
      "macrocarpa unisce il greco makros, grande, e karpos, frutto. L’epiteto significa a frutto grande.",
    ]),
    place: text([
      "Es ein Fruchtmerkmal, relativ zur Gattung. Bei den Myrtengewächsen sind viele Früchte Beeren. Die Größe allein verschiebt die Art nicht im Stammbaum.",
      "It is a fruit character, relative to the genus. In the myrtle family many fruits are berries. Size alone does not move the species on the family tree.",
      "É um carácter do fruto, relativo ao género. Nas mirtáceas muitos frutos são bagas. O tamanho, só por si, não muda a espécie na árvore genealógica.",
      "Es un carácter del fruto, relativo al género. En las mirtáceas muchos frutos son bayas. El tamaño, por sí solo, no mueve la especie en el árbol genealógico.",
      "C’est un caractère du fruit, relatif au genre. Chez les Myrtacées beaucoup de fruits sont des baies. La taille, à elle seule, ne déplace pas l’espèce dans l’arbre généalogique.",
      "È un carattere del frutto, relativo al genere. Nelle Mirtacee molti frutti sono bacche. La dimensione, da sola, non sposta la specie nell’albero genealogico.",
    ]),
    examples: pair(
      [
        "grandiflora meint die große Blüte, macrocarpa die große Frucht.",
        "grandiflora means the large flower, macrocarpa the large fruit.",
        "grandiflora significa a flor grande, macrocarpa o fruto grande.",
        "grandiflora significa la flor grande, macrocarpa el fruto grande.",
        "grandiflora signifie la grande fleur, macrocarpa le grand fruit.",
        "grandiflora significa il fiore grande, macrocarpa il frutto grande.",
      ],
      [
        "Die Guave, Psidium guajava, ist eine große Beere, ohne macrocarpa im Namen zu führen.",
        "The guava, Psidium guajava, is a large berry without carrying macrocarpa in the name.",
        "A goiaba, Psidium guajava, é uma baga grande sem trazer macrocarpa no nome.",
        "La guayaba, Psidium guajava, es una baya grande sin llevar macrocarpa en el nombre.",
        "La goyave, Psidium guajava, est une grosse baie sans porter macrocarpa dans le nom.",
        "La guava, Psidium guajava, è una bacca grande senza portare macrocarpa nel nome.",
      ],
    ),
  },
  paniculata: {
    wiki: "Syzygium paniculatum",
    root: "lateinisch panicula, Rispe",
    meaning: text([
      "paniculata kommt von lateinisch panicula, der Rispe. Das Epitheton bedeutet rispig, mit Blüten in einer Rispe. Die männliche Form heißt paniculatus, die sächliche paniculatum.",
      "paniculata comes from Latin panicula, the panicle. The epithet means arranged in a panicle. The masculine form is paniculatus, the neuter paniculatum.",
      "paniculata vem do latim panicula, a panícula. O epíteto significa em panícula. A forma masculina é paniculatus, a neutra paniculatum.",
      "paniculata viene del latín panicula, la panícula. El epíteto significa en panícula. La forma masculina es paniculatus, la neutra paniculatum.",
      "paniculata vient du latin panicula, la panicule. L’épithète signifie en panicule. La forme masculine est paniculatus, la forme neutre paniculatum.",
      "paniculata viene dal latino panicula, la pannocchia. L’epiteto significa in pannocchia. La forma maschile è paniculatus, quella neutra paniculatum.",
    ]),
    place: text([
      "Es ein Merkmal des Blütenstands. Im Kladogramm trägt Syzygium paniculatum, die Magentakirsche, die sächliche Form paniculatum.",
      "It is a character of the inflorescence. On the cladogram Syzygium paniculatum, the magenta cherry, carries the neuter form paniculatum.",
      "É um carácter da inflorescência. No cladograma Syzygium paniculatum traz a forma neutra paniculatum.",
      "Es un carácter de la inflorescencia. En el cladograma Syzygium paniculatum lleva la forma neutra paniculatum.",
      "C’est un caractère de l’inflorescence. Sur le cladogramme Syzygium paniculatum porte la forme neutre paniculatum.",
      "È un carattere dell’infiorescenza. Nel cladogramma Syzygium paniculatum porta la forma neutra paniculatum.",
    ]),
    examples: pair(
      [
        "Syzygium paniculatum ist die Magentakirsche der Gattung Syzygium.",
        "Syzygium paniculatum is the magenta cherry of the genus Syzygium.",
        "Syzygium paniculatum é a cereja-magenta do género Syzygium.",
        "Syzygium paniculatum es la cereza magenta del género Syzygium.",
        "Syzygium paniculatum est la cerise magenta du genre Syzygium.",
        "Syzygium paniculatum è la ciliegia magenta del genere Syzygium.",
      ],
      [
        "Die Endung richtet sich nach dem Geschlecht des Gattungsnamens: -a, -us oder -um.",
        "The ending follows the gender of the genus name: -a, -us or -um.",
        "A terminação segue o género gramatical do nome do género: -a, -us ou -um.",
        "La terminación sigue el género gramatical del nombre del género: -a, -us o -um.",
        "La finale suit le genre grammatical du nom de genre : -a, -us ou -um.",
        "La desinenza segue il genere grammaticale del nome del genere: -a, -us o -um.",
      ],
    ),
  },
  jambos: {
    wiki: "Syzygium jambos",
    root: "über das Latein aus einer südasiatischen Bezeichnung für die Frucht, jambu",
    meaning: text([
      "jambos ist kein lateinisches Eigenschaftswort. Der Name geht über das botanische Latein auf eine südasiatische Bezeichnung der Frucht zurück, jambu. Er bezeichnet den Rosenapfel.",
      "jambos is not a Latin adjective. The name comes, through botanical Latin, from a South Asian name of the fruit, jambu. It denotes the rose apple.",
      "jambos não é um adjectivo latino. O nome chega, pelo latim botânico, de uma designação sul-asiática do fruto, jambu. Designa o jambo.",
      "jambos no es un adjetivo latino. El nombre llega, por el latín botánico, de una denominación surasiática del fruto, jambu. Designa el jambo.",
      "jambos n’est pas un adjectif latin. Le nom arrive, par le latin botanique, d’un nom sud-asiatique du fruit, jambu. Il désigne la pomme-rose.",
      "jambos non è un aggettivo latino. Il nome arriva, attraverso il latino botanico, da un nome sudasiatico del frutto, jambu. Indica la mela rosa.",
    ]),
    place: text([
      "Im Kladogramm ist Syzygium jambos der Rosenapfel, eine Art der Nelkenbäume in den Myrtengewächsen. Der Name ist hier ein Substantiv im Epitheton, kein Standort.",
      "On the cladogram Syzygium jambos is the rose apple, a species of the lilly-pilly genus in the myrtle family. The name here is a noun used as an epithet, not a habitat.",
      "No cladograma Syzygium jambos é o jambo-rosa, uma espécie do género Syzygium nas mirtáceas. O nome é aqui um substantivo como epíteto, não um habitat.",
      "En el cladograma Syzygium jambos es el jambo rosa, una especie del género Syzygium en las mirtáceas. El nombre es aquí un sustantivo como epíteto, no un hábitat.",
      "Sur le cladogramme Syzygium jambos est la pomme-rose, une espèce du genre Syzygium chez les Myrtacées. Le nom est ici un nom employé comme épithète, non un habitat.",
      "Nel cladogramma Syzygium jambos è la mela rosa, una specie del genere Syzygium nelle Mirtacee. Il nome è qui un sostantivo usato come epiteto, non un habitat.",
    ]),
    examples: pair(
      [
        "Syzygium jambos ist der Rosenapfel.",
        "Syzygium jambos is the rose apple.",
        "Syzygium jambos é o jambo.",
        "Syzygium jambos es la pomarrosa.",
        "Syzygium jambos est la pomme-rose.",
        "Syzygium jambos è la mela rosa.",
      ],
      [
        "Syzygium cumini, der Jambolan, ist eine andere Art derselben Gattung und kein Synonym von jambos.",
        "Syzygium cumini, the jambolan, is another species of the same genus and not a synonym of jambos.",
        "Syzygium cumini, o jambolão, é outra espécie do mesmo género e não um sinónimo de jambos.",
        "Syzygium cumini, el jambolán, es otra especie del mismo género y no un sinónimo de jambos.",
        "Syzygium cumini, le jambolan, est une autre espèce du même genre et non un synonyme de jambos.",
        "Syzygium cumini, il jambolan, è un’altra specie dello stesso genere e non un sinonimo di jambos.",
      ],
    ),
  },
};

const EPITHET_SUFFIX =
  /(alis|aris|ensis|anus|iana|flora|folia|phylla|carpa|carpus|oides|issima|atica|estris|osa|atus|atum|ata|virens|repens|escens|ifolius|ifolium|ifolia|iflorus|iflora|iflorum|ocarpus|ocarpa|ocarpum|icola|arius|aria|arium|iphyllus|iphyllum|iphylla)$/;

type GenusNote = { wiki: string; note: Text; examples: Pair };

function genusNote(wiki: string, note: string[], first: string[], second: string[]): GenusNote {
  return { wiki, note: text(note), examples: pair(first, second) };
}

const GENERA: Record<string, GenusNote> = {
  eugenia: genusNote(
    "Eugenia",
    [
      "Eugenia ist die Gattung der Kirschmyrten in der Tribus Myrteae, innerhalb der Familie Myrtaceae.",
      "Eugenia is the genus of the cherry myrtles in the tribe Myrteae, inside the family Myrtaceae.",
      "Eugenia é o género das pitangueiras e parentes, na tribo Myrteae, dentro da família Myrtaceae.",
      "Eugenia es el género de las pitangas y afines, en la tribu Myrteae, dentro de la familia Myrtaceae.",
      "Eugenia est le genre des cerises de Cayenne et alliées, dans la tribu des Myrteae, dans la famille des Myrtaceae.",
      "Eugenia è il genere delle pitange e affini, nella tribù Myrteae, nella famiglia Myrtaceae.",
    ],
    [
      "Eugenia uniflora ist die Pitanga oder Surinamkirsche.",
      "Eugenia uniflora is the pitanga, or Surinam cherry.",
      "Eugenia uniflora é a pitanga.",
      "Eugenia uniflora es la pitanga.",
      "Eugenia uniflora est la pitanga.",
      "Eugenia uniflora è la pitanga.",
    ],
    [
      "Eugenia brasiliensis ist die Grumichama.",
      "Eugenia brasiliensis is the grumichama.",
      "Eugenia brasiliensis é a grumixama.",
      "Eugenia brasiliensis es la grumichama.",
      "Eugenia brasiliensis est la grumichama.",
      "Eugenia brasiliensis è la grumichama.",
    ],
  ),
  plinia: genusNote(
    "Plinia",
    [
      "Plinia ist eine Gattung der Myrtengewächse mit stammblütigen Arten, darunter die Jaboticaba.",
      "Plinia is a genus of the myrtle family with cauliflorous species, including the jaboticaba.",
      "Plinia é um género das mirtáceas com espécies caulifloras, entre elas a jabuticaba.",
      "Plinia es un género de las mirtáceas con especies caulifloras, entre ellas la jaboticaba.",
      "Plinia est un genre des Myrtacées à espèces cauliflores, dont le jaboticaba.",
      "Plinia è un genere delle Mirtacee con specie cauliflore, tra cui il jaboticaba.",
    ],
    [
      "Plinia cauliflora ist die Jaboticaba.",
      "Plinia cauliflora is the jaboticaba.",
      "Plinia cauliflora é a jabuticaba.",
      "Plinia cauliflora es la jaboticaba.",
      "Plinia cauliflora est le jaboticaba.",
      "Plinia cauliflora è il jaboticaba.",
    ],
    [
      "Plinia edulis ist der Cambucá. Myrciaria cauliflora ist ein Synonym der Jaboticaba, nicht eine zweite Gattung im heutigen Namen.",
      "Plinia edulis is the cambucá. Myrciaria cauliflora is a synonym of the jaboticaba, not a second genus in the current name.",
      "Plinia edulis é o cambucá. Myrciaria cauliflora é um sinónimo da jabuticaba, não um segundo género no nome actual.",
      "Plinia edulis es el cambucá. Myrciaria cauliflora es un sinónimo de la jaboticaba, no un segundo género en el nombre actual.",
      "Plinia edulis est le cambucá. Myrciaria cauliflora est un synonyme du jaboticaba, non un second genre dans le nom actuel.",
      "Plinia edulis è il cambucá. Myrciaria cauliflora è un sinonimo del jaboticaba, non un secondo genere nel nome attuale.",
    ],
  ),
  myrciaria: genusNote(
    "Myrciaria",
    [
      "Myrciaria ist eine Gattung der Myrtengewächse neben Plinia. Ältere Namen mancher Jaboticabas standen hier.",
      "Myrciaria is a genus of the myrtle family beside Plinia. Older names of some jaboticabas stood here.",
      "Myrciaria é um género das mirtáceas ao lado de Plinia. Nomes antigos de algumas jabuticabas estiveram aqui.",
      "Myrciaria es un género de las mirtáceas junto a Plinia. Nombres antiguos de algunas jaboticabas estuvieron aquí.",
      "Myrciaria est un genre des Myrtacées à côté de Plinia. D’anciens noms de certains jaboticabas s’y trouvaient.",
      "Myrciaria è un genere delle Mirtacee accanto a Plinia. Nomi antichi di alcuni jaboticaba stavano qui.",
    ],
    [
      "Myrciaria dubia ist der Camu-Camu.",
      "Myrciaria dubia is the camu camu.",
      "Myrciaria dubia é o camu-camu.",
      "Myrciaria dubia es el camu camu.",
      "Myrciaria dubia est le camu-camu.",
      "Myrciaria dubia è il camu camu.",
    ],
    [
      "Myrciaria cauliflora wird heute als Synonym von Plinia cauliflora geführt.",
      "Myrciaria cauliflora is now treated as a synonym of Plinia cauliflora.",
      "Myrciaria cauliflora é hoje tratada como sinónimo de Plinia cauliflora.",
      "Myrciaria cauliflora se trata hoy como sinónimo de Plinia cauliflora.",
      "Myrciaria cauliflora est aujourd’hui traitée comme un synonyme de Plinia cauliflora.",
      "Myrciaria cauliflora è oggi trattata come sinonimo di Plinia cauliflora.",
    ],
  ),
  psidium: genusNote(
    "Psidium",
    [
      "Psidium ist die Gattung der Guaven in den Myrtengewächsen.",
      "Psidium is the genus of the guavas in the myrtle family.",
      "Psidium é o género das goiabas nas mirtáceas.",
      "Psidium es el género de las guayabas en las mirtáceas.",
      "Psidium est le genre des goyaves chez les Myrtacées.",
      "Psidium è il genere delle guave nelle Mirtacee.",
    ],
    [
      "Psidium guajava ist die Guave.",
      "Psidium guajava is the guava.",
      "Psidium guajava é a goiaba.",
      "Psidium guajava es la guayaba.",
      "Psidium guajava est la goyave.",
      "Psidium guajava è la guava.",
    ],
    [
      "Psidium cattleyanum ist die Erdbeerguave.",
      "Psidium cattleyanum is the strawberry guava.",
      "Psidium cattleyanum é o araçá.",
      "Psidium cattleyanum es la guayaba fresa.",
      "Psidium cattleyanum est la goyave-fraise.",
      "Psidium cattleyanum è la guava fragola.",
    ],
  ),
  campomanesia: genusNote(
    "Campomanesia",
    [
      "Campomanesia ist eine Gattung der Myrtengewächse neben Psidium, mit den Gabirobas.",
      "Campomanesia is a genus of the myrtle family beside Psidium, including the gabirobas.",
      "Campomanesia é um género das mirtáceas ao lado de Psidium, com as gabirobas.",
      "Campomanesia es un género de las mirtáceas junto a Psidium, con las gabirobas.",
      "Campomanesia est un genre des Myrtacées à côté de Psidium, avec les gabirobas.",
      "Campomanesia è un genere delle Mirtacee accanto a Psidium, con le gabirobe.",
    ],
    [
      "Campomanesia xanthocarpa ist eine Gabiroba.",
      "Campomanesia xanthocarpa is a gabiroba.",
      "Campomanesia xanthocarpa é uma gabiroba.",
      "Campomanesia xanthocarpa es una gabiroba.",
      "Campomanesia xanthocarpa est une gabiroba.",
      "Campomanesia xanthocarpa è una gabiroba.",
    ],
    [
      "Die Gattung steht im Kladogramm in der Verwandtschaft der Guaven, nicht bei Eugenia.",
      "The genus stands on the cladogram with the guava relatives, not with Eugenia.",
      "O género está no cladograma na parentela das goiabas, não junto de Eugenia.",
      "El género está en el cladograma en la parentela de las guayabas, no junto a Eugenia.",
      "Le genre est sur le cladogramme dans la parenté des goyaves, non auprès d’Eugenia.",
      "Il genere sta nel cladogramma nella parentela delle guave, non presso Eugenia.",
    ],
  ),
  syzygium: genusNote(
    "Syzygium",
    [
      "Syzygium ist die Gattung der Nelkenbäume in den Myrtengewächsen. Dazu gehört auch die Gewürznelke, Syzygium aromaticum.",
      "Syzygium is the genus of the lilly pillies in the myrtle family. It also includes the clove, Syzygium aromaticum.",
      "Syzygium é o género dos jamboeiros nas mirtáceas. Inclui também o cravinho, Syzygium aromaticum.",
      "Syzygium es el género de los jamboleros en las mirtáceas. Incluye también el clavo, Syzygium aromaticum.",
      "Syzygium est le genre des jamrosats chez les Myrtacées. Il comprend aussi le clou de girofle, Syzygium aromaticum.",
      "Syzygium è il genere dei jambloni nelle Mirtacee. Comprende anche il chiodo di garofano, Syzygium aromaticum.",
    ],
    [
      "Syzygium jambos ist der Rosenapfel.",
      "Syzygium jambos is the rose apple.",
      "Syzygium jambos é o jambo.",
      "Syzygium jambos es la pomarrosa.",
      "Syzygium jambos est la pomme-rose.",
      "Syzygium jambos è la mela rosa.",
    ],
    [
      "Syzygium cumini ist der Jambolan, Syzygium australe eine südliche Art derselben Gattung.",
      "Syzygium cumini is the jambolan, and Syzygium australe a southern species of the same genus.",
      "Syzygium cumini é o jambolão, e Syzygium australe uma espécie austral do mesmo género.",
      "Syzygium cumini es el jambolán, y Syzygium australe una especie austral del mismo género.",
      "Syzygium cumini est le jambolan, et Syzygium australe une espèce australe du même genre.",
      "Syzygium cumini è il jambolan, e Syzygium australe una specie australe dello stesso genere.",
    ],
  ),
  myrtus: genusNote(
    "Myrtus",
    [
      "Myrtus ist die Gattung der Myrte im engeren Sinn und der Namensgeber der Familie Myrtaceae.",
      "Myrtus is the genus of the myrtle in the narrow sense and the namesake of the family Myrtaceae.",
      "Myrtus é o género da murta em sentido estrito e deu o nome à família Myrtaceae.",
      "Myrtus es el género del mirto en sentido estricto y dio nombre a la familia Myrtaceae.",
      "Myrtus est le genre du myrte au sens strict et a donné son nom à la famille des Myrtaceae.",
      "Myrtus è il genere del mirto in senso stretto e ha dato il nome alla famiglia Myrtaceae.",
    ],
    [
      "Myrtus communis ist die Brautmyrte.",
      "Myrtus communis is the common myrtle.",
      "Myrtus communis é a murta.",
      "Myrtus communis es el mirto.",
      "Myrtus communis est le myrte commun.",
      "Myrtus communis è il mirto.",
    ],
    [
      "Die Gattung ist klein. Eugenia, Plinia und Syzygium sind andere Gattungen derselben Familie.",
      "The genus is small. Eugenia, Plinia and Syzygium are other genera of the same family.",
      "O género é pequeno. Eugenia, Plinia e Syzygium são outros géneros da mesma família.",
      "El género es pequeño. Eugenia, Plinia y Syzygium son otros géneros de la misma familia.",
      "Le genre est petit. Eugenia, Plinia et Syzygium sont d’autres genres de la même famille.",
      "Il genere è piccolo. Eugenia, Plinia e Syzygium sono altri generi della stessa famiglia.",
    ],
  ),
  eucalyptus: genusNote(
    "Eucalyptus",
    [
      "Eucalyptus ist eine Gattung der Myrtengewächse mit den Eukalypten, überwiegend aus Australien.",
      "Eucalyptus is a genus of the myrtle family, the eucalypts, mostly from Australia.",
      "Eucalyptus é um género das mirtáceas, os eucaliptos, na maior parte da Austrália.",
      "Eucalyptus es un género de las mirtáceas, los eucaliptos, en su mayor parte de Australia.",
      "Eucalyptus est un genre des Myrtacées, les eucalyptus, pour la plupart d’Australie.",
      "Eucalyptus è un genere delle Mirtacee, gli eucalipti, per la maggior parte dall’Australia.",
    ],
    [
      "Eucalyptus globulus ist der Blaue Eukalyptus.",
      "Eucalyptus globulus is the blue gum.",
      "Eucalyptus globulus é o eucalipto-azul.",
      "Eucalyptus globulus es el eucalipto azul.",
      "Eucalyptus globulus est l’eucalyptus bleu.",
      "Eucalyptus globulus è l’eucalipto blu.",
    ],
    [
      "Die Gattung steht im Kladogramm nicht bei den Fruchtmyrien der Tribus Myrteae.",
      "The genus does not stand with the fruiting myrtles of the tribe Myrteae on the cladogram.",
      "O género não está no cladograma junto das mirtas de fruto da tribo Myrteae.",
      "El género no está en el cladograma junto a los mirtos de fruto de la tribu Myrteae.",
      "Le genre n’est pas sur le cladogramme auprès des myrtes à fruits de la tribu des Myrteae.",
      "Il genere non sta nel cladogramma presso i mirti da frutto della tribù Myrteae.",
    ],
  ),
  pimenta: genusNote(
    "Pimenta",
    [
      "Pimenta ist eine Gattung der Myrtengewächse mit dem Nelkenpfeffer.",
      "Pimenta is a genus of the myrtle family that includes allspice.",
      "Pimenta é um género das mirtáceas com a pimenta-da-jamaica.",
      "Pimenta es un género de las mirtáceas con la pimienta de Jamaica.",
      "Pimenta est un genre des Myrtacées qui comprend le piment de la Jamaïque.",
      "Pimenta è un genere delle Mirtacee che comprende il pimento.",
    ],
    [
      "Pimenta dioica ist der Nelkenpfeffer. Das Epitheton dioica bedeutet zweihäusig.",
      "Pimenta dioica is allspice. The epithet dioica means dioecious.",
      "Pimenta dioica é a pimenta-da-jamaica. O epíteto dioica significa dióico.",
      "Pimenta dioica es la pimienta de Jamaica. El epíteto dioica significa dioico.",
      "Pimenta dioica est le piment de la Jamaïque. L’épithète dioica signifie dioïque.",
      "Pimenta dioica è il pimento. L’epiteto dioica significa dioico.",
    ],
    [
      "Pimenta racemosa ist der Bayrumbaum, eine andere Art derselben Gattung.",
      "Pimenta racemosa is the bay rum tree, another species of the same genus.",
      "Pimenta racemosa é o bayrum, outra espécie do mesmo género.",
      "Pimenta racemosa es el árbol de bay rum, otra especie del mismo género.",
      "Pimenta racemosa est le bois d’Inde, une autre espèce du même genre.",
      "Pimenta racemosa è l’albero del bay rum, un’altra specie dello stesso genere.",
    ],
  ),
  myrcianthes: genusNote(
    "Myrcianthes",
    [
      "Myrcianthes ist eine Gattung der Myrtengewächse in der Nachbarschaft von Eugenia.",
      "Myrcianthes is a genus of the myrtle family in the neighbourhood of Eugenia.",
      "Myrcianthes é um género das mirtáceas na vizinhança de Eugenia.",
      "Myrcianthes es un género de las mirtáceas en la vecindad de Eugenia.",
      "Myrcianthes est un genre des Myrtacées dans le voisinage d’Eugenia.",
      "Myrcianthes è un genere delle Mirtacee vicino a Eugenia.",
    ],
    [
      "Myrcianthes fragrans trägt das Epitheton des Duftes.",
      "Myrcianthes fragrans carries the epithet of fragrance.",
      "Myrcianthes fragrans traz o epíteto do aroma.",
      "Myrcianthes fragrans lleva el epíteto del aroma.",
      "Myrcianthes fragrans porte l’épithète du parfum.",
      "Myrcianthes fragrans porta l’epiteto del profumo.",
    ],
    [
      "Myrcianthes pungens ist der Guabiju.",
      "Myrcianthes pungens is the guabiju.",
      "Myrcianthes pungens é o guabiju.",
      "Myrcianthes pungens es el guabiyú.",
      "Myrcianthes pungens est le guabiju.",
      "Myrcianthes pungens è il guabiju.",
    ],
  ),
  rhodomyrtus: genusNote(
    "Rhodomyrtus",
    [
      "Rhodomyrtus ist eine kleine Gattung der Myrtengewächse. Der Name verbindet das Rosenrote mit der Myrte.",
      "Rhodomyrtus is a small genus of the myrtle family. The name joins the rose colour with the myrtle.",
      "Rhodomyrtus é um género pequeno das mirtáceas. O nome junta a cor rósea à murta.",
      "Rhodomyrtus es un género pequeño de las mirtáceas. El nombre une el color rosado con el mirto.",
      "Rhodomyrtus est un petit genre des Myrtacées. Le nom joint la couleur rosée au myrte.",
      "Rhodomyrtus è un genere piccolo delle Mirtacee. Il nome unisce il colore roseo al mirto.",
    ],
    [
      "Rhodomyrtus tomentosa ist die filzige Hügelguave.",
      "Rhodomyrtus tomentosa is the downy hill gooseberry.",
      "Rhodomyrtus tomentosa é a goiaba-do-morro.",
      "Rhodomyrtus tomentosa es la guayaba de cerro.",
      "Rhodomyrtus tomentosa est la goyave de colline.",
      "Rhodomyrtus tomentosa è la guava di collina.",
    ],
    [
      "Das Epitheton tomentosa bedeutet filzig und beschreibt die Behaarung, nicht die Gattung.",
      "The epithet tomentosa means felted and describes the hairs, not the genus.",
      "O epíteto tomentosa significa felpudo e descreve a pilosidade, não o género.",
      "El epíteto tomentosa significa afieltrado y describe la pilosidad, no el género.",
      "L’épithète tomentosa signifie tomenteux et décrit la pilosité, non le genre.",
      "L’epiteto tomentosa significa tomentoso e descrive la pelosità, non il genere.",
    ],
  ),
};

const GENUS_FRAME: Record<Locale, { definition: string; unknown: string; examples: [string, string] }> = {
  de: {
    definition: "{name} ist ein Gattungsname der botanischen Nomenklatur, das erste Wort eines Binomens.",
    unknown: "{name} hat die Form eines Gattungsnamens. Im lokalen Lexikon ist keine Familie dazu hinterlegt, deshalb wird keine Verwandtschaft behauptet.",
    examples: [
      "Der Artname setzt sich aus dieser Gattung und einem Artepitheton zusammen, etwa nach dem Muster Eugenia uniflora.",
      "Ohne den zweiten Namen bleibt offen, welche Art gemeint ist.",
    ],
  },
  en: {
    definition: "{name} is a genus name in botanical nomenclature, the first word of a binomial.",
    unknown: "{name} has the form of a genus name. No family is stored for it in the local lexicon, so no relationship is claimed.",
    examples: [
      "A species name joins this genus to a specific epithet, on the pattern of Eugenia uniflora.",
      "Without the second name it stays open which species is meant.",
    ],
  },
  pt: {
    definition: "{name} é um nome de género na nomenclatura botânica, a primeira palavra de um binómio.",
    unknown: "{name} tem a forma de um nome de género. Não há família registada no léxico local, por isso não se afirma parentesco.",
    examples: [
      "O nome da espécie junta este género a um epíteto específico, pelo modelo de Eugenia uniflora.",
      "Sem o segundo nome fica em aberto qual a espécie.",
    ],
  },
  es: {
    definition: "{name} es un nombre de género en la nomenclatura botánica, la primera palabra de un binomio.",
    unknown: "{name} tiene la forma de un nombre de género. No hay familia registrada en el léxico local, así que no se afirma parentesco.",
    examples: [
      "El nombre de la especie une este género a un epíteto específico, según el modelo de Eugenia uniflora.",
      "Sin el segundo nombre queda abierto cuál es la especie.",
    ],
  },
  fr: {
    definition: "{name} est un nom de genre dans la nomenclature botanique, le premier mot d’un binôme.",
    unknown: "{name} a la forme d’un nom de genre. Aucune famille n’est enregistrée dans le lexique local, donc aucune parenté n’est affirmée.",
    examples: [
      "Le nom d’espèce joint ce genre à une épithète spécifique, sur le modèle d’Eugenia uniflora.",
      "Sans le second nom, l’espèce visée reste ouverte.",
    ],
  },
  it: {
    definition: "{name} è un nome di genere nella nomenclatura botanica, la prima parola di un binomio.",
    unknown: "{name} ha la forma di un nome di genere. Nessuna famiglia è registrata nel lessico locale, quindi non si afferma una parentela.",
    examples: [
      "Il nome di specie unisce questo genere a un epiteto specifico, sul modello di Eugenia uniflora.",
      "Senza il secondo nome resta aperto quale specie si intenda.",
    ],
  },
};

const UNKNOWN_EPITHET: Record<Locale, { definition: string; context: string; examples: [string, string] }> = {
  de: {
    definition: "{name} hat die Form eines Artepithetons, des zweiten Wortes im Artnamen. Die Wortwurzel ist im lokalen Lexikon nicht hinterlegt, deshalb wird keine Herkunft erfunden.",
    context: "Ein Artepitheton nennt oft ein Merkmal, einen Ort oder eine Person. Welche Pflanze gemeint ist, entscheidet die Gattung davor. Endungen wie -ensis sind häufig Herkunftsangaben.",
    examples: [
      "Eugenia uniflora zeigt ein Blüten-Epitheton bei einer Kirschmyrte.",
      "Plinia cauliflora zeigt ein Epitheton für stammbürtige Blüten.",
    ],
  },
  en: {
    definition: "{name} has the form of a specific epithet, the second word of a species name. Its root is not stored in the local lexicon, so no origin is invented.",
    context: "A specific epithet often names a feature, a place or a person. Which plant is meant is decided by the genus in front. Endings such as -ensis are often statements of origin.",
    examples: [
      "Eugenia uniflora shows a flower epithet on a cherry myrtle.",
      "Plinia cauliflora shows an epithet for flowers borne on the trunk.",
    ],
  },
  pt: {
    definition: "{name} tem a forma de um epíteto específico, a segunda palavra do nome da espécie. A raiz não está no léxico local, por isso não se inventa uma origem.",
    context: "Um epíteto específico nomeia muitas vezes um traço, um lugar ou uma pessoa. Qual a planta, decide o género à frente. Terminações como -ensis são muitas vezes origens.",
    examples: [
      "Eugenia uniflora mostra um epíteto floral numa pitanga.",
      "Plinia cauliflora mostra um epíteto para flores no tronco.",
    ],
  },
  es: {
    definition: "{name} tiene la forma de un epíteto específico, la segunda palabra del nombre de la especie. La raíz no está en el léxico local, así que no se inventa un origen.",
    context: "Un epíteto específico nombra a menudo un rasgo, un lugar o una persona. Cuál es la planta, lo decide el género delante. Terminaciones como -ensis son a menudo orígenes.",
    examples: [
      "Eugenia uniflora muestra un epíteto floral en una pitanga.",
      "Plinia cauliflora muestra un epíteto para flores en el tronco.",
    ],
  },
  fr: {
    definition: "{name} a la forme d’une épithète spécifique, le second mot du nom d’espèce. La racine n’est pas dans le lexique local, donc aucune origine n’est inventée.",
    context: "Une épithète spécifique nomme souvent un trait, un lieu ou une personne. La plante visée est décidée par le genre devant. Des finales comme -ensis sont souvent des origines.",
    examples: [
      "Eugenia uniflora montre une épithète florale sur une pitanga.",
      "Plinia cauliflora montre une épithète pour des fleurs sur le tronc.",
    ],
  },
  it: {
    definition: "{name} ha la forma di un epiteto specifico, la seconda parola del nome di specie. La radice non è nel lessico locale, quindi non si inventa un’origine.",
    context: "Un epiteto specifico nomina spesso un tratto, un luogo o una persona. Quale pianta si intenda, lo decide il genere davanti. Desinenze come -ensis sono spesso origini.",
    examples: [
      "Eugenia uniflora mostra un epiteto fiorale su una pitanga.",
      "Plinia cauliflora mostra un epiteto per fiori sul tronco.",
    ],
  },
};

const CONCEPTS: Record<string, { labels: string[]; definition: Text; context: Text; examples: Pair }> = {};

function addConcept(id: string, labels: string[], definition: string[], context: string[], first: string[], second: string[]) {
  CONCEPTS[id] = { labels, definition: text(definition), context: text(context), examples: pair(first, second) };
}

addConcept(
  "epithet",
  ["artepitheton", "specific epithet", "epiteto especifico", "epíteto específico", "epiteto especifico", "épithète spécifique", "epiteto specifico"],
  [
    "Das Artepitheton ist das zweite Wort des wissenschaftlichen Artnamens. Es wird kleingeschrieben und richtet seine Endung nach dem grammatischen Geschlecht der Gattung.",
    "The specific epithet is the second word of the scientific species name. It is written in lower case, and its ending follows the grammatical gender of the genus.",
    "O epíteto específico é a segunda palavra do nome científico da espécie. Escreve-se em minúsculas, e a terminação segue o género gramatical do género.",
    "El epíteto específico es la segunda palabra del nombre científico de la especie. Se escribe en minúsculas, y la terminación sigue el género gramatical del género.",
    "L’épithète spécifique est le second mot du nom scientifique d’espèce. Elle s’écrit en minuscules, et sa finale suit le genre grammatical du genre.",
    "L’epiteto specifico è la seconda parola del nome scientifico di specie. Si scrive in minuscolo, e la desinenza segue il genere grammaticale del genere.",
  ],
  [
    "Es kann einen Standort, einen Wuchs, eine Farbe, eine Person oder einen Ort nennen. Allein, ohne Gattung, bezeichnet es keine Art.",
    "It may name a habitat, a habit, a colour, a person or a place. Alone, without a genus, it does not name a species.",
    "Pode nomear um habitat, um porte, uma cor, uma pessoa ou um lugar. Sozinho, sem género, não designa uma espécie.",
    "Puede nombrar un hábitat, un porte, un color, una persona o un lugar. Solo, sin género, no designa una especie.",
    "Elle peut nommer un habitat, un port, une couleur, une personne ou un lieu. Seule, sans genre, elle ne désigne pas une espèce.",
    "Può nominare un habitat, un portamento, un colore, una persona o un luogo. Da solo, senza genere, non designa una specie.",
  ],
  [
    "In Eugenia uniflora ist uniflora das Artepitheton.",
    "In Eugenia uniflora, uniflora is the specific epithet.",
    "Em Eugenia uniflora, uniflora é o epíteto específico.",
    "En Eugenia uniflora, uniflora es el epíteto específico.",
    "Dans Eugenia uniflora, uniflora est l’épithète spécifique.",
    "In Eugenia uniflora, uniflora è l’epiteto specifico.",
  ],
  [
    "rivularis, cauliflora und arborea sind weitere Epitheta mit verschiedener Bedeutung.",
    "rivularis, cauliflora and arborea are further epithets with different meanings.",
    "rivularis, cauliflora e arborea são outros epítetos com sentidos diferentes.",
    "rivularis, cauliflora y arborea son otros epítetos con sentidos distintos.",
    "rivularis, cauliflora et arborea sont d’autres épithètes de sens différents.",
    "rivularis, cauliflora e arborea sono altri epiteti con sensi diversi.",
  ],
);

addConcept(
  "binomial",
  ["binomen", "binomial", "binomio", "binómio", "binôme"],
  [
    "Ein Binomen ist der zweiteilige wissenschaftliche Name einer Art: Gattungsname und Artepitheton, etwa Eugenia uniflora.",
    "A binomial is the two-part scientific name of a species: genus name and specific epithet, such as Eugenia uniflora.",
    "Um binómio é o nome científico de duas palavras de uma espécie: género e epíteto específico, como Eugenia uniflora.",
    "Un binomio es el nombre científico de dos palabras de una especie: género y epíteto específico, como Eugenia uniflora.",
    "Un binôme est le nom scientifique en deux mots d’une espèce : genre et épithète spécifique, comme Eugenia uniflora.",
    "Un binomio è il nome scientifico in due parole di una specie: genere ed epiteto specifico, come Eugenia uniflora.",
  ],
  [
    "Beide Wörter stehen kursiv. Der Gattungsname wird großgeschrieben, das Epitheton klein. Ein älterer Name desselben Taxons ist ein Synonym, kein zweites Binomen mit eigener Pflanze.",
    "Both words are set in italics. The genus is capitalised, the epithet is not. An older name of the same taxon is a synonym, not a second binomial of a different plant.",
    "As duas palavras vão em itálico. O género leva maiúscula, o epíteto minúscula. Um nome mais antigo do mesmo táxon é um sinónimo, não um segundo binómio de outra planta.",
    "Las dos palabras van en cursiva. El género lleva mayúscula, el epíteto minúscula. Un nombre más antiguo del mismo taxón es un sinónimo, no un segundo binomio de otra planta.",
    "Les deux mots sont en italique. Le genre prend une majuscule, l’épithète une minuscule. Un nom plus ancien du même taxon est un synonyme, non un second binôme d’une autre plante.",
    "Le due parole vanno in corsivo. Il genere ha l’iniziale maiuscola, l’epiteto la minuscola. Un nome più antico dello stesso taxon è un sinonimo, non un secondo binomio di un’altra pianta.",
  ],
  [
    "Plinia cauliflora und das Synonym Myrciaria cauliflora bezeichnen dieselbe Jaboticaba.",
    "Plinia cauliflora and the synonym Myrciaria cauliflora name the same jaboticaba.",
    "Plinia cauliflora e o sinónimo Myrciaria cauliflora designam a mesma jabuticaba.",
    "Plinia cauliflora y el sinónimo Myrciaria cauliflora designan la misma jaboticaba.",
    "Plinia cauliflora et le synonyme Myrciaria cauliflora désignent le même jaboticaba.",
    "Plinia cauliflora e il sinonimo Myrciaria cauliflora designano lo stesso jaboticaba.",
  ],
  [
    "Das Artepitheton allein, etwa uniflora, ist noch kein Binomen.",
    "The specific epithet alone, such as uniflora, is not yet a binomial.",
    "O epíteto específico sozinho, como uniflora, ainda não é um binómio.",
    "El epíteto específico solo, como uniflora, aún no es un binomio.",
    "L’épithète spécifique seule, comme uniflora, n’est pas encore un binôme.",
    "L’epiteto specifico da solo, come uniflora, non è ancora un binomio.",
  ],
);

addConcept(
  "habitat-epithet",
  ["standort-epitheton", "habitat epithet", "epiteto de habitat", "epíteto de habitat", "epíteto de hábitat", "épithète d’habitat", "epiteto di habitat"],
  [
    "Ein Standort-Epitheton nennt den Ort, an dem eine Pflanze wächst: Bach, Sumpf, Berg, Wald oder Küste.",
    "A habitat epithet names the place where a plant grows: brook, marsh, mountain, wood or shore.",
    "Um epíteto de habitat nomeia o lugar onde uma planta cresce: ribeiro, pântano, montanha, bosque ou costa.",
    "Un epíteto de hábitat nombra el lugar donde crece una planta: arroyo, pantano, montaña, bosque o costa.",
    "Une épithète d’habitat nomme le lieu où une plante pousse : ruisseau, marais, montagne, bois ou rivage.",
    "Un epiteto di habitat nomina il luogo dove cresce una pianta: ruscello, palude, montagna, bosco o costa.",
  ],
  [
    "Es beschreibt den Standort und nicht die Blüte. rivularis meint Bäche, palustris Sümpfe, montana Berge, sylvestris den Wald.",
    "It describes the site and not the flower. rivularis means brooks, palustris marshes, montana mountains, sylvestris woodland.",
    "Descreve o sítio e não a flor. rivularis significa ribeiros, palustris pântanos, montana montanhas, sylvestris o bosque.",
    "Describe el sitio y no la flor. rivularis significa arroyos, palustris pantanos, montana montañas, sylvestris el bosque.",
    "Elle décrit le lieu et non la fleur. rivularis signifie les ruisseaux, palustris les marais, montana les montagnes, sylvestris le bois.",
    "Descrive il luogo e non il fiore. rivularis significa ruscelli, palustris paludi, montana montagne, sylvestris il bosco.",
  ],
  [
    "cauliflora und uniflora sind dagegen Blüten-Epitheta.",
    "cauliflora and uniflora, by contrast, are flower epithets.",
    "cauliflora e uniflora são, pelo contrário, epítetos florais.",
    "cauliflora y uniflora son, en cambio, epítetos florales.",
    "cauliflora et uniflora sont au contraire des épithètes florales.",
    "cauliflora e uniflora sono invece epiteti fiorali.",
  ],
  [
    "arborea und nana beschreiben den Wuchs, nicht das Habitat.",
    "arborea and nana describe the growth, not the habitat.",
    "arborea e nana descrevem o porte, não o habitat.",
    "arborea y nana describen el porte, no el hábitat.",
    "arborea et nana décrivent le port, non l’habitat.",
    "arborea e nana descrivono il portamento, non l’habitat.",
  ],
);

addConcept(
  "habitat",
  ["habitat", "hábitat"],
  [
    "Das Habitat ist der Lebensraum einer Pflanze: Boden, Wasser, Licht und Nachbarschaft, in der sie wächst.",
    "The habitat is the living place of a plant: the soil, water, light and neighbourhood in which it grows.",
    "O habitat é o lugar de vida de uma planta: solo, água, luz e vizinhança em que cresce.",
    "El hábitat es el lugar de vida de una planta: suelo, agua, luz y vecindad en que crece.",
    "L’habitat est le lieu de vie d’une plante : sol, eau, lumière et voisinage où elle pousse.",
    "L’habitat è il luogo di vita di una pianta: suolo, acqua, luce e vicinato in cui cresce.",
  ],
  [
    "Ein Standort-Epitheton fasst diesen Lebensraum in einem Wort des Artnamens. Das Habitat selbst ist kein Rang und keine Klade.",
    "A habitat epithet packs that living place into one word of the species name. The habitat itself is not a rank and not a clade.",
    "Um epíteto de habitat condensa esse lugar numa palavra do nome da espécie. O habitat em si não é uma categoria nem um clado.",
    "Un epíteto de hábitat condensa ese lugar en una palabra del nombre de la especie. El hábitat en sí no es un rango ni un clado.",
    "Une épithète d’habitat condense ce lieu en un mot du nom d’espèce. L’habitat lui-même n’est ni un rang ni un clade.",
    "Un epiteto di habitat condensa quel luogo in una parola del nome di specie. L’habitat in sé non è un rango né un clade.",
  ],
  [
    "rivularis verweist auf Bachufer, palustris auf Sümpfe.",
    "rivularis points to brook banks, palustris to marshes.",
    "rivularis aponta para margens de ribeiro, palustris para pântanos.",
    "rivularis señala orillas de arroyo, palustris pantanos.",
    "rivularis désigne des berges de ruisseau, palustris des marais.",
    "rivularis indica rive di ruscello, palustris paludi.",
  ],
  [
    "Die Herkunft im Kladogramm, etwa die Tropen, ist das wilde Areal und nicht automatisch dasselbe wie das Epitheton.",
    "The origin on the cladogram, for example the tropics, is the wild range and not automatically the same as the epithet.",
    "A origem no cladograma, por exemplo os trópicos, é a área selvagem e não automaticamente o mesmo que o epíteto.",
    "El origen en el cladograma, por ejemplo los trópicos, es el área silvestre y no automáticamente lo mismo que el epíteto.",
    "L’origine sur le cladogramme, par exemple les tropiques, est l’aire sauvage et non automatiquement la même chose que l’épithète.",
    "L’origine nel cladogramma, per esempio i tropici, è l’areale spontaneo e non automaticamente la stessa cosa dell’epiteto.",
  ],
);

function norm(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[.*]/g, "")
    .trim();
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function fill(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

const BINOMIAL_LEAD: Record<Locale, string> = {
  de: "{name} ist ein zweiteiliger Artname.",
  en: "{name} is a two-part species name.",
  pt: "{name} é um nome de espécie em duas palavras.",
  es: "{name} es un nombre de especie en dos palabras.",
  fr: "{name} est un nom d’espèce en deux mots.",
  it: "{name} è un nome di specie in due parole.",
};

const EPITHET_ALIAS: Record<string, string> = {
  silvestris: "sylvestris",
  rivulare: "rivularis",
  cauliflorus: "cauliflora",
  cauliflorum: "cauliflora",
  uniflorus: "uniflora",
  uniflorum: "uniflora",
  arboreus: "arborea",
  arboreum: "arborea",
  edule: "edulis",
  paniculatum: "paniculata",
  paniculatus: "paniculata",
};

function epithetKey(value: string) {
  const lower = value.toLowerCase();
  return EPITHET_ALIAS[lower] ?? lower;
}

function fromEpithet(key: string, locale: Locale, genus?: string): BotanicalNameExplanation {
  const epithet = EPITHETS[key];
  const shown = genus ? `${capitalize(genus.toLowerCase())} ${key}` : key;
  const genusNote = genus ? GENERA[genus.toLowerCase()] : undefined;
  const definition = genus ? `${fill(BINOMIAL_LEAD[locale], { name: shown })} ${epithet.meaning[locale]}` : epithet.meaning[locale];
  const context = genusNote ? `${genusNote.note[locale]} ${epithet.place[locale]}` : epithet.place[locale];
  const genusExample = genusNote?.examples[locale][0] ?? "";
  const examples =
    genusExample && !genusExample.toLowerCase().includes(key)
      ? [genusExample, epithet.examples[locale][0]]
      : [...epithet.examples[locale]];
  const imageQueries = [...new Set([genus ? shown : "", epithet.wiki ?? ""].filter(Boolean))];
  return { term: shown, definition, context, examples, related: RELATED[locale], imageQueries, italic: true };
}

function fromGenus(name: string, locale: Locale): BotanicalNameExplanation {
  const known = GENERA[name.toLowerCase()];
  const frame = GENUS_FRAME[locale];
  const shown = capitalize(name.toLowerCase());
  if (!known) {
    return {
      term: shown,
      definition: fill(frame.definition, { name: shown }),
      context: fill(frame.unknown, { name: shown }),
      examples: frame.examples,
      related: RELATED[locale],
      imageQueries: [],
      italic: true,
      sparse: true,
    };
  }
  return {
    term: shown,
    definition: `${fill(frame.definition, { name: shown })} ${known.note[locale]}`,
    context: known.note[locale],
    examples: [...known.examples[locale]],
    related: RELATED[locale],
    imageQueries: [known.wiki],
    italic: true,
  };
}

const STEM_GLOSS: { stem: string; gloss: Record<Locale, string> }[] = [
  { stem: "lurid", gloss: { de: "gelblich-trüb, fahl", en: "dull yellow, wan", pt: "amarelo baço, pálido", es: "amarillo turbio, pálido", fr: "jaune terne, blême", it: "giallo spento, smorto" } },
  { stem: "fusc", gloss: { de: "bräunlich, dunkel", en: "dusky brown", pt: "acastanhado, escuro", es: "pardusco, oscuro", fr: "brun sombre", it: "bruno scuro" } },
  { stem: "alb", gloss: { de: "weiß", en: "white", pt: "branco", es: "blanco", fr: "blanc", it: "bianco" } },
  { stem: "nigr", gloss: { de: "schwarz", en: "black", pt: "preto", es: "negro", fr: "noir", it: "nero" } },
  { stem: "flav", gloss: { de: "gelb", en: "yellow", pt: "amarelo", es: "amarillo", fr: "jaune", it: "giallo" } },
  { stem: "virid", gloss: { de: "grün", en: "green", pt: "verde", es: "verde", fr: "vert", it: "verde" } },
  { stem: "glabr", gloss: { de: "kahl", en: "hairless", pt: "glabro", es: "glabro", fr: "glabre", it: "glabro" } },
  { stem: "foli", gloss: { de: "Blatt", en: "leaf", pt: "folha", es: "hoja", fr: "feuille", it: "foglia" } },
  { stem: "flor", gloss: { de: "Blüte", en: "flower", pt: "flor", es: "flor", fr: "fleur", it: "fiore" } },
  { stem: "carp", gloss: { de: "Frucht", en: "fruit", pt: "fruto", es: "fruto", fr: "fruit", it: "frutto" } },
  { stem: "phyll", gloss: { de: "Blatt", en: "leaf", pt: "folha", es: "hoja", fr: "feuille", it: "foglia" } },
];

const SUFFIX_GLOSS: { suffix: string; gloss: Record<Locale, string> }[] = [
  { suffix: "escens", gloss: { de: "sich verfärbend, werdend", en: "becoming, turning", pt: "a tornar-se, a mudar de cor", es: "que se vuelve, que cambia de color", fr: "devenant, virant", it: "che diventa, che vira" } },
  { suffix: "oides", gloss: { de: "ähnlich", en: "resembling", pt: "semelhante", es: "semejante", fr: "ressemblant à", it: "simile a" } },
  { suffix: "ifolius", gloss: { de: "blättrig", en: "leaved", pt: "de folhas", es: "de hojas", fr: "à feuilles", it: "a foglie" } },
  { suffix: "ifolium", gloss: { de: "blättrig", en: "leaved", pt: "de folhas", es: "de hojas", fr: "à feuilles", it: "a foglie" } },
  { suffix: "ifolia", gloss: { de: "blättrig", en: "leaved", pt: "de folhas", es: "de hojas", fr: "à feuilles", it: "a foglie" } },
  { suffix: "iflorus", gloss: { de: "blütig", en: "flowered", pt: "de flores", es: "de flores", fr: "à fleurs", it: "a fiori" } },
  { suffix: "iflora", gloss: { de: "blütig", en: "flowered", pt: "de flores", es: "de flores", fr: "à fleurs", it: "a fiori" } },
  { suffix: "iflorum", gloss: { de: "blütig", en: "flowered", pt: "de flores", es: "de flores", fr: "à fleurs", it: "a fiori" } },
  { suffix: "ocarpus", gloss: { de: "früchtig", en: "fruited", pt: "de frutos", es: "de frutos", fr: "à fruits", it: "a frutti" } },
  { suffix: "ocarpa", gloss: { de: "früchtig", en: "fruited", pt: "de frutos", es: "de frutos", fr: "à fruits", it: "a frutti" } },
  { suffix: "ocarpum", gloss: { de: "früchtig", en: "fruited", pt: "de frutos", es: "de frutos", fr: "à fruits", it: "a frutti" } },
  { suffix: "ensis", gloss: { de: "von einem Ort stammend", en: "from a place", pt: "originário de um lugar", es: "procedente de un lugar", fr: "originaire d’un lieu", it: "originario di un luogo" } },
  { suffix: "icola", gloss: { de: "bewohnend", en: "dwelling", pt: "que habita", es: "que habita", fr: "qui habite", it: "che abita" } },
  { suffix: "arius", gloss: { de: "zugehörig", en: "pertaining to", pt: "relativo a", es: "relativo a", fr: "relatif à", it: "relativo a" } },
  { suffix: "aria", gloss: { de: "zugehörig", en: "pertaining to", pt: "relativo a", es: "relativo a", fr: "relatif à", it: "relativo a" } },
  { suffix: "arium", gloss: { de: "zugehörig", en: "pertaining to", pt: "relativo a", es: "relativo a", fr: "relatif à", it: "relativo a" } },
  { suffix: "atus", gloss: { de: "versehen mit", en: "provided with", pt: "provido de", es: "provisto de", fr: "muni de", it: "munito di" } },
  { suffix: "ata", gloss: { de: "versehen mit", en: "provided with", pt: "provido de", es: "provisto de", fr: "muni de", it: "munito di" } },
  { suffix: "atum", gloss: { de: "versehen mit", en: "provided with", pt: "provido de", es: "provisto de", fr: "muni de", it: "munito di" } },
];

const PART_DEF: Record<Locale, string> = {
  de: "{name} ist ein zusammengesetztes Artepitheton. Erkennbare Teile: {parts}.",
  en: "{name} is a compound specific epithet. Recognisable parts: {parts}.",
  pt: "{name} é um epíteto específico composto. Partes reconhecíveis: {parts}.",
  es: "{name} es un epíteto específico compuesto. Partes reconocibles: {parts}.",
  fr: "{name} est une épithète spécifique composée. Parties reconnaissables : {parts}.",
  it: "{name} è un epiteto specifico composto. Parti riconoscibili: {parts}.",
};

const PART_CONTEXT: Record<Locale, string> = {
  de: "In Artnamen beschreibt so ein Epitheton Farbe, Form oder ein Organ, oft an Blatt, Blüte, Frucht oder am Herbarbeleg. Ohne die Gattung davor benennt es keine Art.",
  en: "In a species name such an epithet describes a colour, a shape or an organ, often of the leaf, flower, fruit or the herbarium specimen. Without the genus in front it does not name a species.",
  pt: "Num nome de espécie um epíteto assim descreve cor, forma ou um órgão, muitas vezes na folha, na flor, no fruto ou no exemplar de herbário. Sem o género à frente não designa uma espécie.",
  es: "En un nombre de especie un epíteto así describe color, forma o un órgano, a menudo en la hoja, la flor, el fruto o el ejemplar de herbario. Sin el género delante no designa una especie.",
  fr: "Dans un nom d’espèce une telle épithète décrit une couleur, une forme ou un organe, souvent sur la feuille, la fleur, le fruit ou la part d’herbier. Sans le genre devant, elle ne nomme pas une espèce.",
  it: "In un nome di specie un epiteto così descrive colore, forma o un organo, spesso su foglia, fiore, frutto o sul campione d’erbario. Senza il genere davanti non designa una specie.",
};

const PART_REST: Record<Locale, string> = {
  de: "Der Rest „{rest}“ steht nicht in der lokalen Stammliste und wird nicht übersetzt.",
  en: "The remainder “{rest}” is not in the local stem list and is not translated.",
  pt: "O resto “{rest}” não está na lista local de radicais e não é traduzido.",
  es: "El resto “{rest}” no está en la lista local de raíces y no se traduce.",
  fr: "Le reste « {rest} » n’est pas dans la liste locale des radicaux et n’est pas traduit.",
  it: "Il resto “{rest}” non è nella lista locale dei temi e non viene tradotto.",
};

function parseEpithet(raw: string) {
  const name = raw.toLowerCase();
  const suffix = [...SUFFIX_GLOSS].sort((a, b) => b.suffix.length - a.suffix.length).find((item) => name.endsWith(item.suffix) && name.length > item.suffix.length + 2);
  let rest = suffix ? name.slice(0, -suffix.suffix.length) : name;
  const stems: (typeof STEM_GLOSS)[number][] = [];
  while (rest) {
    const hit = [...STEM_GLOSS].filter((item) => rest.startsWith(item.stem)).sort((a, b) => b.stem.length - a.stem.length)[0];
    if (!hit) break;
    stems.push(hit);
    rest = rest.slice(hit.stem.length);
    if ((rest.startsWith("i") || rest.startsWith("o")) && STEM_GLOSS.some((item) => rest.slice(1).startsWith(item.stem))) rest = rest.slice(1);
  }
  if (!suffix && !stems.length) return null;
  return { suffix, stems, unknown: rest };
}

function fromUnknownEpithet(name: string, locale: Locale): BotanicalNameExplanation {
  const copy = UNKNOWN_EPITHET[locale];
  const parsed = parseEpithet(name);
  if (parsed && (parsed.stems.length || parsed.suffix)) {
    const parts = [
      ...parsed.stems.map((item) => `${item.stem}- (${item.gloss[locale]})`),
      ...(parsed.suffix ? [`-${parsed.suffix.suffix} (${parsed.suffix.gloss[locale]})`] : []),
    ].join(", ");
    const rest = parsed.unknown ? fill(PART_REST[locale], { rest: parsed.unknown }) : "";
    return {
      term: name.toLowerCase(),
      definition: fill(PART_DEF[locale], { name: name.toLowerCase(), parts }),
      context: `${PART_CONTEXT[locale]} ${rest}`.trim(),
      examples: copy.examples,
      related: RELATED[locale],
      imageQueries: [],
      italic: true,
    };
  }
  return {
    term: name.toLowerCase(),
    definition: fill(copy.definition, { name: name.toLowerCase() }),
    context: copy.context,
    examples: copy.examples,
    related: RELATED[locale],
    imageQueries: [],
    italic: true,
  };
}

function looksLikeStrongGenus(value: string) {
  return value.length >= 6 && /(?:anthes|anthus|odendron|dendron|spermum|sperma)$/.test(value);
}

function looksLikeGenusCandidate(value: string) {
  return value.length >= 5 && /(?:anthes|anthus|odendron|dendron|carpa|carpus|phyllum|phyllus|spermum|sperma|ia|us|um|a)$/.test(value) && !looksLikeEpithet(value);
}

function conceptHit(query: string, locale: Locale): BotanicalNameExplanation | null {
  const needle = norm(query);
  for (const concept of Object.values(CONCEPTS)) {
    if (!concept.labels.some((label) => norm(label) === needle)) continue;
    return {
      term: concept.labels.find((label) => norm(label) === needle) ?? query,
      definition: concept.definition[locale],
      context: concept.context[locale],
      examples: [...concept.examples[locale]],
      related: RELATED[locale].filter((label) => norm(label) !== needle),
      imageQueries: [],
      italic: false,
    };
  }
  return null;
}

function looksLikeEpithet(value: string) {
  return value.length >= 6 && EPITHET_SUFFIX.test(value);
}

function cleanTokens(raw: string) {
  return raw
    .replace(/[×*]/g, " ")
    .replace(/[(),;:]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function explainBotanicalName(query: string, locale: Locale): BotanicalNameExplanation | null {
  const concept = conceptHit(query, locale);
  if (concept) return concept;

  const tokens = cleanTokens(query.trim());
  if (tokens.length === 0 || tokens.length > 4) return null;

  if (tokens.length >= 2 && /^[A-Za-z][A-Za-z-]{2,}$/.test(tokens[0]) && /^[A-Za-z][A-Za-z-]{3,}$/.test(tokens[1])) {
    const genus = tokens[0];
    const epithet = epithetKey(tokens[1]);
    const genusLower = genus.toLowerCase();
    if (EPITHETS[epithet]) return fromEpithet(epithet, locale, genus);
    if (GENERA[genusLower] || looksLikeStrongGenus(genusLower) || looksLikeGenusCandidate(genusLower) || looksLikeEpithet(epithet)) {
      const base = GENERA[genusLower] || looksLikeStrongGenus(genusLower) || looksLikeGenusCandidate(genusLower) ? fromGenus(genus, locale) : fromUnknownEpithet(epithet, locale);
      const shown = `${capitalize(genusLower)} ${epithet}`;
      return {
        ...base,
        term: shown,
        imageQueries: [shown],
        italic: true,
        sparse: base.sparse,
      };
    }
  }

  if (tokens.length !== 1 || !/^[A-Za-z][A-Za-z-]{3,}$/.test(tokens[0])) return null;
  const word = tokens[0];
  const lower = epithetKey(word);
  if (EPITHETS[lower]) return fromEpithet(lower, locale);
  if (GENERA[lower] || looksLikeStrongGenus(lower)) return fromGenus(word, locale);
  if (word === word.toLowerCase() && looksLikeEpithet(lower)) return fromUnknownEpithet(lower, locale);
  if (looksLikeGenusCandidate(lower)) return fromGenus(word, locale);
  if (looksLikeEpithet(lower)) return fromUnknownEpithet(lower, locale);
  return null;
}

export function botanicalImageQueries(query: string, locale: Locale) {
  return explainBotanicalName(query, locale)?.imageQueries ?? [];
}
