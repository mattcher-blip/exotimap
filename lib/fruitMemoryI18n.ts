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
  /** Playfield cue above the board in explorer mode. */
  explorerFindHint: string;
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
  winSummary: string;
  winXp: string;
  winLevelUp: string;
  nextRound: string;
  progress: string;
  progressTo: string;
  seconds: string;
  stars: string;
  discovered: string;
  shop: string;
  close: string;
  /** Aria / tooltip for the playfield × that exits to home. */
  closeGame: string;
  loading: string;
  empty: string;
  back: string;
  /** Hub tabs */
  hubBeginner: string;
  hubBeginnerHint: string;
  hubAdvanced: string;
  hubAdvancedHint: string;
  /** Advanced kinship quiz */
  advancedTitle: string;
  advancedLead: string;
  advancedPlay: string;
  advancedNew: string;
  questionOf: string;
  streak: string;
  score: string;
  qCloser: string;
  qSameGenus: string;
  qSameFamily: string;
  pickOne: string;
  correct: string;
  wrong: string;
  whyCloser: string;
  whyGenus: string;
  whyFamily: string;
  spotlight: string;
  spotlightHint: string;
  nextQuestion: string;
  seeSpotlight: string;
  rank: string;
  rankNovice: string;
  rankExplorer: string;
  rankBotanist: string;
  advancedWinTitle: string;
  advancedWinLead: string;
  taxaSeen: string;
  settings: string;
  settingsExpand: string;
  settingsCollapse: string;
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
  explorerHint: "Frucht & Name",
  explorerFindHint: "Finde die Frucht zum Namen",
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
  openFlora: "in FloraSpotter zeigen",
  openClade: "Im Kladogramm",
  winTitle: "Runde geschafft",
  winLead: "Alle Früchte sind entdeckt — Zeit für die nächste Runde oder einen Blick ins Kladogramm.",
  winSummary: "Geschafft in {seconds} Sekunden ({time}) mit {moves} Zügen.",
  winXp: "+{xp} Erfahrung",
  winLevelUp: "Neuer Rang: {rank}",
  nextRound: "Nächste Runde",
  progress: "Fortschritt",
  progressTo: "bis {rank}",
  seconds: "Sekunden",
  stars: "Sterne",
  discovered: "Entdeckt in dieser Runde",
  shop: "Bei Exoteninsel entdecken",
  close: "Schließen",
  closeGame: "Spiel schließen",
  loading: "Karten werden gemischt …",
  empty: "Im Frucht-Pool fehlen noch bebilderte Arten.",
  back: "Zur Startseite",
  hubBeginner: "Einsteiger",
  hubBeginnerHint: "Klassisches Frucht-Memory",
  hubAdvanced: "Fortgeschritten",
  hubAdvancedHint: "Verwandtschafts-Duell & Kladogramm",
  advancedTitle: "Verwandtschafts-Duell",
  advancedLead:
    "Sechs kurze Rätsel: Wer ist enger verwandt? Erst wählen, dann den Mini-Ast im Kladogramm sehen — ohne Sofort-Skippen.",
  advancedPlay: "Duell starten",
  advancedNew: "Neue Runde",
  questionOf: "Frage",
  streak: "Serie",
  score: "Punkte",
  qCloser: "Wer ist botanisch enger verwandt?",
  qSameGenus: "Welche Option gehört zur selben Gattung?",
  qSameFamily: "Welche Option teilt denselben Familien-Ast?",
  pickOne: "Wählen Sie eine Karte",
  correct: "Richtig",
  wrong: "Leider falsch",
  whyCloser: "Engere Verwandtschaft über den gemeinsamen Ast „{ancestor}“.",
  whyGenus: "Beide gehören zur Gattung „{ancestor}“ — ein gemeinsamer Knoten im Kladogramm.",
  whyFamily: "Gemeinsamer Familien-/Ast-Knoten: „{ancestor}“.",
  spotlight: "Kladogramm-Spotlight",
  spotlightHint: "Kompakter Ausschnitt der beteiligten Knoten.",
  nextQuestion: "Nächste Frage",
  seeSpotlight: "Warum? Mini-Kladogramm anzeigen",
  rank: "Rang",
  rankNovice: "Knospe",
  rankExplorer: "Spross",
  rankBotanist: "Krone",
  advancedWinTitle: "Duell beendet",
  advancedWinLead: "Ihre Treffer-Serie und die entdeckten Taxa dieser Runde.",
  taxaSeen: "Taxa dieser Runde",
  settings: "Einstellungen",
  settingsExpand: "Öffnen",
  settingsCollapse: "Schließen",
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
  explorerHint: "Fruit & name",
  explorerFindHint: "Find the fruit matching the name",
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
  openFlora: "show in FloraSpotter",
  openClade: "In the cladogram",
  winTitle: "Round complete",
  winLead: "Every fruit is found — start another round or open the cladogram.",
  winSummary: "Done in {seconds} seconds ({time}) with {moves} moves.",
  winXp: "+{xp} XP",
  winLevelUp: "New rank: {rank}",
  nextRound: "Next round",
  progress: "Progress",
  progressTo: "to {rank}",
  seconds: "Seconds",
  stars: "Stars",
  discovered: "Discovered this round",
  shop: "Discover at Exoteninsel",
  close: "Close",
  closeGame: "Close game",
  loading: "Shuffling cards …",
  empty: "No illustrated fruits in the pool yet.",
  back: "Back home",
  hubBeginner: "Beginner",
  hubBeginnerHint: "Classic fruit memory",
  hubAdvanced: "Advanced",
  hubAdvancedHint: "Kinship duel & cladogram",
  advancedTitle: "Kinship duel",
  advancedLead:
    "Six short puzzles: who is more closely related? Choose first, then see the mini branch — no instant skip.",
  advancedPlay: "Start duel",
  advancedNew: "New round",
  questionOf: "Question",
  streak: "Streak",
  score: "Score",
  qCloser: "Who is botanically closer related?",
  qSameGenus: "Which option shares the same genus?",
  qSameFamily: "Which option shares the same family branch?",
  pickOne: "Pick a card",
  correct: "Correct",
  wrong: "Not quite",
  whyCloser: "Closer kinship via the shared branch “{ancestor}”.",
  whyGenus: "Both belong to genus “{ancestor}” — a shared node on the cladogram.",
  whyFamily: "Shared family/branch node: “{ancestor}”.",
  spotlight: "Cladogram spotlight",
  spotlightHint: "Compact snippet of the nodes involved.",
  nextQuestion: "Next question",
  seeSpotlight: "Why? Show mini cladogram",
  rank: "Rank",
  rankNovice: "Bud",
  rankExplorer: "Shoot",
  rankBotanist: "Crown",
  advancedWinTitle: "Duel finished",
  advancedWinLead: "Your streak and the taxa discovered this round.",
  taxaSeen: "Taxa this round",
  settings: "Settings",
  settingsExpand: "Open",
  settingsCollapse: "Close",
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
  explorerHint: "Fruta y nombre",
  explorerFindHint: "Encuentra la fruta que corresponde al nombre",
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
  openFlora: "mostrar en FloraSpotter",
  openClade: "En el cladograma",
  winTitle: "Ronda completa",
  winLead: "Todas las frutas encontradas — otra ronda o el cladograma.",
  winSummary: "Logrado en {seconds} segundos ({time}) con {moves} movimientos.",
  winXp: "+{xp} experiencia",
  winLevelUp: "Nuevo rango: {rank}",
  nextRound: "Siguiente ronda",
  progress: "Progreso",
  progressTo: "hasta {rank}",
  seconds: "Segundos",
  stars: "Estrellas",
  discovered: "Descubierto en esta ronda",
  shop: "Descubrir en Exoteninsel",
  close: "Cerrar",
  closeGame: "Cerrar juego",
  loading: "Barajando cartas …",
  empty: "Aún no hay frutas ilustradas en el pool.",
  back: "Inicio",
  hubBeginner: "Principiante",
  hubBeginnerHint: "Memory clásico de frutas",
  hubAdvanced: "Avanzado",
  hubAdvancedHint: "Duelo de parentesco y cladograma",
  advancedTitle: "Duelo de parentesco",
  advancedLead:
    "Seis acertijos cortos: ¿quién está más emparentado? Primero elige, luego ve la mini rama — sin saltar.",
  advancedPlay: "Empezar duelo",
  advancedNew: "Nueva ronda",
  questionOf: "Pregunta",
  streak: "Racha",
  score: "Puntos",
  qCloser: "¿Quién está más emparentado botánicamente?",
  qSameGenus: "¿Cuál opción comparte el mismo género?",
  qSameFamily: "¿Cuál opción comparte la misma rama de familia?",
  pickOne: "Elige una carta",
  correct: "Correcto",
  wrong: "Incorrecto",
  whyCloser: "Parentesco más cercano por la rama compartida «{ancestor}».",
  whyGenus: "Ambos pertenecen al género «{ancestor}» — un nodo compartido en el cladograma.",
  whyFamily: "Nodo de familia/rama compartido: «{ancestor}».",
  spotlight: "Spotlight del cladograma",
  spotlightHint: "Fragmento compacto de los nodos implicados.",
  nextQuestion: "Siguiente pregunta",
  seeSpotlight: "¿Por qué? Ver mini cladograma",
  rank: "Rango",
  rankNovice: "Yema",
  rankExplorer: "Brote",
  rankBotanist: "Copa",
  advancedWinTitle: "Duelo terminado",
  advancedWinLead: "Tu racha y los taxones descubiertos en esta ronda.",
  taxaSeen: "Taxones de esta ronda",
  settings: "Ajustes",
  settingsExpand: "Abrir",
  settingsCollapse: "Cerrar",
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
  explorerHint: "Fruit & nom",
  explorerFindHint: "Trouvez le fruit qui correspond au nom",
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
  openFlora: "afficher dans FloraSpotter",
  openClade: "Dans le cladogramme",
  winTitle: "Manche terminée",
  winLead: "Tous les fruits sont trouvés — nouvelle manche ou cladogramme.",
  winSummary: "Réussi en {seconds} secondes ({time}) avec {moves} coups.",
  winXp: "+{xp} expérience",
  winLevelUp: "Nouveau rang : {rank}",
  nextRound: "Manche suivante",
  progress: "Progression",
  progressTo: "vers {rank}",
  seconds: "Secondes",
  stars: "Étoiles",
  discovered: "Découvert cette manche",
  shop: "Découvrir chez Exoteninsel",
  close: "Fermer",
  closeGame: "Fermer le jeu",
  loading: "Mélange des cartes …",
  empty: "Pas encore de fruits illustrés dans le pool.",
  back: "Accueil",
  hubBeginner: "Débutant",
  hubBeginnerHint: "Memory classique de fruits",
  hubAdvanced: "Avancé",
  hubAdvancedHint: "Duel de parenté & cladogramme",
  advancedTitle: "Duel de parenté",
  advancedLead:
    "Six énigmes courtes : qui est le plus proche ? Choisissez d’abord, puis voyez la mini branche — sans saut immédiat.",
  advancedPlay: "Lancer le duel",
  advancedNew: "Nouvelle manche",
  questionOf: "Question",
  streak: "Série",
  score: "Score",
  qCloser: "Qui est botaniquement plus proche ?",
  qSameGenus: "Quelle option partage le même genre ?",
  qSameFamily: "Quelle option partage la même branche familiale ?",
  pickOne: "Choisissez une carte",
  correct: "Correct",
  wrong: "Incorrect",
  whyCloser: "Parenté plus proche via la branche partagée « {ancestor} ».",
  whyGenus: "Tous deux appartiennent au genre « {ancestor} » — un nœud partagé du cladogramme.",
  whyFamily: "Nœud famille/branche partagé : « {ancestor} ».",
  spotlight: "Spotlight du cladogramme",
  spotlightHint: "Extrait compact des nœuds concernés.",
  nextQuestion: "Question suivante",
  seeSpotlight: "Pourquoi ? Afficher le mini cladogramme",
  rank: "Rang",
  rankNovice: "Bourgeon",
  rankExplorer: "Pousse",
  rankBotanist: "Couronne",
  advancedWinTitle: "Duel terminé",
  advancedWinLead: "Votre série et les taxons découverts cette manche.",
  taxaSeen: "Taxons de cette manche",
  settings: "Réglages",
  settingsExpand: "Ouvrir",
  settingsCollapse: "Fermer",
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
  explorerHint: "Frutto e nome",
  explorerFindHint: "Trova il frutto che corrisponde al nome",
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
  openFlora: "mostra in FloraSpotter",
  openClade: "Nel cladogramma",
  winTitle: "Round completato",
  winLead: "Tutti i frutti trovati — un altro round o il cladogramma.",
  winSummary: "Completato in {seconds} secondi ({time}) con {moves} mosse.",
  winXp: "+{xp} esperienza",
  winLevelUp: "Nuovo grado: {rank}",
  nextRound: "Round successivo",
  progress: "Progresso",
  progressTo: "fino a {rank}",
  seconds: "Secondi",
  stars: "Stelle",
  discovered: "Scoperto in questo round",
  shop: "Scopri su Exoteninsel",
  close: "Chiudi",
  closeGame: "Chiudi il gioco",
  loading: "Mescolamento carte …",
  empty: "Nel pool non ci sono ancora frutti illustrati.",
  back: "Home",
  hubBeginner: "Principiante",
  hubBeginnerHint: "Memory classico di frutti",
  hubAdvanced: "Avanzato",
  hubAdvancedHint: "Duello di parentela e cladogramma",
  advancedTitle: "Duello di parentela",
  advancedLead:
    "Sei enigmi brevi: chi è più strettamente imparentato? Prima scegli, poi vedi il mini ramo — senza saltare.",
  advancedPlay: "Avvia duello",
  advancedNew: "Nuovo round",
  questionOf: "Domanda",
  streak: "Serie",
  score: "Punteggio",
  qCloser: "Chi è botanicamente più strettamente imparentato?",
  qSameGenus: "Quale opzione condivide lo stesso genere?",
  qSameFamily: "Quale opzione condivide lo stesso ramo di famiglia?",
  pickOne: "Scegli una carta",
  correct: "Corretto",
  wrong: "Sbagliato",
  whyCloser: "Parentela più stretta tramite il ramo condiviso «{ancestor}».",
  whyGenus: "Entrambi appartengono al genere «{ancestor}» — un nodo condiviso sul cladogramma.",
  whyFamily: "Nodo famiglia/ramo condiviso: «{ancestor}».",
  spotlight: "Spotlight del cladogramma",
  spotlightHint: "Estratto compatto dei nodi coinvolti.",
  nextQuestion: "Prossima domanda",
  seeSpotlight: "Perché? Mostra mini cladogramma",
  rank: "Grado",
  rankNovice: "Bocciolo",
  rankExplorer: "Germoglio",
  rankBotanist: "Chioma",
  advancedWinTitle: "Duello terminato",
  advancedWinLead: "La tua serie e i taxa scoperti in questo round.",
  taxaSeen: "Taxa di questo round",
  settings: "Impostazioni",
  settingsExpand: "Apri",
  settingsCollapse: "Chiudi",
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
  explorerHint: "Fruta e nome",
  explorerFindHint: "Encontre a fruta que corresponde ao nome",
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
  openFlora: "mostrar no FloraSpotter",
  openClade: "No cladograma",
  winTitle: "Ronda concluída",
  winLead: "Todas as frutas encontradas — nova ronda ou o cladograma.",
  winSummary: "Concluído em {seconds} segundos ({time}) com {moves} jogadas.",
  winXp: "+{xp} experiência",
  winLevelUp: "Novo nível: {rank}",
  nextRound: "Próxima ronda",
  progress: "Progresso",
  progressTo: "até {rank}",
  seconds: "Segundos",
  stars: "Estrelas",
  discovered: "Descoberto nesta ronda",
  shop: "Descobrir na Exoteninsel",
  close: "Fechar",
  closeGame: "Fechar o jogo",
  loading: "A baralhar cartas …",
  empty: "Ainda não há frutas ilustradas no pool.",
  back: "Início",
  hubBeginner: "Iniciante",
  hubBeginnerHint: "Memory clássico de frutas",
  hubAdvanced: "Avançado",
  hubAdvancedHint: "Duelo de parentesco e cladograma",
  advancedTitle: "Duelo de parentesco",
  advancedLead:
    "Seis enigmas curtos: quem é mais aparentado? Escolha primeiro, depois veja o mini ramo — sem saltar.",
  advancedPlay: "Começar duelo",
  advancedNew: "Nova ronda",
  questionOf: "Pergunta",
  streak: "Sequência",
  score: "Pontos",
  qCloser: "Quem é botanicamente mais aparentado?",
  qSameGenus: "Qual opção partilha o mesmo género?",
  qSameFamily: "Qual opção partilha o mesmo ramo de família?",
  pickOne: "Escolha um cartão",
  correct: "Correto",
  wrong: "Incorreto",
  whyCloser: "Parentesco mais próximo via o ramo partilhado “{ancestor}”.",
  whyGenus: "Ambos pertencem ao género “{ancestor}” — um nó partilhado no cladograma.",
  whyFamily: "Nó de família/ramo partilhado: “{ancestor}”.",
  spotlight: "Spotlight do cladograma",
  spotlightHint: "Trecho compacto dos nós envolvidos.",
  nextQuestion: "Próxima pergunta",
  seeSpotlight: "Porquê? Mostrar mini cladograma",
  rank: "Nível",
  rankNovice: "Botão",
  rankExplorer: "Rebento",
  rankBotanist: "Copa",
  advancedWinTitle: "Duelo terminado",
  advancedWinLead: "A sua sequência e os taxa descobertos nesta ronda.",
  taxaSeen: "Taxa desta ronda",
  settings: "Definições",
  settingsExpand: "Abrir",
  settingsCollapse: "Fechar",
};

export const memoryCopy: Record<Locale, MemoryCopy> = {
  de: DE,
  en: EN,
  es: ES,
  fr: FR,
  it: IT,
  pt: PT,
};

export function fillAncestor(template: string, ancestor: string) {
  return template.replace(/\{ancestor\}/g, ancestor || "—");
}
