/** Wissenschaftlicher Artname, wie ihn die Suche an GBIF gibt. Mindestens drei Buchstaben im Epitheton. */
export function binomialPrefix(query: string) {
  const tokens = query.trim().replace(/\s+/g, " ").split(" ");
  if (tokens.length < 2) return null;
  if (!/^[A-Za-z][A-Za-z-]{1,40}$/.test(tokens[0] ?? "")) return null;
  if (!/^[a-z][a-z-]{2,40}$/i.test(tokens[1] ?? "")) return null;
  const genus = `${(tokens[0] ?? "")[0]?.toUpperCase() ?? ""}${(tokens[0] ?? "").slice(1).toLowerCase()}`;
  const epithet = (tokens[1] ?? "").toLowerCase();
  return { genus, prefix: `${genus} ${epithet}` };
}
