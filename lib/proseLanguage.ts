const MARKERS: Record<string, RegExp> = {
  de: /\b(und|der|die|das|den|dem|des|mit|aus|für|oder|eine|einer|einem|ist|sind|nicht|von|im|auf|bei|wird|werden|sowie|nach|auch|nur|wenn|diese|dieser|keine|kein)\b|[äöüß]/gi,
  en: /\b(the|and|with|from|this|that|are|was|were|which|have|has|been|their|species|genus|plant|unknown)\b/gi,
  es: /\b(los|las|del|una|está|están|como|sobre|entre|también|especie|distribución|nativa|hojas|flores|frutos)\b|ñ|ción\b/gi,
  pt: /\b(não|uma|dos|das|está|são|espécie|também|folhas|flores|frutos)\b|ç|ã|õ/gi,
  fr: /\b(les|des|une|sont|dans|pour|avec|cette|aussi|espèce|feuilles|fleurs)\b/gi,
  it: /\b(gli|della|delle|una|sono|nella|questa|anche|specie|foglie|fiori)\b/gi,
};

function score(text: string, locale: string) {
  const pattern = MARKERS[locale];
  if (!pattern) return 0;
  return text.match(pattern)?.length ?? 0;
}

/** True when the text is in the selected language, or only a name, place label, or Latin taxon. */
export function matchesLocale(text: string, locale: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return false;
  const own = score(clean, locale);
  let bestOther = 0;
  for (const code of Object.keys(MARKERS)) {
    if (code === locale) continue;
    bestOther = Math.max(bestOther, score(clean, code));
  }
  if (bestOther >= 2 && bestOther > own) return false;
  return true;
}
