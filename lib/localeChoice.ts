export const LANG_KEY = "exotimap-lang";

const LOCALES = ["de", "en", "pt", "es", "fr", "it"] as const;
type Locale = (typeof LOCALES)[number];

function isLocale(value: string | null | undefined): value is Locale {
  return Boolean(value && (LOCALES as readonly string[]).includes(value));
}

/** Zeitzonen, die eine der sechs Sprachen nahelegen, wenn der Browser keine davon meldet. */
const ZONE_PREFIXES: readonly [string, Locale][] = [
  ["Europe/Berlin", "de"],
  ["Europe/Vienna", "de"],
  ["Europe/Zurich", "de"],
  ["Europe/Busingen", "de"],
  ["Europe/Lisbon", "pt"],
  ["Atlantic/Azores", "pt"],
  ["Atlantic/Madeira", "pt"],
  ["America/Sao_Paulo", "pt"],
  ["America/Fortaleza", "pt"],
  ["America/Recife", "pt"],
  ["America/Bahia", "pt"],
  ["America/Belem", "pt"],
  ["America/Manaus", "pt"],
  ["America/Cuiaba", "pt"],
  ["America/Campo_Grande", "pt"],
  ["America/Porto_Velho", "pt"],
  ["America/Boa_Vista", "pt"],
  ["America/Rio_Branco", "pt"],
  ["America/Noronha", "pt"],
  ["America/Santarem", "pt"],
  ["America/Maceio", "pt"],
  ["America/Araguaina", "pt"],
  ["Europe/Madrid", "es"],
  ["Atlantic/Canary", "es"],
  ["Africa/Ceuta", "es"],
  ["America/Mexico", "es"],
  ["America/Bogota", "es"],
  ["America/Lima", "es"],
  ["America/Santiago", "es"],
  ["America/Argentina", "es"],
  ["America/Montevideo", "es"],
  ["America/Caracas", "es"],
  ["America/La_Paz", "es"],
  ["America/Asuncion", "es"],
  ["America/Guayaquil", "es"],
  ["America/Havana", "es"],
  ["America/Panama", "es"],
  ["America/Costa_Rica", "es"],
  ["America/Guatemala", "es"],
  ["Europe/Paris", "fr"],
  ["Europe/Brussels", "fr"],
  ["Europe/Monaco", "fr"],
  ["Europe/Luxembourg", "fr"],
  ["Africa/Algiers", "fr"],
  ["Africa/Tunis", "fr"],
  ["America/Martinique", "fr"],
  ["America/Guadeloupe", "fr"],
  ["America/Cayenne", "fr"],
  ["Indian/Reunion", "fr"],
  ["Pacific/Tahiti", "fr"],
  ["Europe/Rome", "it"],
  ["Europe/San_Marino", "it"],
  ["Europe/Vatican", "it"],
  ["Europe/London", "en"],
  ["Europe/Dublin", "en"],
  ["America/New_York", "en"],
  ["America/Chicago", "en"],
  ["America/Denver", "en"],
  ["America/Los_Angeles", "en"],
  ["America/Toronto", "en"],
  ["America/Vancouver", "en"],
  ["Australia/Sydney", "en"],
  ["Australia/Melbourne", "en"],
  ["Pacific/Auckland", "en"],
];

export function localeFromTag(value: string | null | undefined): Locale | null {
  if (!value) return null;
  const code = value.trim().toLowerCase().replace(/_/g, "-").split("-")[0];
  return isLocale(code) ? code : null;
}

export function localeFromLanguages(languages: readonly string[]): Locale | null {
  for (const tag of languages) {
    const code = localeFromTag(tag);
    if (code) return code;
  }
  return null;
}

export function localeFromTimeZone(timeZone: string): Locale | null {
  if (!timeZone) return null;
  for (const [prefix, locale] of ZONE_PREFIXES) {
    if (timeZone === prefix || timeZone.startsWith(prefix)) return locale;
  }
  return null;
}

export function fallbackLocale(timeZone: string): Locale {
  return /Berlin|Vienna|Zurich|Busingen/.test(timeZone) ? "de" : "en";
}

export function resolveLocale(signals: {
  stored: string | null;
  query: string | null;
  languages: readonly string[];
  timeZone: string;
}): { locale: Locale; saved: boolean } {
  const stored = localeFromTag(signals.stored);
  if (stored) return { locale: stored, saved: true };
  const query = localeFromTag(signals.query);
  if (query) return { locale: query, saved: false };
  const spoken = localeFromLanguages(signals.languages);
  if (spoken) return { locale: spoken, saved: false };
  const zone = localeFromTimeZone(signals.timeZone);
  if (zone) return { locale: zone, saved: false };
  return { locale: fallbackLocale(signals.timeZone), saved: false };
}

export function readStoredLocale(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const local = window.localStorage.getItem(LANG_KEY);
    if (localeFromTag(local)) return local;
  } catch {
    // Privater Modus kann localStorage sperren.
  }
  const match = document.cookie.match(new RegExp(`(?:^|; )${LANG_KEY}=([^;]*)`));
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export function persistLocale(locale: Locale) {
  try {
    window.localStorage.setItem(LANG_KEY, locale);
  } catch {
    // Die Cookie-Kopie bleibt der Ersatz.
  }
  document.cookie = `${LANG_KEY}=${locale};path=/;max-age=31536000;SameSite=Lax`;
}

/** Läuft vor React und setzt documentElement.lang in derselben Reihenfolge wie resolveLocale. */
export function localeBootScript() {
  const zones = JSON.stringify(ZONE_PREFIXES);
  const supported = JSON.stringify(LOCALES);
  return `(function(){try{document.documentElement.dataset.theme="dark";var zones=${zones};var supported=${supported};function pick(v){if(!v)return"";var c=String(v).trim().toLowerCase().replace(/_/g,"-").split("-")[0];return supported.indexOf(c)>=0?c:"";}function stored(){try{var l=pick(localStorage.getItem("${LANG_KEY}"));if(l)return l;}catch(e){}var m=document.cookie.match(/(?:^|; )${LANG_KEY}=([^;]*)/);if(!m)return"";try{return pick(decodeURIComponent(m[1]));}catch(e){return pick(m[1]);}}var lang=stored()||pick(new URLSearchParams(location.search).get("lang"));if(!lang){var list=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||""];for(var i=0;i<list.length&&!lang;i++)lang=pick(list[i]);}var tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"";}catch(e){}if(!lang&&tz){for(var z=0;z<zones.length&&!lang;z++){if(tz===zones[z][0]||tz.indexOf(zones[z][0])===0)lang=zones[z][1];}}if(!lang)lang=/Berlin|Vienna|Zurich|Busingen/.test(tz)?"de":"en";document.documentElement.lang=lang;var block=function(e){e.preventDefault();};document.addEventListener("gesturestart",block,{passive:false});document.addEventListener("gesturechange",block,{passive:false});}catch(e){}})();`;
}
