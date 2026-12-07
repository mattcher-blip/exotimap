const SCAN_KEY = "exotimap.scanFocus";

/** Merkt einen Scanner-Treffer und benachrichtigt ein bereits offenes Kladogramm. */
export function requestScanFocus(name: string) {
  const clean = name.trim();
  if (!clean || typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SCAN_KEY, JSON.stringify({ name: clean }));
  } catch {
    // Die Seite liest den Namen sonst aus dem Ereignis.
  }
  window.dispatchEvent(new CustomEvent("exotimap-scan", { detail: { name: clean } }));
}

export function takeScanFocus() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SCAN_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(SCAN_KEY);
    const parsed = JSON.parse(raw) as { name?: string };
    return parsed.name?.trim() || null;
  } catch {
    return null;
  }
}

export function clearScanFocus() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SCAN_KEY);
  } catch {
    return;
  }
}
