/**
 * Curated, multilingual plant profiles for the taxon detail modal.
 * Prefer these over short cladogram summaries when Wikipedia/dossier is thin.
 */
import type { UiLang } from "@/lib/cladogramData";

export type ProfileSectionId =
  | "morphology"
  | "leaves"
  | "flowers"
  | "fruit"
  | "seeds"
  | "distribution"
  | "habitat"
  | "climate"
  | "care"
  | "use"
  | "grafting";

export type TaxonProfile = {
  name: string;
  sections: Partial<Record<ProfileSectionId, Partial<Record<UiLang, string>>>>;
};

function L(
  de: string,
  en: string,
  es: string,
  fr: string,
  it: string,
  pt: string,
): Partial<Record<UiLang, string>> {
  return { de, en, es, fr, it, pt };
}

const PROFILES: TaxonProfile[] = [
  {
    name: "Plinia",
    sections: {
      morphology: L(
        "Plinia ist eine Gattung der Myrtengewächse (Myrtaceae) in der Untertribus Pliniinae. Rund 70 akzeptierte Arten gehören dazu; viele Kulturformen sind stammblütige Jaboticabas. Blüten und Beeren sitzen oft direkt an Stamm und älteren Ästen. Die Gattung ist eng mit Myrciaria verwandt — ältere Kombinationen wie Myrciaria cauliflora werden heute unter Plinia geführt.",
        "Plinia is a myrtle genus (Myrtaceae) in subtribe Pliniinae. About 70 accepted species belong here; many cultivated forms are cauliflorous jaboticabas. Flowers and berries often sit on the trunk and older wood. The genus is closely related to Myrciaria — older combinations such as Myrciaria cauliflora are now placed in Plinia.",
        "Plinia es un género de mirtáceas (Myrtaceae) en la subtribu Pliniinae. Unas 70 especies aceptadas pertenecen aquí; muchas formas cultivadas son jaboticabas caulifloras. Flores y bayas suelen nacer en el tronco y la madera vieja. Está muy relacionado con Myrciaria: combinaciones antiguas como Myrciaria cauliflora se sitúan hoy en Plinia.",
        "Plinia est un genre de myrtacées (Myrtaceae) dans la sous-tribu Pliniinae. Environ 70 espèces acceptées y appartiennent ; de nombreuses formes cultivées sont des jaboticabas cauliflores. Fleurs et baies naissent souvent sur le tronc et le vieux bois. Le genre est proche de Myrciaria — d’anciennes combinaisons comme Myrciaria cauliflora sont aujourd’hui placées dans Plinia.",
        "Plinia è un genere di mirtacee (Myrtaceae) nella sottotribù Pliniinae. Circa 70 specie accettate vi appartengono; molte forme coltivate sono jaboticaba cauliflore. Fiori e bacche nascono spesso su tronco e legno vecchio. Il genere è affine a Myrciaria — combinazioni antiche come Myrciaria cauliflora sono oggi collocate in Plinia.",
        "Plinia é um género de mirtáceas (Myrtaceae) na subtribo Pliniinae. Cerca de 70 espécies aceites pertencem aqui; muitas formas cultivadas são jabuticabas caulifloras. Flores e bagas surgem muitas vezes no tronco e na madeira velha. O género é próximo de Myrciaria — combinações antigas como Myrciaria cauliflora ficam hoje em Plinia.",
      ),
      distribution: L(
        "Natürliche Verbreitung im tropischen und subtropischen Amerika, mit Schwerpunkt in Brasilien und angrenzenden Feuchtwäldern. In Sammlungen weltweit als Obstexoten und Ziergehölze.",
        "Native range in tropical and subtropical America, centred on Brazil and nearby moist forests. In collections worldwide as fruit exotics and ornamental trees.",
        "Área natural en América tropical y subtropical, centrada en Brasil y bosques húmedos cercanos. En colecciones mundiales como frutales exóticos y ornamentales.",
        "Aire naturelle en Amérique tropicale et subtropicale, centrée sur le Brésil et les forêts humides voisines. En collections mondiales comme fruits exotiques et ornementales.",
        "Areale naturale in America tropicale e subtropicale, centrato sul Brasile e sui boschi umidi vicini. Nelle collezioni mondiali come frutti esotici e ornamentali.",
        "Área natural na América tropical e subtropical, centrada no Brasil e em matas úmidas próximas. Em coleções mundiais como frutos exóticos e ornamentais.",
      ),
      care: L(
        "Die meisten Kulturarten brauchen hellen bis sonnigen Standort, leicht saures durchlässiges Substrat, gleichmäßige Feuchte und frostfreie Überwinterung. Veredelung innerhalb der Gattung verkürzt die Zeit bis zum Fruchten.",
        "Most cultivated species need bright to sunny sites, a slightly acidic free-draining mix, even moisture and frost-free winter housing. Grafting within the genus shortens the wait to fruit.",
        "La mayoría de especies cultivadas piden sitio luminoso a soleado, sustrato algo ácido y drenante, humedad uniforme e invernada sin heladas. El injerto dentro del género acorta la espera de fruto.",
        "La plupart des espèces cultivées demandent un site lumineux à ensoleillé, un substrat légèrement acide et drainant, une humidité régulière et un hivernage hors gel. Le greffage dans le genre raccourcit l’attente de fruits.",
        "La maggior parte delle specie coltivate chiede sito luminoso o soleggiato, substrato leggermente acido e drenante, umidità uniforme e svernamento senza gelo. L’innesto entro il genere abbrevia l’attesa del frutto.",
        "A maioria das espécies cultivadas pede local claro a ensolarado, substrato levemente ácido e drenado, umidade uniforme e invernada sem geada. A enxertia dentro do género encurta a espera por frutos.",
      ),
      grafting: L(
        "Im Kladogramm dienen Plinia-Arten einander als Unterlage, vor allem Plinia cauliflora. Nahe Verwandtschaft und ähnliche Kulturansprüche begünstigen die Verträglichkeit.",
        "On the cladogram, Plinia species serve as rootstocks for one another, especially Plinia cauliflora. Close kinship and similar cultural needs favour compatibility.",
        "En el cladograma, las especies de Plinia sirven de patrón unas a otras, sobre todo Plinia cauliflora. El parentesco cercano y el cultivo similar favorecen la compatibilidad.",
        "Sur le cladogramme, les Plinia servent de porte-greffe les unes aux autres, surtout Plinia cauliflora. La parenté proche et des besoins culturels similaires favorisent la compatibilité.",
        "Nel cladogramma le Plinia fungono da portinnesto l’una per l’altra, soprattutto Plinia cauliflora. Parentela stretta e coltura simile favoriscono la compatibilità.",
        "No cladograma, as espécies de Plinia servem de porta-enxerto umas às outras, sobretudo Plinia cauliflora. Parentesco próximo e cultivo semelhante favorecem a compatibilidade.",
      ),
    },
  },
  {
    name: "Plinia cauliflora",
    sections: {
      morphology: L(
        "Plinia cauliflora (Jaboticaba) ist ein langsam wachsendes, oft mehrstämmiges Myrtengewächs. Typisch ist die Cauliflorie: Blüten und Früchte sitzen direkt an Stamm und älteren Ästen, nicht an den Triebspitzen. Die Rinde ist glatt bis leicht schuppig, der Habitus im Kübel kompakter als im brasilianischen Freiland.",
        "Plinia cauliflora (jaboticaba) is a slow-growing, often multi-stemmed myrtle. Its hallmark is cauliflory: flowers and fruit form on the trunk and older branches, not at shoot tips. Bark is smooth to lightly flaking; container plants stay more compact than open-ground trees in Brazil.",
        "Plinia cauliflora (jaboticaba) es una mirtácea de crecimiento lento, a menudo multitroncal. Su rasgo clave es la caulifloria: flores y frutos nacen en el tronco y ramas viejas, no en los extremos. La corteza es lisa o algo escamosa; en maceta queda más compacta que en Brasil.",
        "Plinia cauliflora (jaboticaba) est une myrtacée à croissance lente, souvent polycaule. Elle se distingue par la cauliflorie : fleurs et fruits naissent sur le tronc et les vieux rameaux, pas aux extrémités. L’écorce est lisse à légèrement écailleuse ; en pot la plante reste plus compacte.",
        "Plinia cauliflora (jaboticaba) è una mirtacea a crescita lenta, spesso plurifusto. Il tratto tipico è la caulifloria: fiori e frutti nascono su tronco e rami vecchi, non sulle punte. La corteccia è liscia o leggermente scagliosa; in vaso resta più compatta.",
        "Plinia cauliflora (jabuticaba) é uma mirtácea de crescimento lento, muitas vezes multitronco. O traço típico é a caulifloria: flores e frutos surgem no tronco e ramos velhos, não nas pontas. A casca é lisa a levemente escamada; em vaso fica mais compacta.",
      ),
      leaves: L(
        "Blätter gegenständig, elliptisch bis lanzettlich, ledrig und glänzend. Junge Triebe oft rötlich; ältere Blätter dunkelgrün. Der Blattwechsel bleibt unauffällig immergrün.",
        "Leaves opposite, elliptic to lanceolate, leathery and glossy. Young shoots often reddish; mature leaves dark green. The canopy stays evergreen with quiet leaf turnover.",
        "Hojas opuestas, elípticas a lanceoladas, coriáceas y brillantes. Brotes jóvenes a menudo rojizos; hojas maduras verde oscuro. El follaje es perenne con recambio discreto.",
        "Feuilles opposées, elliptiques à lancéolées, coriaces et luisantes. Jeunes pousses souvent rougeâtres ; feuilles adultes vert foncé. Le feuillage reste sempervirent.",
        "Foglie opposte, ellittiche o lanceolate, coriacee e lucide. I getti giovani sono spesso rossastri; le foglie mature verde scuro. La chioma resta sempreverde.",
        "Folhas opostas, elípticas a lanceoladas, coriáceas e brilhantes. Brotações jovens muitas vezes avermelhadas; folhas maduras verde-escuras. A copa permanece perene.",
      ),
      flowers: L(
        "Weiße, büschelige Blüten sitzen direkt am Stamm. Insektenbestäubung ist üblich; viele Klone sind weitgehend selbstfertil. Blüte und Fruchtansatz brauchen stabile Wärme und ausreichend Licht.",
        "White, clustered flowers sit on the trunk. Insect pollination is common; many clones are largely self-fertile. Flowering and fruit set need steady warmth and enough light.",
        "Flores blancas en racimos sobre el tronco. La polinización por insectos es habitual; muchos clones son mayormente autocompatibles. Floración y cuaje piden calor estable y luz suficiente.",
        "Fleurs blanches en bouquets sur le tronc. La pollinisation par insectes est courante ; de nombreux clones sont largement autofertiles. Floraison et nouaison demandent chaleur stable et lumière.",
        "Fiori bianchi a ciuffi sul tronco. L’impollinazione entomofila è comune; molti cloni sono in gran parte autofertili. Fioritura e allegagione chiedono calore stabile e luce.",
        "Flores brancas em tufos no tronco. Polinização por insetos é comum; muitos clones são em grande parte autoférteis. Floração e pegamento pedem calor estável e luz.",
      ),
      fruit: L(
        "Dunkle, dünnschalige Beeren reifen am Stamm. Das Fruchtfleisch ist gallertartig-süßsäuerlich; die Schale enthält Gerbstoffe und Anthocyane. Früchte sind druckempfindlich und nach der Ernte rasch zu verbrauchen.",
        "Dark, thin-skinned berries ripen on the trunk. The pulp is gelatinous and sweet-tart; the skin holds tannins and anthocyanins. Fruit bruises easily and should be used soon after harvest.",
        "Bayas oscuras de piel fina maduran en el tronco. La pulpa es gelatinosa y agridulce; la piel aporta taninos y antocianos. El fruto es delicado y conviene consumirlo pronto.",
        "Baies sombres à peau fine mûrissent sur le tronc. La pulpe est gélatineuse, douce-acide ; la peau porte tanins et anthocyanes. Les fruits sont fragiles et se consomment vite.",
        "Bacche scure a buccia sottile maturano sul tronco. La polpa è gelatinosa, agrodolce; la buccia contiene tannini e antociani. I frutti sono delicati e vanno usati presto.",
        "Bagas escuras de casca fina amadurecem no tronco. A polpa é gelatinosa e agridoce; a casca traz taninos e antocianinas. Os frutos são sensíveis e devem ser usados logo.",
      ),
      seeds: L(
        "Meist ein bis wenige Samen pro Frucht. Frische Samen keimen besser als getrocknete; Sämlinge brauchen Jahre bis zur ersten Blüte. Veredelung verkürzt die Wartezeit auf Früchte.",
        "Usually one to a few seeds per fruit. Fresh seed germinates better than dried seed; seedlings need years to first flowering. Grafting shortens the wait for fruit.",
        "Suele haber una o pocas semillas por fruto. La semilla fresca germina mejor que la seca; los plantones tardan años en florecer. El injerto acorta la espera de fruto.",
        "En général une à quelques graines par fruit. La graine fraîche germe mieux que la sèche ; les semis mettent des années à fleurir. Le greffage raccourcit l’attente de fruits.",
        "Di solito uno o pochi semi per frutto. Il seme fresco germina meglio di quello secco; le piantine impiegheranno anni a fiorire. L’innesto abbrevia l’attesa del frutto.",
        "Em geral uma a poucas sementes por fruto. Semente fresca germina melhor que seca; mudas demoram anos para florir. A enxertia encurta a espera por frutos.",
      ),
      distribution: L(
        "Heimat ist die Mata Atlântica und angrenzende Feuchtwälder Brasiliens. In Sammlungen weltweit gilt Jaboticaba als eine der bekanntesten südamerikanischen Obstexoten.",
        "Native to Brazil’s Atlantic Forest and nearby moist woodland. In collections worldwide, jaboticaba is among the best-known South American fruit exotics.",
        "Es nativa de la Mata Atlántica y bosques húmedos cercanos de Brasil. En colecciones mundiales, la jaboticaba es uno de los frutales exóticos sudamericanos más conocidos.",
        "Originaire de la forêt atlantique et des bois humides voisins du Brésil. Dans les collections, le jaboticaba compte parmi les fruits exotiques sud-américains les plus connus.",
        "È originaria della Mata Atlântica e dei boschi umidi vicini del Brasile. Nelle collezioni, il jaboticaba è tra i frutti esotici sudamericani più noti.",
        "É nativa da Mata Atlântica e de matas úmidas próximas no Brasil. Em coleções, a jabuticaba está entre os frutos exóticos sul-americanos mais conhecidos.",
      ),
      habitat: L(
        "Feuchte, aber drainierte Standorte, warmes Klima ohne strengen Frost. Trockenstress und Staunässe mindern Blüte und Fruchtqualität.",
        "Moist but well-drained sites and a warm climate without hard frost. Drought stress and waterlogging cut flowering and fruit quality.",
        "Sitios húmedos pero drenados y clima cálido sin heladas fuertes. Sequía y encharcamiento reducen floración y calidad del fruto.",
        "Stations humides mais drainées, climat chaud sans fort gel. Sécheresse et asphyxie racinaire réduisent floraison et qualité des fruits.",
        "Stazioni umide ma drenate, clima caldo senza gelate forti. Siccità e ristagno riducono fioritura e qualità del frutto.",
        "Locais úmidos mas drenados, clima quente sem geada forte. Seca e encharcamento reduzem floração e qualidade do fruto.",
      ),
      care: L(
        "Substrat humos, leicht sauer und sehr durchlässig. In der Vegetationsperiode gleichmäßig feucht und ausgewogen düngen; im Winter kühler, heller und sparsamer gießen. Frostfrei überwintern (ideal etwa 8–15 °C).",
        "Use a humus-rich, slightly acidic, free-draining mix. Keep evenly moist and feed in the growing season; in winter keep cooler, bright and water sparingly. Overwinter frost-free (ideally about 8–15 °C).",
        "Sustrato rico en humus, algo ácido y muy drenante. En crecimiento, humedad uniforme y abono equilibrado; en invierno, fresco, luminoso y con riego escaso. Invernar sin heladas (ideal 8–15 °C).",
        "Substrat humifère, légèrement acide et très drainant. En saison, humidité régulière et fertilisation équilibrée ; l’hiver, plus frais, lumineux et arrosage réduit. Hivernage hors gel (idéal 8–15 °C).",
        "Substrato ricco di humus, leggermente acido e ben drenante. In vegetazione umidità costante e concime equilibrato; in inverno fresco, luminoso e poca acqua. Svernare senza gelo (ideale 8–15 °C).",
        "Substrato humoso, levemente ácido e bem drenado. Na estação, umidade uniforme e adubo equilibrado; no inverno, fresco, claro e com pouca água. Invernar sem geada (ideal 8–15 °C).",
      ),
      use: L(
        "Frischverzehr, Saft, Gelee, Sirup und Fermente. Viele essen vor allem das Innere; die Schale färbt stark und schmeckt herb.",
        "Fresh eating, juice, jelly, syrup and ferments. Many people eat mainly the pulp; the skin stains strongly and tastes astringent.",
        "Consumo fresco, jugo, jalea, sirope y fermentados. Muchos comen sobre todo la pulpa; la piel tiñe mucho y sabe astringente.",
        "Consommation fraîche, jus, gelée, sirop et fermentés. Beaucoup mangent surtout la pulpe ; la peau colore fort et goûte astringent.",
        "Consumo fresco, succo, gelatina, sciroppo e fermentati. Molti mangiano soprattutto la polpa; la buccia macchia e sa di astringente.",
        "Consumo in natura, suco, geleia, xarope e fermentados. Muitos comem sobretudo a polpa; a casca tingue forte e tem gosto adstringente.",
      ),
      grafting: L(
        "Im Kladogramm dient Plinia cauliflora als bewährte Unterlage für weitere Plinia-Arten. Veredelung hält Klone und verkürzt die Zeit bis zum Fruchten.",
        "On the cladogram, Plinia cauliflora is a proven rootstock for other Plinia species. Grafting keeps clones true and shortens the wait to fruit.",
        "En el cladograma, Plinia cauliflora es patrón fiable para otras especies de Plinia. El injerto conserva clones y acorta la espera de fruto.",
        "Sur le cladogramme, Plinia cauliflora sert de porte-greffe éprouvé pour d’autres Plinia. Le greffage conserve les clones et raccourcit l’attente de fruits.",
        "Nel cladogramma Plinia cauliflora è portinnesto collaudato per altre Plinia. L’innesto mantiene i cloni e abbrevia l’attesa del frutto.",
        "No cladograma, Plinia cauliflora é porta-enxerto comprovado para outras Plinia. A enxertia mantém clones e encurta a espera por frutos.",
      ),
    },
  },
  {
    name: "Plinia coronata",
    sections: {
      morphology: L(
        "Plinia coronata (oft Jabuticaba-coroada genannt) ist ein immergrüner Kleinbaum der Myrtaceae aus Südostbrasilien. Wie verwandte Jaboticabas zeigt sie stammnahe Blüte und Frucht; der Wuchs bleibt in Kultur meist kompakt und langsam. Die Art gehört in den engeren Verwandtschaftskreis um Plinia cauliflora und wird in Sammlungen als eigenständige Form geführt.",
        "Plinia coronata (often called crowned jaboticaba) is an evergreen small tree of Myrtaceae from southeastern Brazil. Like related jaboticabas it flowers and fruits near the trunk; growth in cultivation stays mostly compact and slow. It belongs to the closer circle around Plinia cauliflora and is kept in collections as a distinct form.",
        "Plinia coronata (a menudo jabuticaba coronada) es un arbolito perenne de Myrtaceae del sureste de Brasil. Como jaboticabas afines, florece y fructifica cerca del tronco; en cultivo el crecimiento suele ser compacto y lento. Pertenece al círculo próximo de Plinia cauliflora y se cultiva como forma propia.",
        "Plinia coronata (souvent jaboticaba couronnée) est un petit arbre sempervirent de Myrtaceae du sud-est du Brésil. Comme les jaboticabas proches, elle fleurit et fructifie près du tronc ; en culture la croissance reste surtout compacte et lente. Elle appartient au cercle proche de Plinia cauliflora.",
        "Plinia coronata (spesso jaboticaba coronata) è un alberello sempreverde di Myrtaceae del sud-est del Brasile. Come le jaboticaba affini fiorisce e fruttifica vicino al tronco; in coltura la crescita resta soprattutto compatta e lenta. Appartiene alla cerchia di Plinia cauliflora.",
        "Plinia coronata (muitas vezes jabuticaba-coroada) é uma arvoreta perene de Myrtaceae do sudeste do Brasil. Como jabuticabas próximas, floresce e frutifica junto ao tronco; em cultivo o crescimento costuma ser compacto e lento. Pertence ao círculo próximo de Plinia cauliflora.",
      ),
      leaves: L(
        "Gegenständige, ledrige Blätter mit glänzender Oberfläche. Junge Triebe können bräunlich oder rötlich austreiben, ehe sie voll ergrünen.",
        "Opposite, leathery leaves with a glossy surface. Young shoots may flush brownish or reddish before they fully green.",
        "Hojas opuestas y coriáceas, de superficie brillante. Los brotes jóvenes pueden salir pardos o rojizos antes de verdear del todo.",
        "Feuilles opposées, coriaces, à surface luisante. Les jeunes pousses peuvent sortir brunâtres ou rougeâtres avant de verdir.",
        "Foglie opposte e coriacee, con superficie lucida. I getti giovani possono uscire brunastri o rossastri prima di verdeggiare.",
        "Folhas opostas e coriáceas, com superfície brilhante. Brotações jovens podem nascer pardas ou avermelhadas antes de verdejar.",
      ),
      flowers: L(
        "Büschelige Blüten sitzen stammnah an älteren Achsen. Wärme, Licht und stabile Feuchte fördern den Ansatz; die Bestäubung folgt dem Muster anderer Plinia-Arten.",
        "Clustered flowers sit near the trunk on older wood. Warmth, light and steady moisture support set; pollination follows the pattern of other Plinia species.",
        "Flores en racimo nacen cerca del tronco en madera vieja. Calor, luz y humedad estable favorecen el cuaje; la polinización sigue el patrón de otras Plinia.",
        "Fleurs en bouquets naissent près du tronc sur le vieux bois. Chaleur, lumière et humidité stable favorisent la nouaison ; la pollinisation suit les autres Plinia.",
        "Fiori a ciuffi nascono vicino al tronco sul legno vecchio. Calore, luce e umidità stabile aiutano l’allegagione; l’impollinazione segue le altre Plinia.",
        "Flores em tufos surgem junto ao tronco na madeira velha. Calor, luz e umidade estável favorecem o pegamento; a polinização segue outras Plinia.",
      ),
      fruit: L(
        "Dunkle Beeren mit dünner Schale und süßsäuerlichem Fruchtfleisch. Die Früchte sitzen stammnah und erinnern optisch an Jaboticaba, unterscheiden sich aber in Größe, Aroma und Reifezeit von Plinia cauliflora.",
        "Dark berries with a thin skin and sweet-tart pulp. Fruit sits near the trunk and looks jaboticaba-like, but size, aroma and ripening differ from Plinia cauliflora.",
        "Bayas oscuras de piel fina y pulpa agridulce. Los frutos nacen cerca del tronco y recuerdan a la jaboticaba, pero tamaño, aroma y maduración difieren de Plinia cauliflora.",
        "Baies sombres à peau fine et pulpe douce-acide. Les fruits naissent près du tronc et rappellent le jaboticaba, mais taille, arôme et maturité diffèrent de Plinia cauliflora.",
        "Bacche scure a buccia sottile e polpa agrodolce. I frutti nascono vicino al tronco e ricordano il jaboticaba, ma taglia, aroma e maturazione differiscono da Plinia cauliflora.",
        "Bagas escuras de casca fina e polpa agridoce. Os frutos surgem junto ao tronco e lembram jabuticaba, mas tamanho, aroma e maturação diferem de Plinia cauliflora.",
      ),
      seeds: L(
        "Wenige Samen je Frucht. Aussaat ist möglich, aber langsam; für Sammlungen ist Veredelung auf Plinia cauliflora üblich, um Klone zu erhalten.",
        "Few seeds per fruit. Sowing is possible but slow; in collections, grafting onto Plinia cauliflora is common to keep clones true.",
        "Pocas semillas por fruto. La siembra es posible pero lenta; en colecciones es habitual injertar sobre Plinia cauliflora para conservar clones.",
        "Peu de graines par fruit. Le semis est possible mais lent ; en collection, le greffage sur Plinia cauliflora conserve les clones.",
        "Pochi semi per frutto. La semina è possibile ma lenta; in collezione l’innesto su Plinia cauliflora conserva i cloni.",
        "Poucas sementes por fruto. A semeadura é possível, mas lenta; em coleções, enxertar em Plinia cauliflora conserva os clones.",
      ),
      distribution: L(
        "Natürliche Verbreitung in Südostbrasilien, im Umkreis feuchter Atlantikwälder. Außerhalb der Heimat vor allem in Spezialsammlungen und Exotengärtnereien.",
        "Native range in southeastern Brazil around moist Atlantic forests. Outside its homeland it appears mainly in specialist collections and exotic nurseries.",
        "Área natural en el sureste de Brasil, en torno a bosques atlánticos húmedos. Fuera de su hábitat aparece sobre todo en colecciones especializadas.",
        "Aire naturelle dans le sud-est du Brésil, autour des forêts atlantiques humides. Hors de son pays, surtout en collections spécialisées.",
        "Areale naturale nel sud-est del Brasile, intorno alle foreste atlantiche umide. Fuori dalla patria soprattutto in collezioni specializzate.",
        "Área natural no sudeste do Brasil, em torno de florestas atlânticas úmidas. Fora da origem, sobretudo em coleções especializadas.",
      ),
      habitat: L(
        "Warme, feuchte, aber drainierte Lagen. In Mitteleuropa nur als Kübelpflanze mit frostfreiem Winterquartier sinnvoll.",
        "Warm, moist but drained sites. In cool-temperate Europe it is practical only as a container plant with frost-free winter housing.",
        "Sitios cálidos, húmedos pero drenados. En Europa templada solo tiene sentido en maceta con invernada sin heladas.",
        "Stations chaudes, humides mais drainées. En Europe tempérée, surtout en pot avec hivernage hors gel.",
        "Stazioni calde, umide ma drenate. Nell’Europa temperata ha senso soprattutto in vaso con svernamento senza gelo.",
        "Locais quentes, úmidos mas drenados. Na Europa temperada só faz sentido em vaso com invernada sem geada.",
      ),
      care: L(
        "Wie Jaboticaba: hell bis sonnig, gleichmäßig feucht, leicht saures durchlässiges Substrat, im Winter kühler und sparsamer. Staunässe und Trockenstress vermeiden.",
        "As for jaboticaba: bright to sunny, evenly moist, slightly acidic free-draining mix; cooler and sparer in winter. Avoid waterlogging and drought stress.",
        "Como la jaboticaba: luminoso a soleado, humedad uniforme, sustrato algo ácido y drenante; en invierno más fresco y con menos riego. Evitar encharque y sequía.",
        "Comme le jaboticaba : lumineux à ensoleillé, humidité régulière, substrat légèrement acide et drainant ; l’hiver plus frais et arrosage réduit. Éviter asphyxie et sécheresse.",
        "Come il jaboticaba: luminoso o soleggiato, umidità uniforme, substrato leggermente acido e drenante; in inverno più fresco e con poca acqua. Evitare ristagni e siccità.",
        "Como a jabuticaba: claro a ensolarado, umidade uniforme, substrato levemente ácido e drenado; no inverno mais fresco e com pouca água. Evitar encharcamento e seca.",
      ),
      use: L(
        "Essbare Beeren für Frischverzehr und Verarbeitung, ähnlich anderen Jaboticabas. Aroma und Ertrag schwanken mit Klon und Kultur.",
        "Edible berries for fresh eating and processing, similar to other jaboticabas. Flavour and yield vary with clone and culture.",
        "Bayas comestibles para fresco y procesado, similares a otras jaboticabas. Aroma y rendimiento varían con el clon y el cultivo.",
        "Baies comestibles en frais et transformées, proches des autres jaboticabas. Arôme et rendement varient selon clone et culture.",
        "Bacche eduli da fresco e da trasformare, simili ad altre jaboticaba. Aroma e resa variano con clone e coltura.",
        "Bagas comestíveis in natura e processadas, semelhantes a outras jabuticabas. Aroma e rendimento variam com clone e cultivo.",
      ),
      grafting: L(
        "Im Kladogramm als Versuchsedelreis auf Plinia cauliflora geführt. Die Veredelung hält die Form und nutzt die kräftigere Unterlage der Jaboticaba.",
        "On the cladogram it is shown as an experimental scion on Plinia cauliflora. Grafting keeps the form and uses the stronger jaboticaba rootstock.",
        "En el cladograma figura como injerto experimental sobre Plinia cauliflora. El injerto conserva la forma y aprovecha el patrón más vigoroso.",
        "Sur le cladogramme, greffon expérimental sur Plinia cauliflora. Le greffage conserve la forme et utilise le porte-greffe plus vigoureux.",
        "Nel cladogramma compare come innesto sperimentale su Plinia cauliflora. L’innesto mantiene la forma e usa il portinnesto più vigoroso.",
        "No cladograma aparece como enxerto experimental em Plinia cauliflora. A enxertia mantém a forma e usa o porta-enxerto mais vigoroso.",
      ),
    },
  },
  {
    name: "Plinia trunciflora",
    sections: {
      morphology: L(
        "Plinia trunciflora (Jabuticaba-de-cabinho) ist eine stammblütige Myrtaceae aus Südbrasilien und angrenzenden Gebieten. Die Früchte sitzen oft an kurzen Stielen am Stamm; der Habitus gleicht anderen Jaboticabas, bleibt aber in Details von Schale, Stiel und Reife unterscheidbar.",
        "Plinia trunciflora (cabinho jaboticaba) is a cauliflorous Myrtaceae from southern Brazil and nearby areas. Fruit often hangs on short stalks on the trunk; habit matches other jaboticabas but differs in skin, stalk and ripening details.",
        "Plinia trunciflora (jaboticaba de cabinho) es una Myrtaceae cauliflora del sur de Brasil y zonas próximas. Los frutos cuelgan a menudo de pedúnculos cortos en el tronco; el porte recuerda a otras jaboticabas, con diferencias en piel, pedúnculo y maduración.",
        "Plinia trunciflora (jaboticaba cabinho) est une Myrtacée cauliflore du sud du Brésil et des régions voisines. Les fruits pendent souvent sur de courts pédoncules au tronc ; le port rappelle d’autres jaboticabas, avec des détails de peau, pédoncule et maturité distincts.",
        "Plinia trunciflora (jaboticaba cabinho) è una Myrtaceae cauliflora del sud del Brasile e aree vicine. I frutti pendono spesso da peduncoli corti sul tronco; il portamento richiama altre jaboticaba, con differenze di buccia, peduncolo e maturazione.",
        "Plinia trunciflora (jabuticaba-de-cabinho) é uma Myrtaceae cauliflora do sul do Brasil e áreas próximas. Os frutos pendem muitas vezes de pedúnculos curtos no tronco; o porte lembra outras jabuticabas, com diferenças de casca, pedúnculo e maturação.",
      ),
      fruit: L(
        "Dunkle Früchte an kurzen Stielen am Stamm. Geschmack süßsäuerlich; die Stiellänge ist ein praktisches Bestimmungsmerkmal gegenüber Plinia cauliflora.",
        "Dark fruit on short stalks on the trunk. Flavour is sweet-tart; stalk length is a practical field character versus Plinia cauliflora.",
        "Frutos oscuros en pedúnculos cortos en el tronco. Sabor agridulce; la longitud del pedúnculo ayuda frente a Plinia cauliflora.",
        "Fruits sombres sur courts pédoncules au tronc. Goût douce-acide ; la longueur du pédoncule aide face à Plinia cauliflora.",
        "Frutti scuri su peduncoli corti sul tronco. Sapore agrodolce; la lunghezza del peduncolo aiuta rispetto a Plinia cauliflora.",
        "Frutos escuros em pedúnculos curtos no tronco. Sabor agridoce; o comprimento do pedúnculo ajuda frente a Plinia cauliflora.",
      ),
      care: L(
        "Kultur wie Jaboticaba: hell, gleichmäßig feucht, durchlässig, frostfrei überwintern. Veredelung auf Plinia cauliflora ist im Kladogramm als erprobtes Beispiel vermerkt.",
        "Culture as for jaboticaba: bright, evenly moist, free-draining, frost-free winter. Grafting onto Plinia cauliflora is noted on the cladogram as a proven example.",
        "Cultivo como la jaboticaba: luminoso, humedad uniforme, drenaje y sin heladas. El injerto sobre Plinia cauliflora figura como ejemplo probado.",
        "Culture comme le jaboticaba : lumineux, humidité régulière, drainage, hors gel. Le greffage sur Plinia cauliflora est un exemple éprouvé.",
        "Coltura come il jaboticaba: luminoso, umidità uniforme, drenaggio, senza gelo. L’innesto su Plinia cauliflora è un esempio collaudato.",
        "Cultivo como a jabuticaba: claro, umidade uniforme, drenagem, sem geada. A enxertia em Plinia cauliflora é um exemplo comprovado.",
      ),
      grafting: L(
        "Im Beispiel ein erprobtes Edelreis auf Plinia cauliflora — nahe Verwandtschaft und ähnliche Kulturansprüche.",
        "Shown as a proven scion on Plinia cauliflora — close kinship and similar cultural needs.",
        "Figura como injerto probado sobre Plinia cauliflora: parentesco cercano y cultivo similar.",
        "Greffon éprouvé sur Plinia cauliflora : parenté proche et besoins culturels similaires.",
        "Innesto collaudato su Plinia cauliflora: parentela stretta e coltura simile.",
        "Enxerto comprovado em Plinia cauliflora: parentesco próximo e cultivo semelhante.",
      ),
    },
  },
  {
    name: "Plinia edulis",
    sections: {
      morphology: L(
        "Plinia edulis (Cambucá) ist ein immergrüner Mittelbaum der Atlantikwälder Brasiliens. Anders als die dunklen Jaboticabas trägt er gelbgrüne, saftige Früchte an einem kräftigeren Kronenhabitus. Die Art steht in den Pliniinae nahe den stammfrüchtigen Plinia-Arten.",
        "Plinia edulis (cambucá) is an evergreen mid-sized tree of Brazil’s Atlantic forests. Unlike dark jaboticabas it bears yellow-green juicy fruit on a stronger crown habit. Within Pliniinae it sits near the cauliflorous Plinia species.",
        "Plinia edulis (cambucá) es un árbol mediano perenne de los bosques atlánticos de Brasil. A diferencia de las jaboticabas oscuras, da frutos verdeamarillos y jugosos en una copa más vigorosa. En Pliniinae está cerca de las Plinia caulifloras.",
        "Plinia edulis (cambucá) est un arbre moyen sempervirent des forêts atlantiques du Brésil. Contrairement aux jaboticabas sombres, il porte des fruits jaune-vert juteux sur une couronne plus vigoureuse. Chez les Pliniinae, il est proche des Plinia cauliflores.",
        "Plinia edulis (cambucá) è un albero medio sempreverde delle foreste atlantiche del Brasile. A differenza delle jaboticaba scure porta frutti giallo-verdi succosi su una chioma più vigorosa. Nelle Pliniinae sta vicino alle Plinia cauliflore.",
        "Plinia edulis (cambucá) é uma árvore média perene das florestas atlânticas do Brasil. Diferente das jabuticabas escuras, dá frutos amarelo-esverdeados e suculentos em copa mais vigorosa. Nas Pliniinae fica perto das Plinia caulifloras.",
      ),
      fruit: L(
        "Gelbgrüne Früchte mit saftigem Fleisch, aromatisch und erfrischend. Sie werden frisch gegessen oder zu Säften und Gelees verarbeitet.",
        "Yellow-green fruit with juicy flesh, aromatic and refreshing. Eaten fresh or made into juices and jellies.",
        "Frutos verdeamarillos de carne jugosa, aromáticos y refrescantes. Se comen frescos o en jugos y jaleas.",
        "Fruits jaune-vert à chair juteuse, aromatiques et rafraîchissants. Consommés frais ou en jus et gelées.",
        "Frutti giallo-verdi a polpa succosa, aromatici e rinfrescanti. Si mangiano freschi o in succhi e gelatine.",
        "Frutos amarelo-esverdeados de polpa suculenta, aromáticos e refrescantes. Comidos in natura ou em sucos e geleias.",
      ),
      care: L(
        "Warme, helle Kultur, durchlässiges Substrat und gleichmäßige Feuchte. Frostfrei überwintern; junge Pflanzen sind empfindlicher als etablierte Exemplare.",
        "Warm bright culture, free-draining mix and even moisture. Overwinter frost-free; young plants are more tender than established ones.",
        "Cultivo cálido y luminoso, sustrato drenante y humedad uniforme. Invernar sin heladas; las plantas jóvenes son más sensibles.",
        "Culture chaude et lumineuse, substrat drainant et humidité régulière. Hivernage hors gel ; les jeunes sujets sont plus sensibles.",
        "Coltura calda e luminosa, substrato drenante e umidità uniforme. Svernare senza gelo; le piante giovani sono più sensibili.",
        "Cultivo quente e claro, substrato drenado e umidade uniforme. Invernar sem geada; plantas jovens são mais sensíveis.",
      ),
    },
  },
  {
    name: "Plinia phitrantha",
    sections: {
      morphology: L(
        "Plinia phitrantha ist eine amazonasnahe Plinia mit eher kleinem Wuchs und kleinen Früchten. In Sammlungen wird sie als eigene Art geführt; Synonymik und Abgrenzung zu nahen Formen sollten gegen aktuelle Checklisten geprüft werden.",
        "Plinia phitrantha is an Amazon-near Plinia of rather small stature with small fruit. Collections treat it as its own species; synonymy and limits versus close forms should be checked against current checklists.",
        "Plinia phitrantha es una Plinia de afinidad amazónica, de porte menor y frutos pequeños. En colecciones se trata como especie propia; conviene contrastar sinonimia y límites con listas actuales.",
        "Plinia phitrantha est une Plinia d’affinité amazonienne, de port plutôt petit et à petits fruits. En collection elle est traitée comme espèce propre ; synonymie et limites se vérifient sur les listes actuelles.",
        "Plinia phitrantha è una Plinia di affinità amazzonica, di portamento piuttosto piccolo e frutti piccoli. In collezione è trattata come specie propria; sinonimia e limiti vanno controllati sulle liste attuali.",
        "Plinia phitrantha é uma Plinia de afinidade amazônica, de porte menor e frutos pequenos. Em coleções é tratada como espécie própria; sinonímia e limites devem ser checados em listas atuais.",
      ),
      fruit: L(
        "Kleine Beeren, aromatisch im Maßstab der Art. Ertrag und Größe schwanken mit Herkunft und Kulturführung.",
        "Small berries, aromatic at the species’ scale. Yield and size vary with provenance and culture.",
        "Bayas pequeñas, aromáticas a la escala de la especie. Rendimiento y tamaño varían con origen y cultivo.",
        "Petites baies, aromatiques à l’échelle de l’espèce. Rendement et taille varient selon provenance et culture.",
        "Bacche piccole, aromatiche alla scala della specie. Resa e taglia variano con provenienza e coltura.",
        "Bagas pequenas, aromáticas na escala da espécie. Rendimento e tamanho variam com origem e cultivo.",
      ),
      care: L(
        "Tropisch-warm, hell und gleichmäßig feucht, ohne Staunässe. In kühlen Breiten nur unter Glas oder in temperiertem Winterquartier.",
        "Tropical-warm, bright and evenly moist without waterlogging. In cool latitudes only under glass or in a tempered winter house.",
        "Cálido-tropical, luminoso y con humedad uniforme sin encharque. En latitudes frescas solo bajo cristal o en invernada templada.",
        "Tropical-chaud, lumineux et humidité régulière sans asphyxie. Aux latitudes fraîches, seulement sous verre ou en serre tempérée.",
        "Tropicale-caldo, luminoso e umidità uniforme senza ristagni. Alle latitudini fresche solo sotto vetro o in svernamento temperato.",
        "Tropical-quente, claro e com umidade uniforme sem encharcamento. Em latitudes frias só sob vidro ou em invernada temperada.",
      ),
    },
  },
  {
    name: "Litchi chinensis",
    sections: {
      morphology: L(
        "Litchi chinensis (Litschi) ist ein immergrüner Baum der Seifenbaumgewächse (Sapindaceae). In Kultur bleibt er oft kleiner als im Freiland Südostasiens. Nahe Verwandte sind Longan (Dimocarpus longan) und Rambutan (Nephelium lappaceum).",
        "Litchi chinensis (lychee) is an evergreen tree in the soapberry family (Sapindaceae). In cultivation it often stays smaller than in open Southeast Asian landscapes. Close relatives include longan (Dimocarpus longan) and rambutan (Nephelium lappaceum).",
        "Litchi chinensis (lichi) es un árbol perenne de la familia Sapindaceae. En cultivo suele quedar más compacto que en el sudeste asiático. Parientes cercanos son el longán (Dimocarpus longan) y el rambután (Nephelium lappaceum).",
        "Litchi chinensis (litchi) est un arbre sempervirent des Sapindaceae. En culture il reste souvent plus petit qu’en Asie du Sud-Est. Proches parents : longane (Dimocarpus longan) et ramboutan (Nephelium lappaceum).",
        "Litchi chinensis (lichi) è un albero sempreverde delle Sapindaceae. In coltura resta spesso più compatto che nel Sud-est asiatico. Affini: longan (Dimocarpus longan) e rambutan (Nephelium lappaceum).",
        "Litchi chinensis (lichia) é uma árvore perene das Sapindaceae. Em cultivo fica muitas vezes mais compacta do que no Sudeste Asiático. Parentes próximos: longan (Dimocarpus longan) e rambutan (Nephelium lappaceum).",
      ),
      leaves: L(
        "Wechselständige, paarig gefiederte Blätter mit ledrigen, glänzenden Fiederblättchen. Junges Laub oft bronzefarben bis rötlich, später dunkelgrün.",
        "Alternate, even-pinnate leaves with leathery, glossy leaflets. Young foliage is often bronze to reddish, later dark green.",
        "Hojas alternas, paripinnadas, con folíolos coriáceos y brillantes. El follaje joven suele ser bronceado o rojizo; luego verde oscuro.",
        "Feuilles alternes, paripennées, à folioles coriaces et luisantes. Le jeune feuillage est souvent bronzé à rougeâtre, puis vert foncé.",
        "Foglie alternate, paripennate, con foglioline coriacee e lucide. Il fogliame giovane è spesso bronzeo o rossastro, poi verde scuro.",
        "Folhas alternas, paripinadas, com folíolos coriáceos e brilhantes. Folhagem jovem muitas vezes bronzeada a avermelhada; depois verde-escura.",
      ),
      flowers: L(
        "Kleine, unscheinbare Blüten in endständigen Rispen; oft funktional eingeschlechtig. Bestäubung vor allem durch Insekten. Fruchtansatz braucht Wärme und ausreichende Luftfeuchte.",
        "Small, inconspicuous flowers in terminal panicles; often functionally unisexual. Insect pollination is common. Fruit set needs warmth and enough humidity.",
        "Flores pequeñas e inconspicuas en panículas terminales; a menudo funcionalmente unisexuales. Polinización por insectos. El cuaje pide calor y humedad suficiente.",
        "Petites fleurs discrètes en panicules terminales ; souvent fonctionnellement unisexuées. Pollinisation surtout entomophile. La nouaison demande chaleur et humidité suffisante.",
        "Fiori piccoli e poco appariscenti in pannocchie terminali; spesso funzionalmente unisessuali. Impollinazione entomofila. L’allegagione richiede calore e umidità sufficiente.",
        "Flores pequenas e discretas em panículas terminais; muitas vezes funcionalmente unissexuais. Polinização por insetos. O pegamento pede calor e umidade suficiente.",
      ),
      fruit: L(
        "Die bekannte Litschi: dünne, warzige bis leicht stachelige Schale, die bei Reife rosa bis kräftig rot wird. Darunter liegt ein glasig-weißer, aromatisch-süßer Arillus um einen großen, glänzend braunen Samen.",
        "The familiar lychee: a thin, warty to lightly prickly rind that turns pink to deep red when ripe. Beneath it sits a translucent white, aromatic-sweet aril around a large, glossy brown seed.",
        "El lichi conocido: cáscara fina, verrugosa o algo espinosa que al madurar pasa de rosa a rojo intenso. Debajo hay un arilo blanco translúcido, aromático y dulce, alrededor de una semilla grande, parda y brillante.",
        "Le litchi classique : fine enveloppe verruqueuse à légèrement épineuse, rose à rouge vif à maturité. Dessous, un arille blanc translucide, aromatique et sucré, autour d’une grosse graine brune brillante.",
        "Il lichi tipico: buccia sottile, verrucosa o lievemente spinosa, rosa o rosso intenso a maturazione. Sotto, un arillo bianco traslucido, aromatico e dolce, intorno a un grosso seme bruno lucido.",
        "A lichia clássica: casca fina, verrugosa a levemente espinhosa, rosa a vermelho intenso na maturação. Por baixo, um arilo branco translúcido, aromático e doce, em torno de uma semente grande, parda e brilhante.",
      ),
      distribution: L(
        "Ursprünglich in Südchina und angrenzendem Südostasien. Heute in vielen tropischen und subtropischen Anbaugebieten gepflanzt; in kühleren Breiten als Kübel- und Gewächshauskultur.",
        "Native to southern China and adjacent Southeast Asia. Now planted across many tropical and subtropical growing regions; in cooler climates as a container or glasshouse crop.",
        "Nativa del sur de China y el sudeste asiático cercano. Hoy se cultiva en muchas zonas tropicales y subtropicales; en climas frescos en maceta o invernadero.",
        "Originaire du sud de la Chine et de l’Asie du Sud-Est voisine. Aujourd’hui plantée dans de nombreuses régions tropicales et subtropicales ; sous climats frais en pot ou sous serre.",
        "Originaria della Cina meridionale e del Sud-est asiatico adiacente. Oggi coltivata in molte aree tropicali e subtropicali; nei climi freschi in vaso o in serra.",
        "Nativa do sul da China e do Sudeste Asiático adjacente. Hoje plantada em muitas regiões tropicais e subtropicais; em climas frescos em vaso ou estufa.",
      ),
      habitat: L(
        "Warme, frostfreie Standorte mit ausgeprägter Regenzeit und einer kühleren, trockeneren Phase, die die Blüte anregt. Mag durchlässige, leicht saure Böden und windgeschützte Lagen.",
        "Warm, frost-free sites with a clear wet season and a cooler, drier spell that encourages flowering. Prefers free-draining, slightly acidic soils and sheltered positions.",
        "Sitios cálidos sin heladas, con estación lluviosa marcada y una fase más fresca y seca que favorece la floración. Prefiere suelos drenantes, algo ácidos y ubicaciones protegidas del viento.",
        "Sites chauds hors gel, avec saison des pluies marquée et une phase plus fraîche et sèche qui favorise la floraison. Aime sols drainants, légèrement acides et positions abritées.",
        "Siti caldi senza gelo, con stagione delle piogge marcata e una fase più fresca e secca che favorisce la fioritura. Preferisce suoli drenanti, leggermente acidi e posizioni riparate.",
        "Locais quentes sem geada, com estação chuvosa marcada e uma fase mais fresca e seca que estimula a floração. Prefere solos drenados, levemente ácidos e posições abrigadas.",
      ),
      care: L(
        "Hell bis vollsonnig, gleichmäßig feucht ohne Staunässe, leicht saures Substrat. Frostfrei überwintern; junge Pflanzen vertragen kaum Minusgrade. Veredelte Sorten fruchten zuverlässiger als Sämlinge.",
        "Bright to full sun, even moisture without waterlogging, slightly acidic mix. Overwinter frost-free; young plants barely tolerate frost. Grafted cultivars fruit more reliably than seedlings.",
        "Luminoso a pleno sol, humedad uniforme sin encharque, sustrato algo ácido. Invernar sin heladas; las plantas jóvenes apenas toleran frío. Los cultivares injertados fructifican más fiables que los de semilla.",
        "Lumineux à plein soleil, humidité régulière sans asphyxie, substrat légèrement acide. Hivernage hors gel ; les jeunes sujets supportent à peine le froid. Les cultivars greffés fructifient plus sûrement que les semis.",
        "Luminoso o pieno sole, umidità uniforme senza ristagni, substrato leggermente acido. Svernare senza gelo; le piante giovani tollerano poco il freddo. Le cultivar innestate fruttificano più affidabili delle piantine da seme.",
        "Claro a sol pleno, umidade uniforme sem encharcamento, substrato levemente ácido. Invernar sem geada; plantas jovens quase não toleram frio. Cultivares enxertadas frutificam com mais fiabilidade do que mudas de semente.",
      ),
      use: L(
        "Frischobst und Konserven; der Arillus wird roh gegessen oder zu Säften und Desserts verarbeitet. In der Küche Südchinas und Südostasiens fest verankert.",
        "Fresh fruit and preserves; the aril is eaten raw or processed into juices and desserts. Firmly rooted in southern Chinese and Southeast Asian cuisine.",
        "Fruta fresca y conservas; el arilo se come crudo o se transforma en zumos y postres. Muy presente en la cocina del sur de China y del sudeste asiático.",
        "Fruit frais et conserves ; l’arille se mange cru ou en jus et desserts. Ancré dans la cuisine du sud de la Chine et d’Asie du Sud-Est.",
        "Frutto fresco e conserve; l’arillo si mangia crudo o in succhi e dessert. Radicato nella cucina della Cina meridionale e del Sud-est asiatico.",
        "Fruta fresca e conservas; o arilo come-se cru ou em sucos e sobremesas. Bem presente na cozinha do sul da China e do Sudeste Asiático.",
      ),
    },
  },
];

