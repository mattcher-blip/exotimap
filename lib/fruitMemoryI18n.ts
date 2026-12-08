import type { Locale } from "@/lib/i18n";

export type MemoryCopy = {
  title: string;
  eyebrow: string;
  lead: string;
  play: string;
  newGame: string;
  mode: string;
  classic: string;
  classicHint: string;
  explorer: string;
  explorerHint: string;
  difficulty: string;
  easy: string;
  medium: string;
  pro: string;
  moves: string;
  time: string;
  pairs: string;
  mute: string;
  unmute: string;
  found: string;
  origin: string;
  family: string;
  openFlora: string;
  openClade: string;
  winTitle: string;
  winLead: string;
  stars: string;
  discovered: string;
  share: string;
  shared: string;
  copied: string;
  shop: string;
  close: string;
  loading: string;
  empty: string;
  back: string;
};

const DE: MemoryCopy = {
  title: "Fruit Memory",
  eyebrow: "Botanik-Spiel",
  lead: "Finde Frucht-Paare aus dem Kladogramm — mit echten Fotos, Namen und Herkunft.",
  play: "Spiel starten",
  newGame: "Neues Spiel",
  mode: "Modus",
  classic: "Klassik",
  classicHint: "Bild & Bild",
  explorer: "Entdecker",
  explorerHint: "Frucht & Steckbrief",
  difficulty: "Schwierigkeit",
  easy: "Leicht · 6 Paare",
  medium: "Mittel · 8 Paare",
  pro: "Profi · 12 Paare",
  moves: "Züge",
  time: "Zeit",
  pairs: "Paare",
  mute: "Ton aus",
  unmute: "Ton an",
  found: "Gerade entdeckt",
  origin: "Herkunft",
  family: "Familie",
  openFlora: "Auf FloraSpotter entdecken",
  openClade: "Im Kladogramm",
  winTitle: "Runde geschafft",
  winLead: "Alle Früchte sind entdeckt. Teilen Sie Ihr Ergebnis oder vertiefen Sie eine Art.",
  stars: "Sterne",
  discovered: "Entdeckt in dieser Runde",
  share: "Ergebnis teilen",
  shared: "Geteilt",
  copied: "In die Zwischenablage kopiert",
  shop: "Bei Exoteninsel entdecken",
  close: "Schließen",
  loading: "Karten werden gemischt …",
  empty: "Im Frucht-Pool fehlen noch bebilderte Arten.",
  back: "Zur Startseite",
};

const EN: MemoryCopy = {
  title: "Fruit Memory",
  eyebrow: "Botany game",
  lead: "Match fruit pairs from the cladogram — with real photos, names and origins.",
  play: "Start game",
  newGame: "New game",
  mode: "Mode",
  classic: "Classic",
  classicHint: "Photo & photo",
  explorer: "Explorer",
  explorerHint: "Fruit & fact card",
  difficulty: "Difficulty",
  easy: "Easy · 6 pairs",
  medium: "Medium · 8 pairs",
  pro: "Pro · 12 pairs",
  moves: "Moves",
  time: "Time",
  pairs: "Pairs",
  mute: "Mute",
  unmute: "Unmute",
  found: "Just found",
  origin: "Origin",
  family: "Family",
  openFlora: "Discover on FloraSpotter",
  openClade: "In the cladogram",
  winTitle: "Round complete",
  winLead: "Every fruit is found. Share your result or explore a species further.",
  stars: "Stars",
  discovered: "Discovered this round",
  share: "Share result",
  shared: "Shared",
  copied: "Copied to clipboard",
  shop: "Discover at Exoteninsel",
  close: "Close",
  loading: "Shuffling cards …",
  empty: "No illustrated fruits in the pool yet.",
  back: "Back home",
};

const ES: MemoryCopy = {
  title: "Fruit Memory",
  eyebrow: "Juego botánico",
  lead: "Empareja frutas del cladograma — con fotos reales, nombres y origen.",
  play: "Empezar",
  newGame: "Nueva partida",
  mode: "Modo",
  classic: "Clásico",
  classicHint: "Foto y foto",
  explorer: "Explorador",
  explorerHint: "Fruta y ficha",
  difficulty: "Dificultad",
  easy: "Fácil · 6 pares",
  medium: "Medio · 8 pares",
  pro: "Pro · 12 pares",
  moves: "Movimientos",
  time: "Tiempo",
  pairs: "Pares",
  mute: "Silencio",
  unmute: "Sonido",
  found: "Recién descubierto",
  origin: "Origen",
  family: "Familia",
  openFlora: "Descubrir en FloraSpotter",
  openClade: "En el cladograma",
  winTitle: "Ronda completa",
  winLead: "Todas las frutas encontradas. Comparte el resultado o profundiza en una especie.",
  stars: "Estrellas",
  discovered: "Descubierto en esta ronda",
  share: "Compartir resultado",
  shared: "Compartido",
  copied: "Copiado al portapapeles",
  shop: "Descubrir en Exoteninsel",
  close: "Cerrar",
  loading: "Barajando cartas …",
  empty: "Aún no hay frutas ilustradas en el pool.",
  back: "Inicio",
};

