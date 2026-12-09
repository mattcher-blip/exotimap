import type { TaxonRecord } from "@/lib/cladogramData";

/**
 * Beispielzweige für Familien, die im Modell sonst nur als Endpunkt stehen.
 * Es sind veröffentlichte Gruppen, Gattungen und Arten, keine vollständige Liste
 * und keine erfundenen Namen. Die Zeiten setzt der Aufbau aus der Familie ab.
 */
const FANS = `
amborellaceae | Amborella trichopoda
hydatellaceae | Trithuria submersa, Trithuria australis
cabombaceae | Cabomba caroliniana, Brasenia schreberi
nymphaeaceae | Nymphaea alba, Nuphar lutea, Victoria amazonica
austrobaileyaceae | Austrobaileya scandens
trimeniaceae | Trimenia
schisandraceae | Schisandra chinensis, Illicium verum, Kadsura
chloranthaceae | Chloranthus, Hedyosmum, Sarcandra
canellaceae | Canella winterana, Cinnamodendron
winteraceae | Drimys winteri, Tasmannia lanceolata
saururaceae | Saururus cernuus, Houttuynia cordata
piperaceae | Piper nigrum, Peperomia
aristolochiaceae | Aristolochia, Asarum
myristicaceae | Myristica fragrans, Virola
magnoliaceae | Magnolia grandiflora, Liriodendron tulipifera
degeneriaceae | Degeneria vitiensis
himantandraceae | Galbulimima belgraveana
eupomatiaceae | Eupomatia laurina, Eupomatia bennettii
annonaceae | Annonoideae: Annona muricata, Asimina triloba; Ambavioideae: Cananga odorata; Malmeoideae: Guatteria
calycanthaceae | Calycanthus floridus, Chimonanthus praecox
siparunaceae | Siparuna, Glossocalyx
gomortegaceae | Gomortega keule
atherospermataceae | Atherosperma moschatum, Doryphora
hernandiaceae | Hernandia, Gyrocarpus
monimiaceae | Peumus boldus, Mollinedia
lauraceae | Laureae: Laurus nobilis, Persea americana; Cryptocaryeae: Cryptocarya, Beilschmiedia
ceratophyllaceae | Ceratophyllum demersum, Ceratophyllum submersum
acoraceae | Acorus calamus, Acorus gramineus
araceae | Aroideae: Arum maculatum, Amorphophallus; Monsteroideae: Monstera deliciosa; Lemnoideae: Lemna minor
tofieldiaceae | Tofieldia, Harperocallis
alismataceae | Alisma plantago-aquatica, Sagittaria
butomaceae | Butomus umbellatus
hydrocharitaceae | Hydrocharis morsus-ranae, Elodea, Vallisneria
scheuchzeriaceae | Scheuchzeria palustris
aponogetonaceae | Aponogeton distachyos
juncaginaceae | Triglochin, Cycnogeton
maundiaceae | Maundia triglochinoides
zosteraceae | Zostera marina, Phyllospadix
potamogetonaceae | Potamogeton natans, Stuckenia
posidoniaceae | Posidonia oceanica
ruppiaceae | Ruppia maritima
cymodoceaceae | Cymodocea nodosa, Halodule
petrosaviaceae | Petrosavia, Japonolirion
nartheciaceae | Narthecium ossifragum, Aletris
burmanniaceae | Burmannia, Gymnosiphon
dioscoreaceae | Dioscorea, Tacca
velloziaceae | Vellozia, Xerophyta
stemonaceae | Stemona, Croomia
triuridaceae | Triuris, Sciaphila
pandanaceae | Pandanus, Freycinetia
cyclanthaceae | Carludovica palmata, Cyclanthus
campynemataceae | Campynema, Campynemanthe
corsiaceae | Corsia, Arachnitis
melanthiaceae | Veratrum, Trillium, Paris
petermanniaceae | Petermannia cirrosa
colchicaceae | Colchicum autumnale, Gloriosa superba
alstroemeriaceae | Alstroemeria, Bomarea
ripogonaceae | Ripogonum
philesiaceae | Philesia magellanica, Lapageria rosea
smilacaceae | Smilax
liliaceae | Lilium, Tulipa, Fritillaria
boryaceae | Borya
blandfordiaceae | Blandfordia
asteliaceae | Astelia, Milligania
lanariaceae | Lanaria lanata
hypoxidaceae | Hypoxis, Curculigo
doryanthaceae | Doryanthes excelsa
ixioliriaceae | Ixiolirion tataricum
tecophilaeaceae | Tecophilaea, Cyanastrum
iridaceae | Iris germanica, Gladiolus, Crocus, Freesia
xeronemataceae | Xeronema callistemon
asphodelaceae | Aloe vera, Asphodelus, Kniphofia, Hemerocallis
amaryllidaceae | Amaryllis belladonna, Narcissus, Allium, Agapanthus
asparagaceae | Asparagus officinalis, Hyacinthus, Agave, Convallaria majalis
dasypogonaceae | Dasypogon, Kingia
arecaceae | Arecoideae: Cocos nucifera; Coryphoideae: Phoenix dactylifera; Calamoideae: Calamus
hanguanaceae | Hanguana
commelinaceae | Commelina, Tradescantia
philydraceae | Philydrum lanuginosum
pontederiaceae | Pontederia crassipes, Heteranthera
haemodoraceae | Anigozanthos, Haemodorum
strelitziaceae | Strelitzia reginae, Ravenala madagascariensis
lowiaceae | Orchidantha
heliconiaceae | Heliconia
musaceae | Musa, Ensete
cannaceae | Canna indica
marantaceae | Maranta, Calathea
costaceae | Costus, Tapeinochilos
zingiberaceae | Zingiber officinale, Curcuma longa, Alpinia
typhaceae | Typha latifolia, Sparganium
bromeliaceae | Ananas comosus, Tillandsia, Bromelia
rapateaceae | Rapatea, Stegolepis
xyridaceae | Xyris, Abolboda
eriocaulaceae | Eriocaulon, Paepalanthus
mayacaceae | Mayaca fluviatilis
thurniaceae | Thurnia, Prionium serratum
juncaceae | Juncus, Luzula
cyperaceae | Cyperus, Carex, Eleocharis
eupteleaceae | Euptelea
papaveraceae | Papaver rhoeas, Chelidonium majus, Corydalis
circaeasteraceae | Circaeaster agrestis, Kingdonia uniflora
lardizabalaceae | Akebia quinata, Decaisnea
menispermaceae | Menispermum, Stephania
berberidaceae | Berberis vulgaris, Podophyllum
ranunculaceae | Ranunculus, Clematis, Aquilegia
sabiaceae | Sabia, Meliosma
nelumbonaceae | Nelumbo nucifera
platanaceae | Platanus occidentalis
proteaceae | Protea, Banksia, Grevillea, Macadamia
trochodendraceae | Trochodendron aralioides, Tetracentron sinense
buxaceae | Buxus sempervirens, Pachysandra
myrothamnaceae | Myrothamnus flabellifolius
gunneraceae | Gunnera
dilleniaceae | Dillenia, Hibbertia
peridiscaceae | Peridiscus
paeoniaceae | Paeonia lactiflora
altingiaceae | Liquidambar styraciflua, Altingia
hamamelidaceae | Hamamelis, Corylopsis
cercidiphyllaceae | Cercidiphyllum japonicum
daphniphyllaceae | Daphniphyllum
iteaceae | Itea
grossulariaceae | Ribes
saxifragaceae | Saxifraga, Heuchera
crassulaceae | Crassula, Sedum, Kalanchoe
aphanopetalaceae | Aphanopetalum
tetracarpaeaceae | Tetracarpaea tasmanica
penthoraceae | Penthorum
haloragaceae | Myriophyllum, Haloragis
vitaceae | Vitis vinifera, Parthenocissus
krameriaceae | Krameria
zygophyllaceae | Zygophyllum, Tribulus terrestris, Guaiacum
quillajaceae | Quillaja saponaria
fabaceae | Faboideae: Pisum sativum, Trifolium; Caesalpinioideae: Senna, Mimosa; Cercidoideae: Cercis siliquastrum, Bauhinia
surianaceae | Suriana maritima, Recchia
polygalaceae | Polygala, Xanthophyllum
nothofagaceae | Nothofagus
fagaceae | Fagus sylvatica, Quercus, Castanea
myricaceae | Myrica, Morella, Comptonia peregrina
juglandaceae | Juglans regia, Carya, Pterocarya
casuarinaceae | Casuarina, Allocasuarina
ticodendraceae | Ticodendron incognitum
betulaceae | Betula, Alnus, Corylus, Carpinus
apodanthaceae | Pilostyles, Apodanthes
anisophylleaceae | Anisophyllea, Combretocarpus
corynocarpaceae | Corynocarpus laevigatus
coriariaceae | Coriaria
cucurbitaceae | Cucurbita, Cucumis, Citrullus
tetramelaceae | Tetrameles nudiflora, Octomeles sumatrana
datiscaceae | Datisca cannabina, Datisca glomerata
begoniaceae | Begonia, Hillebrandia sandwicensis
lepidobotryaceae | Lepidobotrys staudtii, Ruptiliocarpon
celastraceae | Celastrus, Euonymus, Maytenus
huaceae | Hua, Afrostyrax
connaraceae | Connarus, Cnestis
oxalidaceae | Oxalis, Averrhoa carambola
cunoniaceae | Cunonia capensis, Weinmannia
elaeocarpaceae | Elaeocarpus, Sloanea
cephalotaceae | Cephalotus follicularis
brunelliaceae | Brunellia
pandaceae | Panda oleosa, Microdesmis
irvingiaceae | Irvingia, Klainedoxa
ctenolophonaceae | Ctenolophon
rhizophoraceae | Rhizophora, Bruguiera
erythroxylaceae | Erythroxylum, Aneulophus
ochnaceae | Ochna, Ouratea
bonnetiaceae | Bonnetia, Archytaea
clusiaceae | Clusia, Garcinia
calophyllaceae | Calophyllum, Mammea
hypericaceae | Hypericum, Vismia
podostemaceae | Podostemum, Tristicha
lophopyxidaceae | Lophopyxis maingayi
putranjivaceae | Putranjiva, Drypetes
caryocaraceae | Caryocar, Anthodiscus
centroplacaceae | Centroplacus, Bhesa
elatinaceae | Elatine, Bergia
malpighiaceae | Malpighia, Byrsonima
balanopaceae | Balanops
trigoniaceae | Trigonia, Trigoniastrum
dichapetalaceae | Dichapetalum, Tapura
euphroniaceae | Euphronia
chrysobalanaceae | Chrysobalanus icaco, Licania, Parinari
humiriaceae | Humiria, Vantanea
achariaceae | Hydnocarpus, Kiggelaria
violaceae | Viola, Rinorea
goupiaceae | Goupia glabra
passifloraceae | Passiflora, Turnera
lacistemataceae | Lacistema, Lozania
salicaceae | Salix, Populus, Casearia
peraceae | Pera, Clutia
rafflesiaceae | Rafflesia, Rhizanthes
euphorbiaceae | Euphorbia, Manihot esculenta, Hevea brasiliensis
phyllanthaceae | Phyllanthus, Antidesma
picrodendraceae | Petalostigma, Austrobuxus
linaceae | Linum usitatissimum, Hugonia
ixonanthaceae | Ixonanthes, Ochthocosmus
geraniaceae | Geranium, Pelargonium, Erodium
francoaceae | Francoa sonchifolia, Melianthus
aphloiaceae | Aphloia theiformis
geissolomataceae | Geissoloma marginatum
strasburgeriaceae | Strasburgeria robusta, Ixerba brexioides
staphyleaceae | Staphylea
guamatelaceae | Guamatela tuerckheimii
stachyuraceae | Stachyurus
crossosomataceae | Crossosoma
picramniaceae | Picramnia, Alvaradoa
gerrardinaceae | Gerrardina
petenaeaceae | Petenaea cordata
tapisciaceae | Tapiscia sinensis, Huertea
dipentodontaceae | Dipentodon sinicus, Perrottetia
akaniaceae | Akania bidwillii, Bretschneidera sinensis
tropaeolaceae | Tropaeolum majus, Tropaeolum speciosum
moringaceae | Moringa oleifera, Moringa stenopetala
caricaceae | Carica papaya, Vasconcellea
limnanthaceae | Limnanthes, Floerkea proserpinacoides
setchellanthaceae | Setchellanthus caeruleus
koeberliniaceae | Koeberlinia spinosa
bataceae | Batis maritima
salvadoraceae | Salvadora persica, Azima tetracantha
emblingiaceae | Emblingia calceoliflora
tovariaceae | Tovaria pendula
pentadiplandraceae | Pentadiplandra brazzeana
gyrostemonaceae | Gyrostemon, Tersonia
resedaceae | Reseda, Caylusea
capparaceae | Capparis, Crateva
cleomaceae | Cleome, Tarenaya
brassicaceae | Brassica oleracea, Arabidopsis thaliana, Capsella
cytinaceae | Cytinus, Bdallophytum
muntingiaceae | Muntingia calabura, Dicraspidia
neuradaceae | Neurada procumbens, Grielum
malvaceae | Malvoideae: Malva sylvestris, Hibiscus, Gossypium; Bombacoideae: Adansonia, Ceiba; Tilioideae: Tilia
sphaerosepalaceae | Rhopalocarpus, Dialyceras
thymelaeaceae | Daphne, Aquilaria
bixaceae | Bixa orellana, Cochlospermum
cistaceae | Cistus, Helianthemum
sarcolaenaceae | Sarcolaena, Leptolaena
dipterocarpaceae | Dipterocarpus, Shorea, Hopea
biebersteiniaceae | Biebersteinia
nitrariaceae | Nitraria, Peganum harmala
kirkiaceae | Kirkia
burseraceae | Bursera, Commiphora, Canarium
anacardiaceae | Mangifera indica, Anacardium occidentale, Pistacia
sapindaceae | Sapindus, Acer, Aesculus, Litchi chinensis
rutaceae | Citrus, Ruta graveolens, Zanthoxylum
simaroubaceae | Ailanthus altissima, Quassia
meliaceae | Melia azedarach, Swietenia, Azadirachta indica
aextoxicaceae | Aextoxicon punctatum
berberidopsidaceae | Berberidopsis, Streptothamnus
olacaceae | Olax, Ptychopetalum
opiliaceae | Opilia, Cansjera
balanophoraceae | Balanophora, Langsdorffia
santalaceae | Santalum, Viscum, Thesium
misodendraceae | Misodendrum
schoepfiaceae | Schoepfia, Quinchamalium
loranthaceae | Loranthus, Psittacanthus, Nuytsia floribunda
frankeniaceae | Frankenia
tamaricaceae | Tamarix, Myricaria
plumbaginaceae | Plumbago, Limonium, Armeria
polygonaceae | Polygonum, Rumex, Fagopyrum esculentum
droseraceae | Drosera, Dionaea muscipula, Aldrovanda vesiculosa
nepenthaceae | Nepenthes
drosophyllaceae | Drosophyllum lusitanicum
dioncophyllaceae | Dioncophyllum, Triphyophyllum peltatum
ancistrocladaceae | Ancistrocladus
rhabdodendraceae | Rhabdodendron
simmondsiaceae | Simmondsia chinensis
physenaceae | Physena
asteropeiaceae | Asteropeia
macarthuriaceae | Macarthuria
microteaceae | Microtea
caryophyllaceae | Dianthus, Silene, Stellaria
achatocarpaceae | Achatocarpus, Phaulothamnus
amaranthaceae | Amaranthus, Beta vulgaris, Chenopodium
stegnospermataceae | Stegnosperma
limeaceae | Limeum
lophiocarpaceae | Lophiocarpus, Corbichonia
kewaceae | Kewa
barbeuiaceae | Barbeuia madagascariensis
gisekiaceae | Gisekia
aizoaceae | Lithops, Carpobrotus, Mesembryanthemum
phytolaccaceae | Phytolacca
petiveriaceae | Petiveria alliacea, Rivina humilis
sarcobataceae | Sarcobatus vermiculatus
nyctaginaceae | Bougainvillea, Mirabilis jalapa
molluginaceae | Mollugo, Glinus
montiaceae | Claytonia, Lewisia
didiereaceae | Alluaudia, Didierea
basellaceae | Basella alba, Anredera
halophytaceae | Halophytum ameghinoi
talinaceae | Talinum
portulacaceae | Portulaca oleracea
anacampserotaceae | Anacampseros
cactaceae | Pereskioideae: Pereskia; Opuntioideae: Opuntia; Cactoideae: Carnegiea gigantea, Mammillaria
nyssaceae | Nyssa, Davidia involucrata, Camptotheca
hydrostachyaceae | Hydrostachys
hydrangeaceae | Hydrangea, Philadelphus, Deutzia
loasaceae | Loasa, Mentzelia
curtisiaceae | Curtisia dentata
grubbiaceae | Grubbia
cornaceae | Cornus
balsaminaceae | Impatiens, Hydrocera triflora
marcgraviaceae | Marcgravia, Norantea
tetrameristaceae | Pelliciera rhizophorae, Tetramerista
fouquieriaceae | Fouquieria
polemoniaceae | Phlox, Polemonium
lecythidaceae | Bertholletia excelsa, Couroupita guianensis, Barringtonia
sladeniaceae | Sladenia, Ficalhoa
pentaphylacaceae | Ternstroemia, Eurya
sapotaceae | Manilkara zapota, Pouteria, Chrysophyllum
ebenaceae | Diospyros, Euclea
primulaceae | Primula, Cyclamen, Lysimachia
theaceae | Camellia sinensis, Schima
symplocaceae | Symplocos
diapensiaceae | Diapensia, Galax urceolata
styracaceae | Styrax, Halesia
sarraceniaceae | Sarracenia, Darlingtonia californica, Heliamphora
roridulaceae | Roridula
actinidiaceae | Actinidia deliciosa, Saurauia
clethraceae | Clethra
cyrillaceae | Cyrilla racemiflora, Cliftonia monophylla
ericaceae | Ericoideae: Erica, Rhododendron; Vaccinioideae: Vaccinium
mitrastemonaceae | Mitrastemon
oncothecaceae | Oncotheca
icacinaceae | Icacina, Pyrenacantha
metteniusaceae | Metteniusa, Apodytes
eucommiaceae | Eucommia ulmoides
garryaceae | Garrya, Aucuba japonica
rubiaceae | Rubioideae: Coffea arabica, Galium; Cinchonoideae: Cinchona
gentianaceae | Gentiana, Centaurium
loganiaceae | Strychnos, Spigelia
gelsemiaceae | Gelsemium, Mostuea
apocynaceae | Asclepiadoideae: Asclepias; Rauvolfioideae: Rauvolfia, Vinca
plocospermataceae | Plocosperma
carlemanniaceae | Carlemannia, Silvianthus
oleaceae | Olea europaea, Fraxinus, Jasminum
tetrachondraceae | Tetrachondra, Polypremum procumbens
calceolariaceae | Calceolaria, Jovellana
gesneriaceae | Streptocarpus, Columnea, Aeschynanthus
plantaginaceae | Plantago, Antirrhinum, Digitalis
scrophulariaceae | Verbascum, Scrophularia, Buddleja
stilbaceae | Stilbe, Nuxia
linderniaceae | Lindernia, Torenia
byblidaceae | Byblis
martyniaceae | Proboscidea, Martynia annua
pedaliaceae | Sesamum indicum, Harpagophytum
acanthaceae | Acanthus, Thunbergia, Justicia
bignoniaceae | Jacaranda, Catalpa, Tabebuia
lentibulariaceae | Utricularia, Pinguicula, Genlisea
schlegeliaceae | Schlegelia
thomandersiaceae | Thomandersia
verbenaceae | Verbena, Lantana
mazaceae | Mazus, Lancea
phrymaceae | Phryma leptostachya, Erythranthe guttata
paulowniaceae | Paulownia tomentosa
orobanchaceae | Orobanche, Rhinanthus, Pedicularis
convolvulaceae | Ipomoea, Convolvulus, Cuscuta
solanaceae | Solanum, Nicotiana, Capsicum
montiniaceae | Montinia caryophyllacea, Grevea
sphenocleaceae | Sphenoclea zeylanica
hydroleaceae | Hydrolea
boraginaceae | Borago officinalis, Myosotis, Echium
aquifoliaceae | Ilex aquifolium
cardiopteridaceae | Cardiopteris, Citronella
helwingiaceae | Helwingia japonica
phyllonomaceae | Phyllonoma
stemonuraceae | Gomphandra, Stemonurus
rousseaceae | Roussea simplex, Carpodetus
campanulaceae | Campanula, Lobelia
pentaphragmataceae | Pentaphragma
stylidiaceae | Stylidium, Forstera
alseuosmiaceae | Alseuosmia, Wittsteinia
phellinaceae | Phelline
argophyllaceae | Argophyllum, Corokia
menyanthaceae | Menyanthes trifoliata, Nymphoides
goodeniaceae | Scaevola, Goodenia
calyceraceae | Calycera, Acicarpha
asteraceae | Asteroideae: Helianthus annuus, Achillea; Cichorioideae: Taraxacum; Carduoideae: Centaurea
escalloniaceae | Escallonia, Anopterus
columelliaceae | Columellia, Desfontainia spinosa
bruniaceae | Brunia, Berzelia
pennantiaceae | Pennantia
torricelliaceae | Torricellia, Melanophylla
griseliniaceae | Griselinia
pittosporaceae | Pittosporum, Billardiera
araliaceae | Hedera helix, Panax, Schefflera
myodocarpaceae | Myodocarpus, Delarbrea
apiaceae | Apioideae: Daucus carota, Apium graveolens; Saniculoideae: Eryngium, Sanicula
adoxaceae | Viburnum, Sambucus, Adoxa moschatellina
caprifoliaceae | Lonicera, Valeriana, Dipsacus
paracryphiaceae | Paracryphia, Quintinia
rhamnaceae | Rhamnus, Ziziphus, Ceanothus
elaeagnaceae | Elaeagnus, Hippophae rhamnoides
barbeyaceae | Barbeya oleoides
dirachmaceae | Dirachma socotrana
ulmaceae | Ulmus, Zelkova
cannabaceae | Cannabis sativa, Humulus lupulus, Celtis
moraceae | Morus, Ficus, Artocarpus
urticaceae | Urtica, Pilea, Cecropia
combretaceae | Combretum, Terminalia, Laguncularia racemosa
lythraceae | Lythrum, Lagerstroemia, Punica granatum
onagraceae | Oenothera, Epilobium, Fuchsia
vochysiaceae | Vochysia, Qualea
melastomataceae | Melastomatoideae: Melastoma malabathricum, Tibouchina urvilleana, Miconia; Olisbeoideae: Memecylon, Mouriri
crypteroniaceae | Crypteronia, Axinandra
alzateaceae | Alzatea verticillata
penaeaceae | Penaea, Olinia
`.trim();

