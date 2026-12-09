import type { Locale } from "@/lib/i18n";

export type ShareCardCopy = {
  modalTitle: string;
  modalLead: string;
  format: string;
  formatFeed: string;
  formatFeedHint: string;
  formatStory: string;
  formatStoryHint: string;
  shareCard: string;
  shareCardHint: string;
  savePng: string;
  copyLink: string;
  close: string;
  generating: string;
  shared: string;
  copied: string;
  saved: string;
  shareFailed: string;
  preview: string;
  brandMemory: string;
  brandSite: string;
  moves: string;
  streak: string;
  stars: string;
  family: string;
  origin: string;
  rankSeedling: string;
  rankExplorer: string;
  rankPro: string;
  gameShareText: string;
  discoveryShareText: string;
  openShare: string;
};

const DE: ShareCardCopy = {
  modalTitle: "Entdecker-Karte teilen",
  modalLead: "Als edle Share-Grafik für WhatsApp, Instagram, Telegram, Facebook oder X.",
  format: "Format",
  formatFeed: "Feed 1:1",
  formatFeedHint: "Quadrat für Posts",
  formatStory: "Story 9:16",
  formatStoryHint: "Status & Stories",
  shareCard: "Karte & Link teilen",
  shareCardHint: "Bild + Text an Apps senden",
  savePng: "Bild speichern (PNG)",
  copyLink: "Link kopieren",
  close: "Schließen",
  generating: "Karte wird gezeichnet …",
  shared: "Geteilt",
  copied: "Text & Link kopiert",
  saved: "PNG gespeichert",
  shareFailed: "Teilen nicht möglich — Link wurde kopiert.",
  preview: "Vorschau",
  brandMemory: "exotimap.com/memory",
  brandSite: "exotimap.com",
  moves: "Züge",
  streak: "Serie",
  stars: "Sterne",
  family: "Familie",
  origin: "Herkunft",
  rankSeedling: "Keimling",
  rankExplorer: "Entdecker",
  rankPro: "Botanik-Profi",
  gameShareText:
    "Mein Fruit-Memory auf exotimap: {rank} · {score} · Entdecke tropische Früchte im Kladogramm!",
  discoveryShareText:
    "Entdeckt auf exotimap: {name} ({scientific}) — {family}. Botanik zum Mitnehmen:",
  openShare: "Karte teilen",
};

const EN: ShareCardCopy = {
  modalTitle: "Share discovery card",
  modalLead: "A polished share graphic for WhatsApp, Instagram, Telegram, Facebook or X.",
  format: "Format",
  formatFeed: "Feed 1:1",
  formatFeedHint: "Square for posts",
  formatStory: "Story 9:16",
  formatStoryHint: "Status & stories",
  shareCard: "Share card & link",
  shareCardHint: "Send image + text to apps",
  savePng: "Save image (PNG)",
  copyLink: "Copy link",
  close: "Close",
  generating: "Drawing card …",
  shared: "Shared",
  copied: "Text & link copied",
  saved: "PNG saved",
  shareFailed: "Sharing unavailable — link copied instead.",
  preview: "Preview",
  brandMemory: "exotimap.com/memory",
  brandSite: "exotimap.com",
  moves: "Moves",
  streak: "Streak",
  stars: "Stars",
  family: "Family",
  origin: "Origin",
  rankSeedling: "Seedling",
  rankExplorer: "Explorer",
  rankPro: "Botany Pro",
  gameShareText:
    "My Fruit Memory on exotimap: {rank} · {score} · Discover tropical fruits on the cladogram!",
  discoveryShareText:
    "Found on exotimap: {name} ({scientific}) — {family}. Botany to go:",
  openShare: "Share card",
};

const ES: ShareCardCopy = {
  modalTitle: "Compartir tarjeta",
  modalLead: "Gráfico elegante para WhatsApp, Instagram, Telegram, Facebook o X.",
  format: "Formato",
  formatFeed: "Feed 1:1",
  formatFeedHint: "Cuadrado para posts",
  formatStory: "Story 9:16",
  formatStoryHint: "Estado e historias",
  shareCard: "Compartir tarjeta y enlace",
  shareCardHint: "Enviar imagen + texto a apps",
  savePng: "Guardar imagen (PNG)",
  copyLink: "Copiar enlace",
  close: "Cerrar",
  generating: "Dibujando tarjeta …",
  shared: "Compartido",
  copied: "Texto y enlace copiados",
  saved: "PNG guardado",
  shareFailed: "No se pudo compartir — se copió el enlace.",
  preview: "Vista previa",
  brandMemory: "exotimap.com/memory",
  brandSite: "exotimap.com",
  moves: "Movimientos",
  streak: "Racha",
  stars: "Estrellas",
  family: "Familia",
  origin: "Origen",
  rankSeedling: "Plántula",
  rankExplorer: "Explorador",
  rankPro: "Pro de botánica",
  gameShareText:
    "Mi Fruit Memory en exotimap: {rank} · {score} · ¡Descubre frutas tropicales en el cladograma!",
  discoveryShareText:
    "Descubierto en exotimap: {name} ({scientific}) — {family}. Botánica para llevar:",
  openShare: "Compartir tarjeta",
};