const FR: MemoryCopy = {
  title: "Fruit Memory",
  eyebrow: "Jeu botanique",
  lead: "Associez des fruits du cladogramme — photos réelles, noms et origines.",
  play: "Commencer",
  newGame: "Nouvelle partie",
  mode: "Mode",
  classic: "Classique",
  classicHint: "Photo & photo",
  explorer: "Explorateur",
  explorerHint: "Fruit & fiche",
  difficulty: "Difficulté",
  easy: "Facile · 6 paires",
  medium: "Moyen · 8 paires",
  pro: "Pro · 12 paires",
  moves: "Coups",
  time: "Temps",
  pairs: "Paires",
  mute: "Muet",
  unmute: "Son",
  found: "Tout juste trouvé",
  origin: "Origine",
  family: "Famille",
  openFlora: "Découvrir sur FloraSpotter",
  openClade: "Dans le cladogramme",
  winTitle: "Manche terminée",
  winLead: "Tous les fruits sont trouvés. Partagez le résultat ou explorez une espèce.",
  stars: "Étoiles",
  discovered: "Découvert cette manche",
  share: "Partager le résultat",
  shared: "Partagé",
  copied: "Copié dans le presse-papiers",
  shop: "Découvrir chez Exoteninsel",
  close: "Fermer",
  loading: "Mélange des cartes …",
  empty: "Pas encore de fruits illustrés dans le pool.",
  back: "Accueil",
};

const IT: MemoryCopy = {
  title: "Fruit Memory",
  eyebrow: "Gioco botanico",
  lead: "Abbina frutti del cladogramma — foto vere, nomi e origine.",
  play: "Inizia",
  newGame: "Nuova partita",
  mode: "Modalità",
  classic: "Classico",
  classicHint: "Foto e foto",
  explorer: "Esploratore",
  explorerHint: "Frutto e scheda",
  difficulty: "Difficoltà",
  easy: "Facile · 6 coppie",
  medium: "Medio · 8 coppie",
  pro: "Pro · 12 coppie",
  moves: "Mosse",
  time: "Tempo",
  pairs: "Coppie",
  mute: "Muto",
  unmute: "Audio",
  found: "Appena scoperto",
  origin: "Origine",
  family: "Famiglia",
  openFlora: "Scopri su FloraSpotter",
  openClade: "Nel cladogramma",
  winTitle: "Round completato",
  winLead: "Tutti i frutti trovati. Condividi il risultato o approfondisci una specie.",
  stars: "Stelle",
  discovered: "Scoperto in questo round",
  share: "Condividi risultato",
  shared: "Condiviso",
  copied: "Copiato negli appunti",
  shop: "Scopri su Exoteninsel",
  close: "Chiudi",
  loading: "Mescolamento carte …",
  empty: "Nel pool non ci sono ancora frutti illustrati.",
  back: "Home",
};

const PT: MemoryCopy = {
  title: "Fruit Memory",
  eyebrow: "Jogo botânico",
  lead: "Combine frutas do cladograma — fotos reais, nomes e origem.",
  play: "Começar",
  newGame: "Novo jogo",
  mode: "Modo",
  classic: "Clássico",
  classicHint: "Foto e foto",
  explorer: "Explorador",
  explorerHint: "Fruta e ficha",
  difficulty: "Dificuldade",
  easy: "Fácil · 6 pares",
  medium: "Médio · 8 pares",
  pro: "Pro · 12 pares",
  moves: "Jogadas",
  time: "Tempo",
  pairs: "Pares",
  mute: "Mudo",
  unmute: "Som",
  found: "Acabou de descobrir",
  origin: "Origem",
  family: "Família",
  openFlora: "Descobrir no FloraSpotter",
  openClade: "No cladograma",
  winTitle: "Ronda concluída",
  winLead: "Todas as frutas encontradas. Partilhe o resultado ou explore uma espécie.",
  stars: "Estrelas",
  discovered: "Descoberto nesta ronda",
  share: "Partilhar resultado",
  shared: "Partilhado",
  copied: "Copiado para a área de transferência",
  shop: "Descobrir na Exoteninsel",
  close: "Fechar",
  loading: "A baralhar cartas …",
  empty: "Ainda não há frutas ilustradas no pool.",
  back: "Início",
};

export const memoryCopy: Record<Locale, MemoryCopy> = {
  de: DE,
  en: EN,
  es: ES,
  fr: FR,
  it: IT,
  pt: PT,
};
