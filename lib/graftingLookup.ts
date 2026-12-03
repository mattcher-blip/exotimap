import type { Locale } from "@/lib/i18n";
import { GRAFT_METHODS, type GraftHit, type GraftImage, type GraftMethod, type GraftStep, type GraftTerm } from "@/lib/graftingCatalog";

export type { GraftHit };
import { GRAFT_TERMS } from "@/lib/graftingTerms";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function fold(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function pick(text: Record<Locale, string>, locale: Locale) {
  return text[locale];
}

function imageOf(image: GraftImage | undefined, locale: Locale) {
  if (!image) return undefined;
  return { src: image.src, alt: pick(image.alt, locale), credit: image.credit, fit: image.fit };
}

function stepsOf(steps: GraftStep[], images: GraftImage[], locale: Locale) {
  return steps.map((step) => ({
    title: pick(step.title, locale),
    text: pick(step.text, locale),
    image: imageOf(step.image === undefined ? undefined : images[step.image], locale),
  }));
}

function relatedOf(ids: string[], locale: Locale): GraftHit["related"] {
  const rows: GraftHit["related"] = [];
  for (const id of ids) {
    const method = GRAFT_METHODS.find((item) => item.id === id);
    if (method) rows.push({ id, kind: "method", label: pick(method.name, locale) });
    const term = GRAFT_TERMS.find((item) => item.id === id);
    if (term) rows.push({ id, kind: "term", label: pick(term.term, locale) });
  }
  return rows;
}

export function hitFromMethod(method: GraftMethod, locale: Locale): GraftHit {
  return {
    id: method.id,
    kind: "method",
    title: pick(method.name, locale),
    summary: pick(method.summary, locale),
    why: pick(method.why, locale),
    point: pick(method.point, locale),
    pitfalls: pick(method.pitfalls, locale),
    detail: pick(method.detail, locale),
    level: method.level,
    season: pick(method.season, locale),
    plants: pick(method.plants, locale),
    images: method.images.map((image) => imageOf(image, locale)!),
    tools: method.tools.map((item) => pick(item, locale)),
    steps: stepsOf(method.steps, method.images, locale),
    aftercare: method.aftercare.map((item) => pick(item, locale)),
    related: relatedOf(method.related, locale),
  };
}

export function hitFromTerm(term: GraftTerm, locale: Locale): GraftHit {
  return {
    id: term.id,
    kind: "term",
    title: pick(term.term, locale),
    summary: pick(term.summary, locale),
    detail: pick(term.detail, locale),
    images: [],
    tools: term.tools.map((item) => pick(item, locale)),
    steps: stepsOf(term.steps, [], locale),
    aftercare: term.aftercare.map((item) => pick(item, locale)),
    related: relatedOf(term.related, locale),
  };
}

function principles(query: string, locale: Locale): GraftHit {
  const title = query.trim();
  const copy = {
    de: {
      summary: "Dazu gibt es hier keinen eigenen Eintrag. Diese Grundsätze gelten für fast jede Veredelung.",
      detail: "Reis und Unterlage müssen im Kambium aufeinandertreffen. Der Schnitt bleibt sauber, die Stelle fest und schattig, bis Kallus die Fuge schließt.",
      tools: ["Scharfes, mit Alkohol abgewischtes Messer.", "Veredelungsband, Bast oder Parafilm.", "Wundverschluss für offene Holzflächen.", "Etikett mit Sorte und Datum."],
      steps: [
        ["Partner wählen", "Dieselbe Art oder nahe verwandte Arten verwachsen zuverlässiger als fremde Familien."],
        ["Kambium legen", "Die helle Linie unter der Rinde des Reises auf die der Unterlage legen, wenigstens an einer Seite."],
        ["Fest verbinden", "Von unten nach oben wickeln, ohne die Flächen zu verschieben. Das Auge bleibt frei."],
        ["Schattieren", "Volle Sonne und eine nasse Hülle auf der Wunde schaden, bevor der Kallus da ist."],
      ],
      aftercare: ["Unterlagentriebe unter der Stelle ausbrechen.", "Den Verband lösen, sobald er in die Rinde schneidet.", "Erst weiter schneiden, wenn die Verbindung fest ist."],
    },
    en: {
      summary: "There is no separate entry for that. These principles apply to almost every graft.",
      detail: "Scion and stock have to meet at the cambium. The cut stays clean, and the union stays firm and shaded until callus closes the gap.",
      tools: ["A sharp knife wiped with alcohol.", "Grafting tape, raffia or parafilm.", "Wound seal for open wood.", "A label with the cultivar and the date."],
      steps: [
        ["Choose the partners", "The same species, or close relatives, unite more reliably than distant families."],
        ["Lay the cambium", "Lay the pale line under the scion bark onto the stock line, at least on one side."],
        ["Tie firmly", "Wrap from the bottom upward without sliding the faces. Leave the bud free."],
        ["Shade", "Full sun, and a wet cover on the wound, do harm before callus is there."],
      ],
      aftercare: ["Rub off rootstock shoots below the union.", "Remove the tie once it cuts into the bark.", "Do not prune further until the union is firm."],
    },
    pt: {
      summary: "Não há uma entrada própria para isso. Estes princípios valem para quase toda a enxertia.",
      detail: "Garfo e porta-enxerto têm de se encontrar no câmbio. O corte fica limpo, e a união fica firme e à sombra até o calo fechar a junta.",
      tools: ["Canivete afiado, limpo com álcool.", "Fita de enxertia, ráfia ou parafilme.", "Cera para a madeira aberta.", "Etiqueta com a cultivar e a data."],
      steps: [
        ["Escolher os parceiros", "A mesma espécie, ou parentes próximos, une com mais segurança do que famílias distantes."],
        ["Assentar o câmbio", "Assente a linha clara sob a casca do garfo na do porta-enxerto, pelo menos num lado."],
        ["Ligar com firmeza", "Enrole de baixo para cima sem deslizar as faces. O gomo fica livre."],
        ["Sombrear", "O sol pleno e uma cobertura molhada sobre a ferida prejudicam antes de haver calo."],
      ],
      aftercare: ["Eliminar os rebentos do porta-enxerto abaixo da união.", "Soltar a ligadura quando começar a cortar a casca.", "Não podar mais até a união estar firme."],
    },
    es: {
      summary: "No hay una entrada propia para eso. Estos principios valen para casi todo injerto.",
      detail: "Púa y portainjerto tienen que coincidir en el cambium. El corte queda limpio, y la unión queda firme y a la sombra hasta que el callo cierre la junta.",
      tools: ["Navaja afilada, limpiada con alcohol.", "Cinta de injerto, rafia o parafilm.", "Sellador para la madera abierta.", "Etiqueta con el cultivar y la fecha."],
      steps: [
        ["Elegir los socios", "La misma especie, o parientes próximos, une con más seguridad que familias lejanas."],
        ["Apoyar el cambium", "Apoye la línea clara bajo la corteza de la púa en la del portainjerto, al menos en un lado."],
        ["Atar con firmeza", "Envuelva de abajo arriba sin deslizar las caras. La yema queda libre."],
        ["Sombrear", "El sol pleno y una cubierta mojada sobre la herida dañan antes de que haya callo."],
      ],
      aftercare: ["Eliminar los brotes del portainjerto bajo la unión.", "Quitar la atadura cuando empiece a cortar la corteza.", "No podar más hasta que la unión esté firme."],
    },
    fr: {
      summary: "Il n’y a pas d’entrée propre pour cela. Ces principes valent pour presque toute greffe.",
      detail: "Greffon et porte-greffe doivent se rejoindre au cambium. La coupe reste propre, et la soudure reste ferme et à l’ombre jusqu’à ce que le cal ferme le joint.",
      tools: ["Greffoir affûté, essuyé à l’alcool.", "Ruban à greffer, raphia ou parafilm.", "Mastic pour le bois ouvert.", "Étiquette avec le cultivar et la date."],
      steps: [
        ["Choisir les partenaires", "La même espèce, ou de proches parents, se soude plus sûrement que des familles éloignées."],
        ["Poser le cambium", "Posez la ligne claire sous l’écorce du greffon sur celle du porte-greffe, au moins d’un côté."],
        ["Ligaturer ferme", "Enroulez de bas en haut sans faire glisser les faces. L’œil reste libre."],
        ["Ombrer", "Le plein soleil et une cloche mouillée sur la plaie nuisent avant que le cal soit là."],
      ],
      aftercare: ["Supprimer les pousses du porte-greffe sous la soudure.", "Ôter la ligature dès qu’elle entaille l’écorce.", "Ne plus tailler avant que la soudure soit ferme."],
    },
    it: {
      summary: "Non c’è una voce propria per questo. Questi principi valgono per quasi ogni innesto.",
      detail: "Marza e portainnesto devono coincidere nel cambio. Il taglio resta pulito, e l’unione resta salda e all’ombra finché il callo chiude la giuntura.",
      tools: ["Coltello affilato, pulito con alcol.", "Nastro da innesto, rafia o parafilm.", "Mastice per il legno aperto.", "Etichetta con la cultivar e la data."],
      steps: [
        ["Scegliere i partner", "La stessa specie, o parenti stretti, si unisce con più sicurezza di famiglie lontane."],
        ["Accostare il cambio", "Accostate la linea chiara sotto la corteccia della marza a quella del portainnesto, almeno da un lato."],
        ["Legare saldo", "Avvolgete dal basso in alto senza far scivolare le facce. La gemma resta libera."],
        ["Ombreggiare", "Il pieno sole e una copertura bagnata sulla ferita danneggiano prima che ci sia il callo."],
      ],
      aftercare: ["Togliere i germogli del portainnesto sotto l’unione.", "Togliere la legatura appena incide la corteccia.", "Non potare oltre finché l’unione non è salda."],
    },
  }[locale];
  return {
    id: "principles",
    kind: "principles",
    title,
    summary: copy.summary,
    detail: copy.detail,
    images: [],
    tools: copy.tools,
    steps: copy.steps.map(([stepTitle, text]) => ({ title: stepTitle, text })),
    aftercare: copy.aftercare,
    related: GRAFT_METHODS.slice(0, 4).map((method) => ({ id: method.id, kind: "method" as const, label: pick(method.name, locale) })),
  };
}

function score(query: string, fields: string[], aliases: string[], keywords: string[]) {
  const needle = fold(query).trim();
  if (!needle) return 0;
  let best = 0;
  for (const alias of aliases) {
    const value = fold(alias);
    if (value === needle) best = Math.max(best, 100);
    else if (needle.length > 2 && (value.includes(needle) || (value.length > 4 && needle.includes(value)))) best = Math.max(best, 72);
  }
  const words = needle.split(/\s+/).filter((word) => word.length > 2);
  for (const field of fields) {
    const value = fold(field);
    if (value === needle) best = Math.max(best, 100);
    else if (value.includes(needle)) best = Math.max(best, 58);
    else best = Math.max(best, words.filter((word) => value.includes(word)).length * 14);
  }
  const keyHits = keywords.filter((key) => {
    const value = fold(key);
    return needle.includes(value) || value.includes(needle);
  }).length;
  return Math.max(best, keyHits * 30);
}

export function searchGrafting(query: string, locale: Locale): GraftHit {
  const clean = query.trim();
  const ranked = [
    ...GRAFT_METHODS.map((method) => ({
      kind: "method" as const,
      id: method.id,
      score: score(clean, [pick(method.name, locale), pick(method.summary, locale), pick(method.plants, locale), pick(method.detail, locale)], method.aliases, method.keywords),
    })),
    ...GRAFT_TERMS.map((term) => ({
      kind: "term" as const,
      id: term.id,
      score: score(clean, [pick(term.term, locale), pick(term.short, locale), pick(term.summary, locale)], term.aliases, []),
    })),
  ].sort((a, b) => b.score - a.score);
  const best = ranked[0];
  if (!best || best.score < 24) return principles(clean, locale);
  const hit = best.kind === "method" ? hitFromMethod(GRAFT_METHODS.find((item) => item.id === best.id)!, locale) : hitFromTerm(GRAFT_TERMS.find((item) => item.id === best.id)!, locale);
  const extra = ranked.filter((item) => item.id !== best.id && item.score >= 24 && item.score >= best.score - 20).slice(0, 4);
  const seen = new Set(hit.related.map((item) => item.id));
  for (const item of extra) {
    if (seen.has(item.id)) continue;
    const label = item.kind === "method" ? pick(GRAFT_METHODS.find((method) => method.id === item.id)!.name, locale) : pick(GRAFT_TERMS.find((term) => term.id === item.id)!.term, locale);
    hit.related.push({ id: item.id, kind: item.kind, label });
  }
  return hit;
}

export function openGrafting(id: string, kind: "method" | "term", locale: Locale) {
  if (kind === "method") {
    const method = GRAFT_METHODS.find((item) => item.id === id);
    return method ? hitFromMethod(method, locale) : null;
  }
  const term = GRAFT_TERMS.find((item) => item.id === id);
  return term ? hitFromTerm(term, locale) : null;
}

export type GraftCard = { id: string; lead: string; accent: string; summary: string; image: string; fit: "cover" | "contain"; alt: string };

const FEATURED_METHODS = ["approach", "chip", "cleft", "veneer", "splice", "tbud", "v-graft", "whip-tongue"];

export function methodCards(locale: Locale, query: string): GraftCard[] {
  const needle = fold(query).trim();
  return FEATURED_METHODS.map((id) => GRAFT_METHODS.find((method) => method.id === id))
    .filter((method): method is GraftMethod => Boolean(method))
    .filter((method) => {
      if (!needle) return true;
      return score(needle, [pick(method.name, locale), pick(method.lead, locale), pick(method.accent, locale), pick(method.summary, locale), pick(method.plants, locale)], method.aliases, method.keywords) >= 24;
    })
    .map((method) => ({
    id: method.id,
    lead: pick(method.lead, locale),
    accent: pick(method.accent, locale),
    summary: pick(method.summary, locale),
    image: method.images[0].src,
    fit: method.images[0].fit,
    alt: pick(method.images[0].alt, locale),
  }));
}

export type GlossaryRow = { id: string; kind: "method" | "term"; label: string; short: string };

export function glossaryGroups(locale: Locale, query: string) {
  const needle = fold(query).trim();
  const rows: GlossaryRow[] = [
    ...GRAFT_METHODS.map((method) => ({ id: method.id, kind: "method" as const, label: pick(method.name, locale), short: pick(method.summary, locale), aliases: method.aliases, keywords: method.keywords, fields: [pick(method.name, locale), pick(method.summary, locale)] })),
    ...GRAFT_TERMS.map((term) => ({ id: term.id, kind: "term" as const, label: pick(term.term, locale), short: pick(term.short, locale), aliases: term.aliases, keywords: [] as string[], fields: [pick(term.term, locale), pick(term.short, locale), pick(term.summary, locale)] })),
  ]
    .filter((row) => !needle || score(needle, row.fields, row.aliases, row.keywords) >= 24)
    .map(({ id, kind, label, short }) => ({ id, kind, label, short }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));
  return ALPHABET.map((letter) => ({
    letter,
    rows: rows.filter((row) => {
      const folded = fold(row.label).replace(/[^a-z]/g, "");
      return folded.startsWith(letter.toLowerCase());
    }),
  }));
}