const FR: ShareCardCopy = {
  modalTitle: "Partager la carte",
  modalLead: "Visuel soigné pour WhatsApp, Instagram, Telegram, Facebook ou X.",
  format: "Format",
  formatFeed: "Feed 1:1",
  formatFeedHint: "Carré pour les posts",
  formatStory: "Story 9:16",
  formatStoryHint: "Statut & stories",
  shareCard: "Partager carte & lien",
  shareCardHint: "Envoyer image + texte aux apps",
  savePng: "Enregistrer l’image (PNG)",
  copyLink: "Copier le lien",
  close: "Fermer",
  generating: "Création de la carte …",
  shared: "Partagé",
  copied: "Texte & lien copiés",
  saved: "PNG enregistré",
  shareFailed: "Partage impossible — lien copié.",
  preview: "Aperçu",
  brandMemory: "exotimap.com/memory",
  brandSite: "exotimap.com",
  moves: "Coups",
  streak: "Série",
  stars: "Étoiles",
  family: "Famille",
  origin: "Origine",
  rankSeedling: "Germination",
  rankExplorer: "Explorateur",
  rankPro: "Pro botanique",
  gameShareText:
    "Mon Fruit Memory sur exotimap : {rank} · {score} · Découvrez des fruits tropicaux sur le cladogramme !",
  discoveryShareText:
    "Découvert sur exotimap : {name} ({scientific}) — {family}. La botanique à emporter :",
  openShare: "Partager la carte",
};

const IT: ShareCardCopy = {
  modalTitle: "Condividi scheda",
  modalLead: "Grafica curata per WhatsApp, Instagram, Telegram, Facebook o X.",
  format: "Formato",
  formatFeed: "Feed 1:1",
  formatFeedHint: "Quadrato per i post",
  formatStory: "Story 9:16",
  formatStoryHint: "Stato e stories",
  shareCard: "Condividi scheda e link",
  shareCardHint: "Invia immagine + testo alle app",
  savePng: "Salva immagine (PNG)",
  copyLink: "Copia link",
  close: "Chiudi",
  generating: "Creazione scheda …",
  shared: "Condiviso",
  copied: "Testo e link copiati",
  saved: "PNG salvato",
  shareFailed: "Condivisione non disponibile — link copiato.",
  preview: "Anteprima",
  brandMemory: "exotimap.com/memory",
  brandSite: "exotimap.com",
  moves: "Mosse",
  streak: "Serie",
  stars: "Stelle",
  family: "Famiglia",
  origin: "Origine",
  rankSeedling: "Germoglio",
  rankExplorer: "Esploratore",
  rankPro: "Pro di botanica",
  gameShareText:
    "Il mio Fruit Memory su exotimap: {rank} · {score} · Scopri frutti tropicali sul cladogramma!",
  discoveryShareText:
    "Scoperto su exotimap: {name} ({scientific}) — {family}. Botanica da portare con te:",
  openShare: "Condividi scheda",
};

const PT: ShareCardCopy = {
  modalTitle: "Partilhar cartão",
  modalLead: "Gráfico elegante para WhatsApp, Instagram, Telegram, Facebook ou X.",
  format: "Formato",
  formatFeed: "Feed 1:1",
  formatFeedHint: "Quadrado para posts",
  formatStory: "Story 9:16",
  formatStoryHint: "Estado e stories",
  shareCard: "Partilhar cartão e link",
  shareCardHint: "Enviar imagem + texto às apps",
  savePng: "Guardar imagem (PNG)",
  copyLink: "Copiar link",
  close: "Fechar",
  generating: "A desenhar o cartão …",
  shared: "Partilhado",
  copied: "Texto e link copiados",
  saved: "PNG guardado",
  shareFailed: "Partilha indisponível — link copiado.",
  preview: "Pré-visualização",
  brandMemory: "exotimap.com/memory",
  brandSite: "exotimap.com",
  moves: "Jogadas",
  streak: "Sequência",
  stars: "Estrelas",
  family: "Família",
  origin: "Origem",
  rankSeedling: "Plântula",
  rankExplorer: "Explorador",
  rankPro: "Pro de botânica",
  gameShareText:
    "O meu Fruit Memory no exotimap: {rank} · {score} · Descubra frutas tropicais no cladograma!",
  discoveryShareText:
    "Descoberto no exotimap: {name} ({scientific}) — {family}. Botânica para levar:",
  openShare: "Partilhar cartão",
};

export const shareCardCopy: Record<Locale, ShareCardCopy> = {
  de: DE,
  en: EN,
  es: ES,
  fr: FR,
  it: IT,
  pt: PT,
};

export function fillShareTemplate(
  template: string,
  vars: Record<string, string | number | undefined>,
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = vars[key];
    return value == null || value === "" ? "—" : String(value);
  });
}

export function shareRankFromStars(stars: number, copy: ShareCardCopy) {
  if (stars >= 3) return copy.rankPro;
  if (stars >= 2) return copy.rankExplorer;
  return copy.rankSeedling;
}

export const EXOTIMAP_ORIGIN = "https://www.exotimap.com";

export function withShareRef(pathOrUrl: string) {
  try {
    const url = pathOrUrl.startsWith("http")
      ? new URL(pathOrUrl)
      : new URL(pathOrUrl, EXOTIMAP_ORIGIN);
    url.searchParams.set("ref", "share");
    return url.toString();
  } catch {
    return `${EXOTIMAP_ORIGIN}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}${
      pathOrUrl.includes("?") ? "&" : "?"
    }ref=share`;
  }
}