const byName = new Map(PROFILES.map((profile) => [profile.name.toLowerCase(), profile]));

export function taxonProfile(name: string) {
  return byName.get(name.trim().toLowerCase()) ?? null;
}

export function profileSectionText(
  name: string,
  section: ProfileSectionId,
  locale: UiLang,
) {
  const profile = taxonProfile(name);
  const block = profile?.sections[section];
  if (!block) return undefined;
  return (
    block[locale]?.trim() ||
    block.en?.trim() ||
    block.de?.trim() ||
    undefined
  );
}

/** Fill missing dossier slots from curated profiles without overwriting longer Wikipedia text. */
export function mergeProfileSections(
  name: string,
  locale: UiLang,
  existing: { id: string; text: string }[],
) {
  const profile = taxonProfile(name);
  if (!profile) return existing;
  const byId = new Map(existing.map((row) => [row.id, row.text]));
  for (const [id, block] of Object.entries(profile.sections) as [
    ProfileSectionId,
    Partial<Record<UiLang, string>>,
  ][]) {
    const text =
      block[locale]?.trim() || block.en?.trim() || block.de?.trim() || "";
    if (!text) continue;
    const prior = byId.get(id)?.trim() ?? "";
    if (!prior || prior.length < 90) byId.set(id, text);
  }
  return [...byId.entries()].map(([id, text]) => ({ id, text }));
}