const PLAIN_SUMMARY = "Pflanzenfamilie. Im Ausschnitt ohne Artenliste.";
const FAMILY_WITH_FANS = "Pflanzenfamilie. Im Ausschnitt mit Beispielzweigen aus Teilgruppen, Gattungen und Arten, nicht mit der vollständigen Liste.";

function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

type GenusDraft = { name: string; species: string[] };
type BranchDraft = { name: string | null; genera: GenusDraft[] };

function parseFan(spec: string): BranchDraft[] {
  return spec.split(";").map((part) => {
    const trimmed = part.trim();
    const colon = trimmed.indexOf(":");
    const titled = colon > 0 && !trimmed.slice(0, colon).includes(" ");
    const title = titled ? trimmed.slice(0, colon).trim() : null;
    const body = titled ? trimmed.slice(colon + 1) : trimmed;
    const genera = new Map<string, GenusDraft>();
    for (const entry of body.split(",").map((item) => item.trim()).filter(Boolean)) {
      const [name, epithet] = entry.split(/\s+/);
      if (!name) continue;
      const genus = genera.get(name) ?? { name, species: [] };
      if (epithet) genus.species.push(epithet);
      genera.set(name, genus);
    }
    return { name: title, genera: [...genera.values()] };
  });
}

const PARSED = new Map<string, BranchDraft[]>();
for (const line of FANS.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const bar = trimmed.indexOf("|");
  if (bar < 0) continue;
  const id = trimmed.slice(0, bar).trim();
  PARSED.set(id, parseFan(trimmed.slice(bar + 1)));
}

function branchRank(name: string): { rank: "subfamily" | "clade"; cladeLabel: string } {
  if (name.endsWith("oideae")) return { rank: "subfamily", cladeLabel: "Unterfamilie" };
  if (name.endsWith("eae")) return { rank: "clade", cladeLabel: "Tribus" };
  return { rank: "clade", cladeLabel: "Gruppe" };
}

export function attachFamilyFans(taxa: TaxonRecord[]) {
  const parents = new Set(taxa.map((taxon) => taxon.parentId).filter((id): id is string => Boolean(id)));
  const seen = new Set(taxa.map((taxon) => taxon.id));
  const missing: string[] = [];
  for (const taxon of [...taxa]) {
    if (taxon.rank !== "family" || parents.has(taxon.id)) continue;
    const branches = PARSED.get(taxon.id);
    if (!branches || branches.every((branch) => branch.genera.length === 0)) {
      missing.push(taxon.id);
      continue;
    }
    if (taxon.summary === PLAIN_SUMMARY) taxon.summary = FAMILY_WITH_FANS;
    const branchMya = Math.max(0, taxon.mya - 8);
    for (const branch of branches) {
      let parentId = taxon.id;
      let parentMya = taxon.mya;
      if (branch.name) {
        const id = `${taxon.id}--${slug(branch.name)}`;
        const meta = branchRank(branch.name);
        if (!seen.has(id)) {
          seen.add(id);
          taxa.push({
            id,
            name: branch.name,
            rank: meta.rank,
            parentId: taxon.id,
            cladeLabel: meta.cladeLabel,
            mya: Math.min(taxon.mya, branchMya),
            summary:
              meta.rank === "subfamily"
                ? "Unterfamilie im Familienausschnitt des Kladogramms."
                : "Teilgruppe im Familienausschnitt des Kladogramms.",
          });
        }
        parentId = id;
        parentMya = Math.min(taxon.mya, branchMya);
      }
      const genusMya = Math.max(0, Math.min(parentMya, parentMya - 10));
      const tipMya = Math.max(0, genusMya - 8);
      for (const genus of branch.genera) {
        const genusId = `${taxon.id}--${slug(genus.name)}`;
        if (!seen.has(genusId)) {
          seen.add(genusId);
          taxa.push({
            id: genusId,
            name: genus.name,
            rank: "genus",
            parentId,
            mya: genus.species.length > 0 ? genusMya : tipMya,
            // Keine Platzhalter-Prosa: Modal füllt über Dossier/Profil/Wikipedia.
            summary: "",
          });
        }
        for (const epithet of genus.species) {
          const speciesId = `${genusId}-${slug(epithet)}`;
          if (seen.has(speciesId)) continue;
          seen.add(speciesId);
          taxa.push({
            id: speciesId,
            name: `${genus.name} ${epithet}`,
            rank: "species",
            parentId: genusId,
            mya: tipMya,
            // Keine „Beispielart…“-Texte — Inhalte kommen aus Profil, Wikipedia-Dossier oder Lexikon.
            summary: "",
          });
        }
      }
    }
  }
  if (missing.length > 0) {
    throw new Error(`Familien ohne Beispielzweige: ${missing.join(", ")}`);
  }
}
