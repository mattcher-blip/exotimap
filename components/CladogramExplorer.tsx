"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { usePathname } from "next/navigation";
import { MobileNav } from "@/components/MobileNav";
import { SiteHeader } from "@/components/SiteHeader";
import { usePrefs } from "@/components/Preferences";
import {
  attachFamilyCrown,
  attachResolvedSpecies,
  commonName,
  DENSE_FAMILY_SPECIES,
  familySpeciesCount,
  generaUnder,
  genusNamesUnder,
  genusProgress,
  graftCandidates,
  italicName,
  rememberGenus,
  resolveTaxonQuery,
  setGenusRemainder,
  speciesUnder,
  TAXA,
  taxonById,
  type CrownNode,
  type ResolvedSpecies,
  type UiLang,
} from "@/lib/cladogramData";
import { trackAction } from "@/lib/analytics";
import { binomialPrefix } from "@/lib/taxonResolve";
import { foldTaxonName, synonymHint } from "@/lib/taxonSynonyms";
import { exactVernacular, vernacularHint } from "@/lib/vernacularNames";
import { clearScanFocus } from "@/lib/scanFocus";
/* Scanner-Sprung zum Globus vorerst aus
import { takeScanFocus } from "@/lib/scanFocus";
*/
import { searchCladogram } from "@/lib/cladogramSearch";
import { generaMatchingNeedle, genusBadgeRest, hydrateGenusFully } from "@/lib/genusHydrate";
import { fill, type Dictionary } from "@/lib/i18n";
import { matchingIds, type PlantFilter } from "@/lib/plantFilter";
import {
  /* descendantIds, */
  /* displayName, */
  easeInOut,
  /* fadeIn, */
  introClock,
  isCollapsible,
  openingRide,
  /* labelPriority, */
  layoutTree,
  /* packPortraitRows, */
  /* PORTRAIT_BLEED_X, */
  /* PORTRAIT_BLEED_Y, */
  /* PORTRAIT_FOOTER, */
  /* PORTRAIT_SHELF_SIZE, */
  lineageOf,
  pointAlong,
  streetRoute,
  /* wantsLabel, */
  type CladogramModel,
  type Point,
} from "@/lib/cladogram-layout";
import { CladogramGuide, cladogramGuideHidden } from "@/components/CladogramGuide";
import { CladogramGlobe, type GlobeHandle } from "@/components/CladogramGlobe";
import { GenusShelf } from "@/components/GenusShelf";
import { TaxonPanel, type PanelTab } from "@/components/TaxonPanel";
import { PlantDetailModal /* TaxonPortrait */ } from "@/components/PlantDetailModal";
import { CladogramOverview } from "@/components/CladogramOverview";
import { familyColor /* lineColor, pointColor */ } from "@/lib/familyColor";

type CladogramView = "globe" | "tree";
const VIEW_KEY = "exotimap-cladogram-view";

type View = { x: number; y: number; k: number };

const START_FAMILY = "myrtaceae";
const MIN_K = 0.05;
const MAX_K = 48;
/** Zähler-Kreise bleiben im weiten Baumausschnitt aus und blenden erst beim Heranzoomen ein. */
/* const COUNTER_SCALE_IN = 1.15; */
/* const COUNTER_SCALE_FULL = 1.65; */
const INITIAL_VIEW: View = { x: 0, y: 0, k: 0.3 };

type ActiveRide = {
  targetId: string;
  points: { x: number; y: number }[];
  duration: number;
  follow: boolean;
  startK: number;
  endK: number;
};

function playStreet(
  ride: ActiveRide,
  isCurrent: () => boolean,
  size: () => { w: number; h: number },
  publish: (marker: { x: number; y: number; t: number }, view: View | null) => void,
  done: (follow: boolean) => void,
  setFrameId: (id: number) => void,
) {
  let startedAt = 0;
  const step = (now: number) => {
    if (!isCurrent()) return;
    if (startedAt === 0) startedAt = now;
    const raw = Math.min(1, (now - startedAt) / ride.duration);
    const t = raw < 0.5 ? 2 * raw * raw : 1 - ((-2 * raw + 2) ** 2) / 2;
    const pos = pointAlong(ride.points, t);
    if (ride.follow) {
      const box = size();
      const k = ride.startK + (ride.endK - ride.startK) * t;
      publish(
        { x: pos.x, y: pos.y, t },
        { k, x: box.w * 0.5 - pos.x * k, y: box.h * 0.62 - pos.y * k },
      );
    } else {
      publish({ x: pos.x, y: pos.y, t }, null);
    }
    if (raw < 1) setFrameId(requestAnimationFrame(step));
    else done(ride.follow);
  };
  setFrameId(requestAnimationFrame(step));
}

function animateView(
  from: View,
  target: View,
  commitFrame: (next: View) => void,
  setFrameId: (id: number) => void,
  ms = 340,
  onDone?: () => void,
) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    commitFrame(target);
    onDone?.();
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    const eased = 1 - (1 - t) ** 3;
    commitFrame({
      x: from.x + (target.x - from.x) * eased,
      y: from.y + (target.y - from.y) * eased,
      k: from.k + (target.k - from.k) * eased,
    });
    if (t < 1) setFrameId(requestAnimationFrame(step));
    else onDone?.();
  };
  setFrameId(requestAnimationFrame(step));
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function zoomAt(sx: number, sy: number, nextK: number, prev: View): View {
  const k = clamp(nextK, MIN_K, MAX_K);
  const wx = (sx - prev.x) / prev.k;
  const wy = (sy - prev.y) / prev.k;
  return { k, x: sx - wx * k, y: sy - wy * k };
}

function viewFit(model: CladogramModel, width: number, height: number): View {
  const padX = 36;
  const padTop = 24;
  const padBottom = 28;
  const worldW = Math.max(1, model.maxX - model.minX);
  const worldH = Math.max(1, model.maxY - model.minY);
  const fittedK = clamp(
    Math.min((width - padX * 2) / worldW, (height - padTop - padBottom) / worldH),
    MIN_K,
    MAX_K,
  );
  if (fittedK >= 0.28) {
    return {
      k: fittedK,
      x: (width - worldW * fittedK) / 2 - model.minX * fittedK,
      y: padTop - model.minY * fittedK,
    };
  }

  const root = model.nodes.find((node) => node.id === model.rootId);
  const k = clamp(Math.min(width / 680, height / 560), 0.5, 0.92);
  return {
    k,
    x: width * 0.5 - (root?.x ?? 0) * k,
    y: height * 0.8 - (root?.y ?? 0) * k,
  };
}

function viewFrame(model: CladogramModel, focusId: string, width: number, height: number): View {
  const framed = subtreeIds(model, focusId);
  const focus = model.nodes.find((node) => node.id === focusId);
  if (focus?.parentId) framed.add(focus.parentId);
  const nodes = model.nodes.filter((node) => framed.has(node.id));
  if (!focus || nodes.length === 0) return viewFit(model, width, height);
  const crown = nodes.filter((node) => node.y <= focus.y + 36);
  const band = crown.length > 0 ? crown : nodes;
  const minY = Math.min(...band.map((node) => node.y));
  const padTop = Math.max(36, height * 0.07);
  const padBottom = Math.max(88, height * 0.14);
  const worldH = Math.max(160, focus.y - minY);
  const fitY = (height - padTop - padBottom) / worldH;
  const k = clamp(Math.min(fitY * 0.64, 0.6), 0.2, 0.6);
  const anchorY = Math.max(padTop + 72, height - padBottom);
  return {
    k,
    x: width * 0.5 - focus.x * k,
    y: anchorY - focus.y * k,
  };
}

function subtreeIds(model: CladogramModel, focusId: string) {
  const children = new Map<string, string[]>();
  for (const node of model.nodes) {
    if (!node.parentId) continue;
    const list = children.get(node.parentId);
    if (list) list.push(node.id);
    else children.set(node.parentId, [node.id]);
  }
  const ids = new Set<string>([focusId]);
  const stack = [focusId];
  while (stack.length > 0) {
    const id = stack.pop();
    if (!id) continue;
    for (const child of children.get(id) ?? []) {
      if (ids.has(child)) continue;
      ids.add(child);
      stack.push(child);
    }
  }
  return ids;
}

function familyAncestor(id: string) {
  let current = taxonById(id);
  while (current) {
    if (current.rank === "family") return current.id;
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  return id;
}

type RideStation = { id: string; label: string; t: number };

function bannerStations(stations: { id: string; t: number }[], locale: UiLang): RideStation[] {
  const decorated = stations.map((station, index) => ({ ...station, taxon: taxonById(station.id), index }));
  const last = decorated.length - 1;
  let picked = decorated.filter((station, index) => {
    if (index === 0 || index === last) return true;
    const rank = station.taxon?.rank;
    return rank === "family" || rank === "genus" || rank === "subgenus" || rank === "section";
  });
  if (picked.length > 5) {
    picked = picked.filter(
      (station, index) =>
        index === 0 || index === picked.length - 1 || station.taxon?.rank === "family" || station.taxon?.rank === "genus",
    );
  }
  const unique: RideStation[] = [];
  for (const station of picked) {
    if (unique.some((item) => item.id === station.id)) continue;
    const label =
      station.index === 0 && station.taxon
        ? commonName(station.taxon, locale)
        : (station.taxon?.name ?? station.id);
    unique.push({ id: station.id, t: station.t, label });
  }
  return unique;
}

/* Globus/Baum-Umschalter vorerst aus
function ViewSwitch({
  mode,
  onChange,
  labels,
}: {
  mode: CladogramView;
  onChange: (mode: CladogramView) => void;
  labels: Dictionary["cladogram"];
}) {
  const items = [
    { id: "globe" as const, text: labels.globe },
    { id: "tree" as const, text: labels.tree },
  ];
  return (
    <div className="surface inline-flex max-w-full min-w-0 overflow-hidden rounded-full" role="group" aria-label={labels.viewMode}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={mode === item.id}
          onClick={() => onChange(item.id)}
          className={`inline-flex min-h-10 items-center gap-1 whitespace-nowrap px-2 text-xs font-semibold sm:min-h-11 sm:gap-1.5 sm:px-3 sm:text-sm ${
            mode === item.id ? "bg-forest text-paper" : "text-forest"
          }`}
        >
          {item.id === "globe" ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <ellipse cx="12" cy="12" rx="3.2" ry="8" fill="none" stroke="currentColor" strokeWidth="1.3" />
              <path d="M4 12h16M6.2 8h11.6M6.2 16h11.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path d="M12 20V8M12 14H7M12 10h5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="12" cy="6" r="1.6" fill="currentColor" />
              <circle cx="7" cy="14" r="1.6" fill="currentColor" />
              <circle cx="17" cy="10" r="1.6" fill="currentColor" />
            </svg>
          )}
          <span>{item.text}</span>
        </button>
      ))}
    </div>
  );
}
*/

function ZoomGroup({
  onOut,
  onIn,
  onReset,
  labels,
}: {
  onOut: () => void;
  onIn: () => void;
  onReset: () => void;
  labels: Dictionary["cladogram"];
}) {
  return (
    <div className="surface inline-flex shrink-0 overflow-hidden rounded-full">
      <button type="button" onClick={onOut} className="min-h-10 min-w-6 text-lg text-forest sm:min-h-11 sm:min-w-9" aria-label={labels.zoomOut}>
        −
      </button>
      <button
        type="button"
        onClick={onReset}
        className="min-h-10 border-x border-line px-1.5 text-xs font-semibold text-forest sm:min-h-11 sm:px-3 sm:text-sm"
        aria-label={labels.reset}
      >
        Reset
      </button>
      <button type="button" onClick={onIn} className="min-h-10 min-w-6 text-lg text-forest sm:min-h-11 sm:min-w-9" aria-label={labels.zoomIn}>
        +
      </button>
    </div>
  );
}

export function CladogramExplorer() {
  const { locale, t } = usePrefs();
  const frameRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<View>(INITIAL_VIEW);
  const sizeRef = useRef({ w: 0, h: 0 });
  const animRef = useRef(0);
  const rideFrame = useRef(0);
  const rideRef = useRef<ActiveRide | null>(null);
  const pendingRide = useRef<string | null>(null);
  const didInit = useRef(false);
  const treeAdjusted = useRef(false);
  const frameState = useRef({ model: null as CladogramModel | null, focusId: START_FAMILY });
  const globeRef = useRef<GlobeHandle>(null);
  const [globeTarget, setGlobeTarget] = useState<string | null>(null);
  const modeRef = useRef<CladogramView>("globe");
  /* Scanner-Sprung zum Globus vorerst aus
  const focusIdRef = useRef(START_FAMILY);
  const scanTargetRef = useRef<string | null>(null);
  */
  const globeRiding = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ dist: number; cx: number; cy: number } | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    lastX: number;
    lastY: number;
    originX: number;
    originY: number;
    pointerType: string;
    dist: number;
    moved: boolean;
    nodeId?: string;
    portraitId?: string;
  } | null>(null);
  const lastTap = useRef<{ id: string; at: number } | null>(null);
  const pendingFocus = useRef<string | null>(null);
  const keepSearchFrame = useRef(false);
  const rideOnTree = useRef(false);
  const enteredTree = useRef(false);
  const introRunning = useRef(false);
  const guideSettled = useRef(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const revealGuide = useCallback(() => {
    if (guideSettled.current) return;
    guideSettled.current = true;
    if (cladogramGuideHidden()) return;
    setGuideOpen(true);
  }, []);
  const introPoints = useRef<Point[] | null>(null);
  const introOrangeRef = useRef(0);
  const [introOrange, setIntroOrange] = useState(0);
  const streetIdRef = useRef<string | null>(null);
  const shelfFromSearch = useRef(false);
  const crownRef = useRef<Promise<CrownNode[]>>(Promise.resolve([]));

  const [view, setView] = useState<View>(INITIAL_VIEW);
  const [ready, setReady] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState(START_FAMILY);
  const [loadingFamily, setLoadingFamily] = useState<string | null>(null);
  const [loadStep, setLoadStep] = useState(0);
  const [familyOpen, setFamilyOpen] = useState(false);
  const [familyFilter, setFamilyFilter] = useState("");
  const familyFilterRef = useRef<HTMLInputElement>(null);
  const [searchNotice, setSearchNotice] = useState<string | null>(null);
  const familyListRef = useRef<HTMLDivElement>(null);
  const familyPress = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [tab, setTab] = useState<PanelTab>("overview");
  const [query, setQuery] = useState("");
  const [liveHits, setLiveHits] = useState<ResolvedSpecies[]>([]);
  const [liveQuery, setLiveQuery] = useState("");
  const [catalogVersion, setCatalogVersion] = useState(0);
  const bumpCatalog = useCallback(() => setCatalogVersion((version) => version + 1), []);
  const [shelfGenus, setShelfGenus] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeHit, setActiveHit] = useState(0);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const [streetId, setStreetId] = useState<string | null>(null);
  streetIdRef.current = streetId;
  const [searchHitId, setSearchHitId] = useState<string | null>(null);
  const [graftMode, setGraftMode] = useState(false);
  const [plantFilter, setPlantFilter] = useState<PlantFilter>("all");
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [graftNotice, setGraftNotice] = useState(false);
  const [mode, setMode] = useState<CladogramView>("globe");
  const [modeReady, setModeReady] = useState(false);
  modeRef.current = mode;
  /* focusIdRef.current = focusId; */
  const [stations, setStations] = useState<RideStation[]>([]);
  const [marker, setMarker] = useState<{ x: number; y: number; t: number } | null>(null);

  useEffect(() => {
    /* Gespeicherte Baumansicht vorerst aus
    const stored = window.localStorage.getItem(VIEW_KEY);
    if (stored === "tree") {
      enteredTree.current = true;
      setMode("tree");
    } else if (stored === "globe") setMode("globe");
    */
    setModeReady(true);
  }, []);

  useEffect(() => {
    if (!modeReady) return;
    window.localStorage.setItem(VIEW_KEY, mode);
  }, [mode, modeReady]);

  // Deep link from the plant scanner: /kladogramm?taxon=<scientific name>
  const deepLinked = useRef(false);
  useEffect(() => {
    if (!modeReady || deepLinked.current) return;
    deepLinked.current = true;
    const name = new URLSearchParams(window.location.search).get("taxon")?.trim();
    if (!name) return;
    const match = resolveTaxonQuery(name);
    if (match.exact && match.taxon) {
      const note = taxonSearchNote(name, match.taxon.name);
      if (note) setQuery(name);
      chooseHit(match.taxon.id, note);
      return;
    }
    const spoken = exactVernacular(name);
    const spokenPrefix = spoken ? binomialPrefix(spoken.taxon) : null;
    if (spoken && spokenPrefix) {
      setQuery(name);
      void loadResolved(spokenPrefix.prefix).then((hit) => {
        if (!hit) return;
        const sentence = fill(t.cladogram.vernacularHit, { query: spoken.name, name: hit.name });
        if (commitResolved(hit, true)) setSearchNotice(sentence);
        else setSearchNotice((current) => [sentence, current].filter(Boolean).join(" "));
      });
      return;
    }
    const prefix = binomialPrefix(name);
    if (prefix) {
      void loadResolved(prefix.prefix).then((hit) => {
        if (hit) commitResolved(hit);
      });
      return;
    }
    if (match.taxon) chooseHit(match.taxon.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modeReady]);

  /* Automatischer Sprung und Pulsieren nach einem Scan vorerst aus
  useEffect(() => {
    if (!modeReady) return;
    const onScan = (event: Event) => {
      const name = (event as CustomEvent<{ name?: string }>).detail?.name?.trim();
      if (!name) return;
      clearScanFocus();
      void focusScannedName(name);
    };
    window.addEventListener("exotimap-scan", onScan);
    const pending = takeScanFocus();
    if (pending) void focusScannedName(pending);
    return () => window.removeEventListener("exotimap-scan", onScan);
  }, [modeReady, locale]);
  */

  const model = useMemo(
    () => layoutTree(collapsed, focusId, mode === "tree" ? { leaf: 0.5, crown: 1.38, time: 1.22 } : undefined),
    [collapsed, focusId, catalogVersion, mode],
  );
  const graftAnchor = searchHitId && streetId === searchHitId ? searchHitId : null;
  const filterIds = useMemo(() => matchingIds(plantFilter), [plantFilter, catalogVersion]);
  const graftIds = useMemo(() => {
    if (!graftMode || !graftAnchor) return new Set<string>();
    const present = new Set(model.nodes.filter((node) => !node.remainder).map((node) => node.id));
    return new Set(graftCandidates(graftAnchor).filter((id) => present.has(id)));
  }, [graftAnchor, graftMode, model.nodes]);
  useEffect(() => {
    setGraftMode(false);
    setGraftNotice(false);
  }, [searchHitId]);
  useEffect(() => {
    if (!graftMode || !graftAnchor || graftIds.size > 0) {
      setGraftNotice(false);
      return;
    }
    setGraftNotice(true);
    const timer = window.setTimeout(() => {
      setGraftNotice(false);
      setGraftMode(false);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [graftMode, graftAnchor, graftIds.size]);
  const families = useMemo(
    () => TAXA.filter((taxon) => taxon.rank === "family").sort((left, right) => left.name.localeCompare(right.name, "en")),
    [],
  );
  const visibleFamilies = useMemo(() => {
    const needle = familyFilter.trim().toLowerCase();
    if (!needle) return families;
    return families.filter((family) => family.name.toLowerCase().includes(needle));
  }, [families, familyFilter]);
  const modelIndex = useMemo(() => new Map(model.nodes.map((node) => [node.id, node])), [model]);
  frameState.current = { model, focusId };

  const results = useMemo(() => searchCladogram(query, locale), [query, locale, catalogVersion]);
  const spokenTarget = exactVernacular(query);
  const spokenLocal = spokenTarget ? resolveTaxonQuery(spokenTarget.taxon) : null;
  const spokenIsLocal = Boolean(
    spokenLocal?.exact &&
      spokenLocal.taxon &&
      foldTaxonName(spokenLocal.taxon.name) === foldTaxonName(spokenTarget?.taxon ?? ""),
  );
  const lookup = binomialPrefix(query) ?? (spokenTarget && !spokenIsLocal ? binomialPrefix(spokenTarget.taxon) : null);
  const liveVisible = useMemo(() => {
    if (!lookup) return [];
    const known = new Set(results.map((hit) => hit.taxon.name.toLowerCase()));
    return liveHits.filter(
      (hit) => hit.name.toLowerCase().startsWith(lookup.prefix.toLowerCase()) && !known.has(hit.name.toLowerCase()),
    );
  }, [liveHits, lookup, results]);
  const waitingLookup = Boolean(lookup) && !resolveTaxonQuery(query).exact && liveQuery !== lookup?.prefix;

  useEffect(() => {
    const spoken = exactVernacular(query);
    const spokenLocal = spoken ? resolveTaxonQuery(spoken.taxon) : null;
    const spokenIsLocal = Boolean(
      spokenLocal?.exact &&
        spokenLocal.taxon &&
        foldTaxonName(spokenLocal.taxon.name) === foldTaxonName(spoken?.taxon ?? ""),
    );
    const prefix = binomialPrefix(query) ?? (spoken && !spokenIsLocal ? binomialPrefix(spoken.taxon) : null);
    if (!prefix || resolveTaxonQuery(query).exact) {
      setLiveHits([]);
      setLiveQuery(prefix?.prefix ?? "");
      return;
    }
    const wanted = prefix.prefix;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/taxon-resolve?q=${encodeURIComponent(wanted)}`, { signal: controller.signal });
        const data = (await response.json()) as { hits?: ResolvedSpecies[] };
        if (controller.signal.aborted) return;
        setLiveHits(data.hits ?? []);
        setLiveQuery(wanted);
      } catch {
        if (controller.signal.aborted) return;
        setLiveHits([]);
        setLiveQuery(wanted);
      }
    }, 280);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  // Pull every accepted species behind genus counter/cluster nodes into the
  // live catalog so overview + search hits for “Plinia” (etc.) are complete.
  useEffect(() => {
    const needle = foldTaxonName(query);
    if (needle.length < 3) return;
    const genera = generaMatchingNeedle(needle);
    if (genera.length === 0) return;
    let alive = true;
    void (async () => {
      for (const genusId of genera.slice(0, 4)) {
        await hydrateGenusFully(genusId);
        setGenusRemainder(genusId, genusBadgeRest(genusId));
      }
      if (alive) bumpCatalog();
    })().catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [query, bumpCatalog]);

  function commit(next: View) {
    viewRef.current = next;
    setView(next);
  }

  function cancelAnim(settleIntro = true) {
    const opening = introRunning.current;
    introRunning.current = false;
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = 0;
    }
    if (introPoints.current || introOrangeRef.current > 0) {
      introPoints.current = null;
      introOrangeRef.current = 0;
      setIntroOrange(0);
    }
    if (opening && settleIntro) revealGuide();
  }

  function animateTo(target: View, ms = 340, onDone?: () => void) {
    cancelAnim();
    animateView(viewRef.current, target, commit, (id) => {
      animRef.current = id;
    }, ms, onDone);
  }

  function playOpening(layout: CladogramModel, familyId: string, w: number, h: number) {
    const end = viewFrame(layout, familyId, w, h);
    const points = openingRide(layout, familyId);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (points.length < 2 || reduced) {
      introRunning.current = false;
      treeAdjusted.current = false;
      introPoints.current = null;
      introOrangeRef.current = 0;
      setIntroOrange(0);
      commit(end);
      revealGuide();
      return;
    }
    cancelAnim(false);
    introRunning.current = true;
    treeAdjusted.current = true;
    introPoints.current = points;
    introOrangeRef.current = 0;
    const tip = points[0];
    const familyPoint = points[points.length - 1];
    const startK = clamp(Math.max(end.k * 2.2, 1.15), 1.05, 1.7);
    const frameOf = (point: Point, k: number) => ({ k, x: w * 0.58 - point.x * k, y: h * 0.22 - point.y * k });
    const familyClose = frameOf(familyPoint, startK);
    const started = performance.now();
    let heldFamily = false;
    const paintOrange = (opacity: number) => {
      if (Math.abs(opacity - introOrangeRef.current) < 0.012) return;
      introOrangeRef.current = opacity;
      setIntroOrange(opacity);
    };
    const place = (clock: ReturnType<typeof introClock>) => {
      paintOrange(clock.orange);
      if (clock.phase === 2) {
        heldFamily = false;
        commit(frameOf(pointAlong(points, easeInOut(clock.ride)), startK));
      } else if (clock.phase === 3) {
        if (!heldFamily) {
          heldFamily = true;
          commit(familyClose);
        }
      } else if (clock.phase === 4) {
        const blend = easeInOut(clock.settle);
        commit({
          k: familyClose.k + (end.k - familyClose.k) * blend,
          x: familyClose.x + (end.x - familyClose.x) * blend,
          y: familyClose.y + (end.y - familyClose.y) * blend,
        });
      } else {
        commit(frameOf(tip, startK));
      }
    };
    const step = (now: number) => {
      if (!introRunning.current) return;
      const clock = introClock(now - started);
      place(clock);
      if (!clock.done) animRef.current = requestAnimationFrame(step);
      else {
        introRunning.current = false;
        treeAdjusted.current = false;
        introPoints.current = null;
        paintOrange(0);
        animRef.current = 0;
        commit(end);
        revealGuide();
      }
    };
    place(introClock(0));
    animRef.current = requestAnimationFrame(step);
  }

  function localPoint(clientX: number, clientY: number) {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return { x: clientX, y: clientY };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  /* Scanner-Puls öffnete das Modal und blendete den Ring aus
  function openScanDetail(id: string) {
    if (scanTargetRef.current === id) {
      scanTargetRef.current = null;
      streetIdRef.current = null;
      setStreetId(null);
      setSearchHitId(null);
    }
    setDetailId(id);
  }
  */

  function focusNode(id: string, nextTab: PanelTab = "overview") {
    const record = taxonById(id);
    if (record?.remainder && record.parentId) {
      shelfFromSearch.current = false;
      setShelfGenus(record.parentId);
      return;
    }
    pendingRide.current = null;
    cancelRide();
    setSelected(null);
    setDetailId(id);
    setStreetId(id);
    setSearchHitId(null);
    setGraftMode(false);
    setTab(nextTab);
    setQuery("");
    setSearchOpen(false);
    setActiveHit(0);
    if (openAncestors(id, "focus")) return;
    if (modeRef.current === "globe") {
      globeRef.current?.lookAt(id, "near");
      return;
    }
    frameNode(id);
  }

  function toggleBranch(id: string) {
    if (rideRef.current || globeRiding.current) cancelRide();
    const closing = !collapsed.has(id);
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (closing) next.add(id);
      else next.delete(id);
      return next;
    });
    if (closing && streetId && streetId !== id && lineageOf(streetId).some((node) => node.id === id)) {
      setStreetId(id);
    }
    pendingFocus.current = id;
  }

  useEffect(() => {
    if (mode !== "tree") return;
    const frame = frameRef.current;
    if (!frame) return;
    let active = true;

    const measure = () => {
      const rect = frame.getBoundingClientRect();
      sizeRef.current = { w: rect.width, h: rect.height };
      if (rect.width <= 0 || rect.height <= 0) return;
      const current = frameState.current;
      if (!current.model) return;
      if (!active) return;
      didInit.current = true;
      setReady(true);
      if (treeAdjusted.current || rideRef.current || introRunning.current) return;
      if (enteredTree.current && !streetIdRef.current && !pendingRide.current) {
        enteredTree.current = false;
        playOpening(current.model, current.focusId, rect.width, rect.height);
        return;
      }
      commit(viewFrame(current.model, current.focusId, rect.width, rect.height));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (rideRef.current) rideRef.current.follow = false;
      treeAdjusted.current = true;
      cancelAnim();
      const rect = frame.getBoundingClientRect();
      const sx = event.clientX - rect.left;
      const sy = event.clientY - rect.top;
      const dy = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      const factor = Math.exp(-dy * 0.0014);
      const next = zoomAt(sx, sy, viewRef.current.k * factor, viewRef.current);
      viewRef.current = next;
      setView(next);
    };

    frame.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      active = false;
      observer.disconnect();
      frame.removeEventListener("wheel", onWheel);
      cancelAnim();
      if (rideFrame.current) cancelAnimationFrame(rideFrame.current);
    };
  }, [mode]);

  function zoomBy(factor: number) {
    if (modeRef.current === "globe") {
      globeRef.current?.zoomBy(factor);
      return;
    }
    const { w, h } = sizeRef.current;
    if (w === 0 || h === 0) return;
    if (rideRef.current) rideRef.current.follow = false;
    treeAdjusted.current = true;
    const current = viewRef.current;
    animateTo(zoomAt(w / 2, h / 2, current.k * factor, current));
  }

  function resetView() {
    releaseFocus(true);
  }

  function frameNode(id: string) {
    const node = modelIndex.get(id);
    const { w, h } = sizeRef.current;
    if (!node || w === 0 || h === 0) return;
    const k = clamp(w < 640 ? 2.6 : 3.8, MIN_K, MAX_K);
    const reserveX = w >= 640 ? 220 : 0;
    animateTo({
      k,
      x: (w - reserveX) * 0.5 - node.x * k,
      y: h * 0.46 - node.y * k,
    });
  }

  function openAncestors(id: string, pending: "focus" | "ride") {
    const next = new Set(collapsed);
    let changed = false;
    for (const node of lineageOf(id)) {
      if (node.id !== id && next.delete(node.id)) changed = true;
    }
    if (changed) {
      if (pending === "ride") pendingRide.current = id;
      else pendingFocus.current = id;
      setCollapsed(next);
    }
    return changed;
  }

  function stopRideLoop() {
    if (rideFrame.current) cancelAnimationFrame(rideFrame.current);
    rideFrame.current = 0;
  }

  function cancelRide() {
    keepSearchFrame.current = false;
    rideRef.current = null;
    pendingRide.current = null;
    streetIdRef.current = null;
    globeRiding.current = false;
    globeRef.current?.stop();
    stopRideLoop();
    setMarker(null);
    setStreetId(null);
    setStations([]);
  }

  function arrive(id: string, follow: boolean) {
    if (streetIdRef.current !== id) return;
    keepSearchFrame.current = false;
    rideRef.current = null;
    globeRiding.current = false;
    stopRideLoop();
    setMarker(null);
    setStreetId(id);
    setSelected(null);
    setTab("overview");
    if (!follow || modeRef.current === "globe") return;
    frameNode(id);
  }

  function launchRide(id: string) {
    streetIdRef.current = id;
    treeAdjusted.current = true;
    const route = streetRoute(model, id);
    const nextStations = bannerStations(route.stations, locale);
    setStations(nextStations);
    setSearchHitId(id);
    setGraftMode(false);
    setStreetId(id);
    setSelected(null);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || route.points.length < 2) {
      arrive(id, true);
      return;
    }
    stopRideLoop();
    cancelAnim();
    const { w } = sizeRef.current;
    const startK = viewRef.current.k;
    const ride: ActiveRide = {
      targetId: id,
      points: route.points,
      duration: Math.min(6400, Math.max(3200, route.points.length * 14)),
      follow: true,
      startK,
      endK: clamp(Math.max(startK, w < 640 ? 1.05 : 1.2), MIN_K, MAX_K),
    };
    rideRef.current = ride;
    playStreet(
      ride,
      () => rideRef.current === ride,
      () => sizeRef.current,
      (markerPoint, nextView) => {
        setMarker(markerPoint);
        if (nextView) {
          viewRef.current = nextView;
          setView(nextView);
        }
      },
      (follow) => arrive(id, follow),
      (frameId) => {
        rideFrame.current = frameId;
      },
    );
  }

  function launchGlobeRide(id: string) {
    streetIdRef.current = id;
    const route = streetRoute(model, id);
    globeRiding.current = true;
    setStations(bannerStations(route.stations, locale));
    setSearchHitId(id);
    setGraftMode(false);
    setStreetId(id);
    setSelected(null);
    globeRef.current?.play(id);
  }

  function restoreOpeningView(camera = true) {
    cancelRide();
    setSearchHitId(null);
    setGraftMode(false);
    setGraftNotice(false);
    setSelected(null);
    setDetailId(null);
    setShelfGenus(null);
    setSearchNotice(null);
    setSearchOpen(false);
    shelfFromSearch.current = false;
    if (!camera) return;
    if (modeRef.current === "globe") {
      globeRef.current?.reset();
      return;
    }
    const { w, h } = sizeRef.current;
    if (w <= 0 || h <= 0) return;
    treeAdjusted.current = true;
    animateTo(viewFrame(model, focusId, w, h), 900, () => {
      treeAdjusted.current = false;
    });
  }

  function clearSearch(camera = true) {
    setQuery("");
    setLiveHits([]);
    setActiveHit(0);
    restoreOpeningView(camera);
  }

  function stripTaxonParam() {
    const url = new URL(window.location.href);
    if (!url.pathname.startsWith("/kladogramm") || !url.searchParams.has("taxon")) return;
    url.searchParams.delete("taxon");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function releaseFocus(camera = true) {
    clearSearch(camera);
    clearScanFocus();
    stripTaxonParam();
  }

  const pathname = usePathname();
  const leftForHome = useRef(false);
  const clearForHome = useRef<() => void>(() => {});
  clearForHome.current = () => {
    flushSync(() => {
      releaseFocus(false);
      setOverviewOpen(false);
    });
    globeRef.current?.reset(true);
  };
  useEffect(() => {
    const isHome = (href: string) => {
      try {
        return new URL(href, window.location.href).pathname === "/";
      } catch {
        return false;
      }
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      const href = anchor?.getAttribute("href");
      if (!href || !isHome(href)) return;
      leftForHome.current = true;
      clearForHome.current();
    };
    const onNavigate = (event: Event) => {
      const destination = (event as Event & { destination?: { url?: string } }).destination?.url;
      if (!destination || !isHome(destination)) return;
      leftForHome.current = true;
      clearForHome.current();
    };
    document.addEventListener("click", onClick, true);
    const navigation = (window as Window & { navigation?: EventTarget }).navigation;
    navigation?.addEventListener("navigate", onNavigate);
    return () => {
      document.removeEventListener("click", onClick, true);
      navigation?.removeEventListener("navigate", onNavigate);
    };
  }, []);
  useEffect(() => {
    if (pathname !== "/") return;
    if (leftForHome.current) return;
    leftForHome.current = true;
    releaseFocus(false);
    setOverviewOpen(false);
    // Der Explorer bleibt beim Seitenwechsel eingehängt. Der Effekt räumt nur auf der Startseite auf.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  /* Umschalten auf die Baumansicht vorerst aus
  function changeMode(next: CladogramView) {
    if (next === modeRef.current) return;
    const target = streetId ?? selected;
    const taxon = target ? taxonById(target) : undefined;
    const rideTo = next === "tree" && Boolean(target && taxon && taxon.rank !== "family");
    cancelRide();
    if (rideTo && target) {
      pendingRide.current = target;
      rideOnTree.current = true;
      setStreetId(target);
      setMode(next);
      return;
    }
    if (next === "tree") enteredTree.current = true;
    if (target) setStreetId(target);
    setGlobeTarget(next === "globe" ? target ?? focusId : null);
    setMode(next);
  }
  */

  function startRide(id: string) {
    rideRef.current = null;
    stopRideLoop();
    globeRef.current?.stop();
    setMarker(null);
    setSearchOpen(false);
    setSelected(null);
    setDetailId(null);
    setTab("overview");
    if (openAncestors(id, "ride")) return;
    if (modeRef.current === "globe") launchGlobeRide(id);
    else launchRide(id);
  }

  function playFamilyIntro(id: string) {
    if (modeRef.current === "globe") {
      globeRef.current?.intro(id);
      return;
    }
    const { w, h } = sizeRef.current;
    if (w > 0 && h > 0) playOpening(model, id, w, h);
  }

  function stageFamily(id: string) {
    keepSearchFrame.current = false;
    pendingRide.current = null;
    cancelRide();
    setStreetId(null);
    setSearchHitId(null);
    setGraftMode(false);
    setSelected(null);
    setDetailId(null);
    setTab("overview");
    if (id === focusId && !loadingFamily) {
      playFamilyIntro(id);
      return;
    }
    if (modeRef.current === "globe") setGlobeTarget(id);
    const family = taxonById(id);
    if (family && familySpeciesCount(id) < DENSE_FAMILY_SPECIES) {
      const prefer = genusNamesUnder(id).slice(0, 12).join(",");
      crownRef.current = fetch(`/api/family-crown?family=${encodeURIComponent(family.name)}&prefer=${encodeURIComponent(prefer)}`)
        .then((response) => (response.ok ? response.json() : { nodes: [] }))
        .then((data: { nodes?: CrownNode[] }) => data.nodes ?? [])
        .catch(() => []);
    } else {
      crownRef.current = Promise.resolve([]);
    }
    setLoadStep(0);
    setLoadingFamily(id);
  }

  function selectFamily(id: string) {
    trackAction("cladogram_filter_family", {
      target: id.slice(0, 80),
      path: "/kladogramm",
    });
    setFamilyOpen(false);
    setSearchNotice(null);
    setQuery("");
    setSearchOpen(false);
    stageFamily(id);
  }

  function chooseHit(id: string, notice: string | null = null) {
    const taxon = taxonById(id);
    trackAction("cladogram_hit", {
      target: (taxon?.name || id).slice(0, 80),
      path: "/kladogramm",
    });
    setSearchNotice(notice);
    setSearchOpen(false);
    const nextFocus = familyAncestor(id);
    if (nextFocus !== focusId) {
      setCollapsed(new Set());
      stageFamily(nextFocus);
      pendingRide.current = id;
      return;
    }
    startRide(id);
  }

  /* Automatischer Scanner-Sprung, Hinweis und Pulsieren vorerst aus
  function focusOnGlobe(id: string, notice: string | null) {
    scanTargetRef.current = id;
    const switching = modeRef.current !== "globe";
    modeRef.current = "globe";
    if (switching) setMode("globe");
    setSearchNotice(notice);
    setSearchOpen(false);
    setQuery("");
    const nextFocus = familyAncestor(id);
    if (nextFocus !== focusIdRef.current) {
      setCollapsed(new Set());
      stageFamily(nextFocus);
      pendingRide.current = id;
      return;
    }
    if (switching || !globeRef.current) {
      pendingRide.current = id;
      return;
    }
    startRide(id);
  }

  function placedScan(query: string, taxonName: string) {
    const note = taxonSearchNote(query, taxonName);
    return note ?? fill(t.cladogram.scanPlaced, { query, name: taxonName });
  }

  function sameFoldedName(left: string | undefined, right: string) {
    return Boolean(left) && foldTaxonName(left ?? "") === foldTaxonName(right);
  }

  async function focusScannedName(raw: string) {
    const clean = raw.trim();
    if (!clean) return;
    const spoken = exactVernacular(clean);
    const scientific = spoken?.taxon ?? clean;
    const direct = resolveTaxonQuery(scientific);
    if (direct.exact && direct.taxon) {
      const note = taxonSearchNote(clean, direct.taxon.name) ?? fill(t.cladogram.scanFound, { name: direct.taxon.name });
      focusOnGlobe(direct.taxon.id, note);
      return;
    }
    const genusToken = scientific.split(/\s+/)[0] ?? "";
    if (genusToken && !sameFoldedName(genusToken, scientific)) {
      const genus = resolveTaxonQuery(genusToken);
      if (
        genus.exact &&
        genus.taxon &&
        sameFoldedName(genus.taxon.name, genusToken) &&
        (genus.taxon.rank === "genus" || genus.taxon.rank === "family")
      ) {
        focusOnGlobe(genus.taxon.id, placedScan(clean, genus.taxon.name));
        return;
      }
    }
    const prefix = binomialPrefix(scientific);
    if (!prefix) {
      setSearchNotice(fill(t.cladogram.scanFound, { name: clean }));
      return;
    }
    try {
      const hit = await loadResolved(prefix.prefix);
      if (!hit) {
        setSearchNotice(t.cladogram.noHit);
        return;
      }
      const genusNode = resolveTaxonQuery(hit.genus);
      if (genusNode.exact && genusNode.taxon && sameFoldedName(genusNode.taxon.name, hit.genus) && genusNode.taxon.rank === "genus") {
        focusOnGlobe(genusNode.taxon.id, placedScan(clean, genusNode.taxon.name));
        return;
      }
      const familyNode = resolveTaxonQuery(hit.family);
      if (familyNode.exact && familyNode.taxon && familyNode.taxon.rank === "family" && sameFoldedName(familyNode.taxon.name, hit.family)) {
        focusOnGlobe(familyNode.taxon.id, placedScan(clean, familyNode.taxon.name));
        return;
      }
      setSearchNotice(fill(t.cladogram.missingFamily, { name: hit.family }));
    } catch {
      setSearchNotice(t.cladogram.noHit);
    }
  }
  */

  function revealResolved(id: string) {
    const taxon = taxonById(id);
    if (taxon?.shelf) {
      let current = taxon;
      while (current.parentId) {
        const parent = taxonById(current.parentId);
        if (!parent) break;
        if (parent.rank === "genus") {
          shelfFromSearch.current = true;
          setShelfGenus(parent.id);
          break;
        }
        current = parent;
      }
      setSearchNotice(null);
      setSearchOpen(false);
      setQuery(taxon.name);
      return;
    }
    const next = new Set(collapsed);
    let opened = false;
    for (const node of lineageOf(id)) {
      if (node.id !== id && next.delete(node.id)) opened = true;
    }
    setCatalogVersion((version) => version + 1);
    setSearchNotice(null);
    setSearchOpen(false);
    setSelected(null);
    setDetailId(null);
    if (opened) setCollapsed(next);
    const nextFocus = familyAncestor(id);
    if (nextFocus !== focusId) {
      setCollapsed(next);
      stageFamily(nextFocus);
      pendingRide.current = id;
      return;
    }
    keepSearchFrame.current = true;
    pendingRide.current = id;
  }

  function taxonSearchNote(raw: string, taxonName: string) {
    const link = synonymHint(raw, taxonName);
    if (link) return fill(t.cladogram.synonymHit, { query: link.synonym, name: taxonName });
    const spoken = vernacularHint(raw, taxonName);
    if (spoken) return fill(t.cladogram.vernacularHit, { query: spoken.name, name: taxonName });
    return null;
  }

  function commitResolved(hit: ResolvedSpecies, keepQuery = false) {
    const placed = attachResolvedSpecies(hit);
    if ("missingFamily" in placed) {
      setSearchNotice(fill(t.cladogram.missingFamily, { name: placed.missingFamily }));
      setSearchOpen(true);
      return false;
    }
    if (!keepQuery) setQuery(hit.name);
    revealResolved(placed.id);
    return true;
  }

  async function loadResolved(name: string) {
    const ready = liveHits.find((hit) => hit.name.toLowerCase() === name.toLowerCase() && hit.parents);
    if (ready) return ready;
    const response = await fetch(`/api/taxon-resolve?q=${encodeURIComponent(name)}&detail=1`);
    if (!response.ok) return null;
    const data = (await response.json()) as { hits?: ResolvedSpecies[] };
    return data.hits?.find((hit) => hit.name.toLowerCase() === name.toLowerCase()) ?? null;
  }

  async function commitLive(hit: ResolvedSpecies, note: string | null = null) {
    setSearchOpen(false);
    try {
      const full = hit.parents ? hit : await loadResolved(hit.name);
      if (!full) {
        setSearchNotice(t.cladogram.noHit);
        setSearchOpen(true);
        return;
      }
      const placed = commitResolved(full, Boolean(note));
      if (note) setSearchNotice((current) => (placed ? note : [note, current].filter(Boolean).join(" ")));
    } catch {
      setSearchNotice(t.cladogram.noHit);
      setSearchOpen(true);
    }
  }

  async function runSearch() {
    const clean = query.trim();
    if (!clean) return;
    trackAction("cladogram_search", {
      target: clean.slice(0, 80),
      path: "/kladogramm",
      meta: { chars: clean.length },
    });
    const local = searchCladogram(clean, locale);
    if (local.length > 0) {
      const hit = local[Math.max(0, Math.min(activeHit, local.length - 1))];
      const note = hit.matched
        ? fill(t.cladogram.vernacularHit, { query: hit.matched, name: hit.taxon.name })
        : taxonSearchNote(clean, hit.taxon.name);
      chooseHit(hit.taxon.id, note);
      return;
    }
    const match = resolveTaxonQuery(clean);
    if (match.exact && match.taxon) {
      chooseHit(match.taxon.id, taxonSearchNote(clean, match.taxon.name));
      return;
    }
    const spoken = exactVernacular(clean);
    const spokenPrefix = spoken ? binomialPrefix(spoken.taxon) : null;
    if (spoken && spokenPrefix) {
      try {
        const hit = await loadResolved(spokenPrefix.prefix);
        if (hit) {
          const sentence = fill(t.cladogram.vernacularHit, { query: spoken.name, name: hit.name });
          if (commitResolved(hit, true)) setSearchNotice(sentence);
          else setSearchNotice((current) => [sentence, current].filter(Boolean).join(" "));
          return;
        }
      } catch {
        // Der lokale Treffer oder der leere Hinweis folgt darunter.
      }
    }
    const prefix = binomialPrefix(clean);
    if (prefix) {
      try {
        const hit = await loadResolved(prefix.prefix);
        if (hit) {
          commitResolved(hit);
          return;
        }
      } catch {
        // Der lokale Treffer oder der leere Hinweis folgt darunter.
      }
    }
    if (match.taxon) {
      chooseHit(match.taxon.id, taxonSearchNote(clean, match.taxon.name) ?? fill(t.cladogram.nearestHit, { name: match.taxon.name }));
      return;
    }
    setSearchNotice(t.cladogram.noHit);
    setSearchOpen(true);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    frameRef.current?.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const target = event.target as Element;
    const portraitId = target.closest?.("[data-portrait]")?.getAttribute("data-portrait") ?? undefined;
    const nodeId = portraitId ? undefined : target.closest?.("[data-node]")?.getAttribute("data-node") ?? undefined;
    dragRef.current = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
      originX: event.clientX,
      originY: event.clientY,
      pointerType: event.pointerType,
      dist: 0,
      moved: pointers.current.size > 1,
      nodeId: pointers.current.size > 1 ? undefined : nodeId,
      portraitId: pointers.current.size > 1 ? undefined : portraitId,
    };
    if (pointers.current.size >= 2) pinchRef.current = null;
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size >= 2) {
      cancelAnim();
      treeAdjusted.current = true;
      const points = [...pointers.current.values()];
      const cx = (points[0].x + points[1].x) / 2;
      const cy = (points[0].y + points[1].y) / 2;
      const dist = Math.max(1, Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y));
      const origin = localPoint(cx, cy);
      if (pinchRef.current) {
        const previous = localPoint(pinchRef.current.cx, pinchRef.current.cy);
        const zoomed = zoomAt(origin.x, origin.y, viewRef.current.k * (dist / pinchRef.current.dist), viewRef.current);
        const pan = 1 / Math.max(1, zoomed.k);
        commit({
          k: zoomed.k,
          x: zoomed.x + (origin.x - previous.x) * pan,
          y: zoomed.y + (origin.y - previous.y) * pan,
        });
      }
      pinchRef.current = { dist, cx, cy };
      if (dragRef.current) dragRef.current.moved = true;
      if (rideRef.current) rideRef.current.follow = false;
      setGrabbing(true);
      return;
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.dist += Math.hypot(dx, dy);
    const slop = drag.pointerType === "mouse" ? 6 : 14;
    if (drag.dist > slop) drag.moved = true;
    if (drag.moved) {
      cancelAnim();
      treeAdjusted.current = true;
    }
    if (drag.moved && rideRef.current) rideRef.current.follow = false;
    if (!drag.moved) return;
    const pan = 1 / Math.max(1, viewRef.current.k);
    commit({
      ...viewRef.current,
      x: viewRef.current.x + dx * pan,
      y: viewRef.current.y + dy * pan,
    });
    setGrabbing(true);
  }

  function endPointer(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinchRef.current = null;
    if (drag && drag.pointerId === event.pointerId) {
      const slop = drag.pointerType === "mouse" ? 6 : 14;
      const travel = Math.hypot(event.clientX - drag.originX, event.clientY - drag.originY);
      if (travel > slop) drag.moved = true;
    }
    if (drag && drag.pointerId === event.pointerId && !drag.moved && pointers.current.size === 0) {
      if (drag.portraitId) {
        setDetailId(drag.portraitId);
      } else if (drag.nodeId) {
        const now = event.timeStamp;
        const previous = lastTap.current;
        if (previous && previous.id === drag.nodeId && now - previous.at < 420 && isCollapsible(drag.nodeId)) {
          lastTap.current = null;
          toggleBranch(drag.nodeId);
        } else {
          lastTap.current = { id: drag.nodeId, at: now };
          focusNode(drag.nodeId);
        }
      }
    }
    if (pointers.current.size === 0) {
      dragRef.current = null;
      setGrabbing(false);
    }
  }

  function onSearchKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSearchOpen(true);
      setActiveHit((index) => Math.min(results.length + liveVisible.length - 1, index + 1));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveHit((index) => Math.max(0, index - 1));
      return;
    }
    if (event.key === "Escape") {
      setSearchOpen(false);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const local = searchOpen ? results[activeHit] : undefined;
      if (local) {
        const note = local.matched
          ? fill(t.cladogram.vernacularHit, { query: local.matched, name: local.taxon.name })
          : taxonSearchNote(query, local.taxon.name);
        chooseHit(local.taxon.id, note);
        return;
      }
      const picked = liveVisible[activeHit - results.length];
      if (searchOpen && picked) {
        const spoken = spokenTarget && foldTaxonName(spokenTarget.taxon) === foldTaxonName(picked.name) ? spokenTarget : null;
        const note = spoken ? fill(t.cladogram.vernacularHit, { query: spoken.name, name: picked.name }) : null;
        void commitLive(picked, note);
        return;
      }
      void runSearch();
    }
  }

  useEffect(() => {
    const rideId = pendingRide.current;
    if (rideId && modelIndex.has(rideId)) {
      pendingRide.current = null;
      pendingFocus.current = null;
      if (modeRef.current === "globe") launchGlobeRide(rideId);
      else launchRide(rideId);
      return;
    }
    const id = pendingFocus.current;
    if (!id || !modelIndex.has(id)) return;
    pendingFocus.current = null;
    if (modeRef.current === "globe") globeRef.current?.lookAt(id, "near");
    else frameNode(id);
    // frameNode and launchRide close over the layout from this render. The effect should run once, after that layout commits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelIndex]);

  useEffect(() => {
    if (rideOnTree.current) {
      rideOnTree.current = false;
      return;
    }
    if (pendingRide.current || keepSearchFrame.current || rideRef.current) return;
    if (mode === "globe" || introRunning.current || enteredTree.current) return;
    treeAdjusted.current = false;
    const { w, h } = sizeRef.current;
    if (w === 0 || h === 0) return;
    animateTo(viewFrame(model, focusId, w, h));
    // The frame follows the family. Collapse toggles keep the camera where the user left it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId, mode]);

  useEffect(() => {
    if (!loadingFamily) return;
    const family = loadingFamily;
    let cancelled = false;
    const stepBranches = window.setTimeout(() => setLoadStep(1), 480);
    const stepPrepare = window.setTimeout(() => setLoadStep(2), 960);
    const minDelay = new Promise((resolve) => window.setTimeout(resolve, 1400));
    const crown = Promise.race([
      crownRef.current,
      new Promise<CrownNode[]>((resolve) => window.setTimeout(() => resolve([]), 18000)),
    ]);
    void Promise.all([crown, minDelay]).then(([nodes]) => {
      if (cancelled) return;
      if (nodes.length > 0) {
        const added = attachFamilyCrown(family, nodes);
        if (added > 0) setCatalogVersion((version) => version + 1);
      }
      setCollapsed(new Set());
      setFocusId(family);
    });
    return () => {
      cancelled = true;
      window.clearTimeout(stepBranches);
      window.clearTimeout(stepPrepare);
    };
  }, [loadingFamily]);

  useEffect(() => {
    if (!loadingFamily || focusId !== loadingFamily) return;
    const family = loadingFamily;
    let second = 0;
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => {
        setLoadingFamily((current) => (current === family ? null : current));
        if (streetIdRef.current) return;
        playFamilyIntro(family);
      });
    });
    return () => {
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(second);
    };
  }, [focusId, loadingFamily]);

  useEffect(() => {
    if (loadingFamily) return;
    const family = focusId;
    const pending = generaUnder(family).filter((genus) => !genusProgress(genus.id));
    if (pending.length === 0) return;
    let alive = true;
    const timer = window.setTimeout(() => {
      void (async () => {
        for (let index = 0; index < pending.length; index += 8) {
          const chunk = pending.slice(index, index + 8);
          let data: { genera?: { name: string; total: number }[] } | null = null;
          try {
            const response = await fetch(`/api/genus-batch?names=${encodeURIComponent(chunk.map((genus) => genus.name).join(","))}`);
            if (response.ok) data = (await response.json()) as { genera?: { name: string; total: number }[] };
          } catch {
            data = null;
          }
          if (!data) continue;
          const byName = new Map((data.genera ?? []).map((row) => [row.name.toLowerCase(), row]));
          let changed = false;
          for (const genus of chunk) {
            if (genusProgress(genus.id)) continue;
            const row = byName.get(genus.name.toLowerCase());
            if (!row || row.total <= 0) {
              rememberGenus(genus.id, { total: 0, scanned: 0, done: true });
              continue;
            }
            const curated = speciesUnder(genus.id).filter((taxon) => !taxon.shelf).length;
            const rest = row.total - curated;
            rememberGenus(genus.id, { total: row.total, scanned: 0, done: rest <= 0 });
            if (rest > 0) {
              setGenusRemainder(genus.id, rest);
              changed = true;
            }
          }
          if (changed && alive && focusId === family) setCatalogVersion((version) => version + 1);
        }
      })();
    }, 240);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [focusId, loadingFamily]);

  useEffect(() => {
    if (!familyOpen) {
      setFamilyFilter("");
      return;
    }
    familyFilterRef.current?.focus();
    const list = familyListRef.current?.querySelector("[role='listbox']");
    const current = list?.querySelector("[aria-selected='true']");
    if (list instanceof HTMLElement && current instanceof HTMLElement) {
      list.scrollTop = current.offsetTop - list.clientHeight / 2 + current.clientHeight / 2;
    }
    const close = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && familyListRef.current?.contains(target)) return;
      setFamilyOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [familyOpen, focusId]);

  const pathKey = streetId ?? selected;
  const pathIds = useMemo(() => {
    if (!pathKey) return new Set<string>();
    return new Set(lineageOf(pathKey).map((node) => node.id));
  }, [pathKey]);

  /* Baum-Beschriftung vorerst aus
  const visibleLabels = useMemo(() => {
    const placed: { sx: number; sy: number; span: number }[] = [];
    const visible = new Set<string>();
    const chartBottom = sizeRef.current.h > 0 ? sizeRef.current.h - 76 : Number.POSITIVE_INFINITY;
    const sorted = [...model.nodes].sort((a, b) => {
      const aPath = pathIds.has(a.id) ? 1 : 0;
      const bPath = pathIds.has(b.id) ? 1 : 0;
      return bPath - aPath || labelPriority(b, pathIds.has(b.id)) - labelPriority(a, pathIds.has(a.id));
    });
    for (const node of sorted) {
      if (node.remainder) continue;
      const force = pathIds.has(node.id) || node.collapsed || node.id === focusId;
      if (!force && !wantsLabel(node, view.k, force)) continue;
      const sx = node.x * view.k;
      const sy = node.y * view.k;
      const span = 18 + displayName(node.name).length * 7.2;
      const screenTop = sy + view.y + 14;
      if (screenTop + span > chartBottom) continue;
      const pin = node.id === streetId;
      const clash = placed.some(
        (item) => Math.abs(item.sx - sx) < 22 && item.sy < sy + span && sy < item.sy + item.span,
      );
      if (clash && !pin) continue;
      placed.push({ sx, sy, span });
      visible.add(node.id);
    }
    return visible;
  }, [focusId, model.nodes, pathIds, streetId, view.k, view.y]);
  */

  const selectedTaxon = selected ? taxonById(selected) : undefined;
  const shownFamilyId = loadingFamily ?? focusId;
  const shownFamilyName = taxonById(shownFamilyId)?.name ?? "";
  const loadingLabel = !loadingFamily
    ? ""
    : loadStep === 0
      ? fill(t.cladogram.loadingName, { name: shownFamilyName })
      : loadStep === 1
        ? t.cladogram.loadingBranches
        : t.cladogram.loadingPrepare;
  const loadingProgress = loadStep === 0 ? 24 : loadStep === 1 ? 62 : 90;
  const lineage = selected
    ? lineageOf(selected)
        .map((node) => taxonById(node.id))
        .filter((node): node is NonNullable<typeof node> => Boolean(node))
    : [];
  /* Baumkanten, Zähler und Porträts vorerst aus
  const quietEdges = model.edges.filter((edge) => !pathIds.has(edge.targetId));
  const focusEdges = model.edges.filter((edge) => pathIds.has(edge.targetId));
  const streetMode = Boolean(streetId);
  const introD =
    introPoints.current && introOrange > 0.015 && !streetMode
      ? introPoints.current.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join("")
      : "";
  const onwardIds = useMemo(() => descendantIds(model.nodes, streetId), [model.nodes, streetId]);
  const onwardEdges = streetMode ? quietEdges.filter((edge) => onwardIds.has(edge.targetId)) : [];
  const backgroundEdges = streetMode ? quietEdges.filter((edge) => !onwardIds.has(edge.targetId)) : quietEdges;
  const orderedNodes = [...model.nodes].sort((a, b) => Number(a.tip) - Number(b.tip));
  const chartW = sizeRef.current.w;
  const chartH = sizeRef.current.h;
  const labelColumns = model.nodes.flatMap((node) => {
    if (!visibleLabels.has(node.id)) return [];
    const sx = node.x * view.k + view.x;
    const sy = node.y * view.k + view.y;
    return [{ x: sx - 12, y: sy, w: 24, h: 18 + displayName(node.name).length * 7.2 }];
  });
  const treePortraits: {
    id: string;
    record: NonNullable<ReturnType<typeof taxonById>>;
    size: number;
    stem: number;
    accent: string;
    label: string;
    left: number;
    top: number;
  }[] = [];
  if (view.k >= 0.2) {
    const reserved: { x: number; y: number; size: number }[] = [];
    const pinned = streetId ? model.nodes.find((node) => node.id === streetId && node.tip && !node.remainder && node.rank !== "family") : undefined;
    if (pinned) {
      const size = clamp(88 + view.k * 6, 104, 148);
      const sx = pinned.x * view.k + view.x;
      const sy = pinned.y * view.k + view.y;
      const record = taxonById(pinned.id);
      const footerTop = (chartH > 0 ? chartH : 100000) - PORTRAIT_FOOTER;
      let stem = 28;
      let top = sy - size - stem;
      if (top + size > footerTop) {
        const lifted = footerTop - size;
        const nextStem = sy - (lifted + size);
        if (nextStem >= 6 && nextStem <= 96) {
          top = lifted;
          stem = nextStem;
        }
      }
      if (record && top + size <= footerTop) {
        reserved.push({ x: sx - size / 2, y: top, size });
        treePortraits.push({
          id: pinned.id,
          record,
          size,
          stem,
          accent: pointColor(pinned.id, pathIds.has(pinned.id), streetMode),
          label: `${t.cladogram.portrait}: ${displayName(pinned.name)}`,
          left: sx - size / 2,
          top,
        });
      }
    }
    const opened = view.k >= 0.34;
    const shelf = opened ? PORTRAIT_SHELF_SIZE : 36;
    const packed = packPortraitRows(
      model.nodes.flatMap((node) => {
        if (node.remainder || node.rank === "family" || node.id === pinned?.id) return [];
        const species = node.rank === "species";
        const group = node.rank === "genus" || node.rank === "subgenus" || node.rank === "section" || node.rank === "subfamily";
        const clade = node.rank === "clade";
        if (!species && !group && !clade) return [];
        return [
          {
            id: node.id,
            sx: node.x * view.k + view.x,
            sy: node.y * view.k + view.y,
            tier: species ? 0 : group ? 1 : 2,
            sizes: species ? (opened ? [shelf, 40, 32, 24, 18] : [shelf, 32, 24, 18]) : group ? (opened ? [40, 32, 24, 18] : [32, 24, 18]) : [32, 24, 18],
          },
        ];
      }),
      {
        width: chartW > 0 ? chartW : 100000,
        height: chartH > 0 ? chartH : 100000,
        bleedX: PORTRAIT_BLEED_X,
        bleedY: PORTRAIT_BLEED_Y,
        bottom: PORTRAIT_FOOTER,
      },
      labelColumns,
      reserved,
      opened,
    );
    for (const item of packed) {
      const record = taxonById(item.id);
      const node = model.nodes.find((entry) => entry.id === item.id);
      if (!record || !node) continue;
      treePortraits.push({
        id: item.id,
        record,
        size: item.size,
        stem: item.stem,
        accent: pointColor(item.id, pathIds.has(item.id), streetMode),
        label: `${t.cladogram.portrait}: ${displayName(node.name)}`,
        left: item.x,
        top: item.y,
      });
    }
  }
  const counterFade = fadeIn(view.k, COUNTER_SCALE_IN, COUNTER_SCALE_FULL);
  const stroke = 1.35 / view.k;
  const focusStroke = 2.15 / view.k;
  */

  return (
    <div className="contain-inline flex h-dvh max-h-dvh w-full min-w-0 max-w-full flex-col overflow-hidden bg-cream text-ink">
      <SiteHeader
        search={
          <div className="w-full min-w-0 max-w-full">
            <div ref={searchRef} className="relative w-full min-w-0">
              <label htmlFor="taxon-search" className="sr-only">
                {t.cladogram.searchLabel}
              </label>
              <div className="surface flex h-11 w-full min-w-0 items-center rounded-full focus-within:border-leaf">
                <input
                  id="taxon-search"
                  role="combobox"
                  aria-expanded={searchOpen && (results.length > 0 || liveVisible.length > 0)}
                  aria-controls="taxon-search-list"
                  aria-autocomplete="list"
                  value={query}
                  placeholder={t.cladogram.searchPlaceholder}
                  autoComplete="off"
                  onChange={(event) => {
                    const value = event.target.value;
                    setQuery(value);
                    setSearchNotice(null);
                    setActiveHit(0);
                    if (!value.trim()) {
                      releaseFocus();
                      return;
                    }
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  onBlur={(event) => {
                    if (searchRef.current?.contains(event.relatedTarget as Node | null)) return;
                    setSearchOpen(false);
                  }}
                  onKeyDown={onSearchKey}
                  className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-ink outline-none placeholder:text-muted/80 focus:outline-none focus:ring-0"
                />
                {query.trim() || streetId ? (
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => releaseFocus()}
                    aria-label={t.panel.close}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-semibold leading-none text-forest hover:bg-forest/10"
                  >
                    X
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => void runSearch()}
                  disabled={!query.trim()}
                  aria-label={t.cladogram.searchButton}
                  className="mr-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-paper transition-colors hover:bg-forest-mid disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <path
                      d="M5 12h14M13 6l6 6-6 6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
              {searchOpen && query.trim() && (results.length > 0 || liveVisible.length > 0) ? (
                <ul
                  id="taxon-search-list"
                  role="listbox"
                  className="surface absolute top-[calc(100%+0.4rem)] z-40 max-h-72 w-full overflow-auto rounded-2xl p-1"
                >
                  {results.map((hit, index) => {
                    const note = hit.matched
                      ? fill(t.cladogram.vernacularHit, { query: hit.matched, name: hit.taxon.name })
                      : taxonSearchNote(query, hit.taxon.name);
                    const title = [hit.localeName, hit.matched].filter((label, index, labels) => label && labels.indexOf(label) === index).join(" · ");
                    return (
                    <li key={hit.taxon.id} role="presentation">
                      <button
                        type="button"
                        role="option"
                        aria-selected={index === activeHit}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => setActiveHit(index)}
                        onClick={() => chooseHit(hit.taxon.id, note)}
                        className={`flex w-full flex-col rounded-xl px-3 py-2 text-left ${
                          index === activeHit ? "bg-sage" : "hover:bg-sage/70"
                        }`}
                      >
                        <span className="text-sm text-ink">{title || hit.taxon.name}</span>
                        <span className="text-xs text-muted">
                          <span className={`text-forest ${italicName(hit.taxon.rank) ? "italic" : ""}`}>{hit.taxon.name}</span>
                          {hit.familyName ? ` · ${hit.familyName}` : ""}
                        </span>
                      </button>
                    </li>
                    );
                  })}
                  {liveVisible.map((hit, index) => {
                    const option = results.length + index;
                    const spoken = spokenTarget && foldTaxonName(spokenTarget.taxon) === foldTaxonName(hit.name) ? spokenTarget : null;
                    const note = spoken ? fill(t.cladogram.vernacularHit, { query: spoken.name, name: hit.name }) : null;
                    return (
                      <li key={hit.usageKey} role="presentation">
                        <button
                          type="button"
                          role="option"
                          aria-selected={option === activeHit}
                          onMouseDown={(event) => event.preventDefault()}
                          onMouseEnter={() => setActiveHit(option)}
                          onClick={() => {
                            void commitLive(hit, note);
                          }}
                          className={`flex w-full flex-col rounded-xl px-3 py-2 text-left ${
                            option === activeHit ? "bg-sage" : "hover:bg-sage/70"
                          }`}
                        >
                          <span className="text-sm text-forest italic">{hit.name}</span>
                          {note ? (
                            <span className="text-xs leading-snug text-ink">{note}</span>
                          ) : (
                            <span className="text-xs text-muted">
                              {hit.family} · {hit.genus}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
              {searchNotice ? (
                <p className="surface absolute top-[calc(100%+0.4rem)] z-40 w-full rounded-2xl px-4 py-3 text-sm text-ink">
                  {searchNotice}
                </p>
              ) : searchOpen && foldTaxonName(query).length >= 3 && results.length === 0 && liveVisible.length === 0 ? (
                <p className="surface absolute top-[calc(100%+0.4rem)] z-40 w-full rounded-2xl px-4 py-3 text-sm text-muted">
                  {waitingLookup ? t.cladogram.resolving : t.cladogram.noHit}
                </p>
              ) : null}
            </div>
          </div>
        }
      />

      <div className="contain-inline relative min-h-0 w-full min-w-0 max-w-full flex-1 overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex w-full min-w-0 max-w-full items-start justify-between gap-1.5 overflow-hidden p-2 sm:gap-2 sm:p-3">
          <div className="pointer-events-auto flex min-w-0 flex-col items-start gap-2">
            {/* <ViewSwitch mode={mode} onChange={changeMode} labels={t.cladogram} /> */}
            <label className="relative block max-w-[12.5rem]">
              <span className="sr-only">{t.cladogram.filterLabel}</span>
              <select
                value={plantFilter}
                onChange={(event) => setPlantFilter(event.target.value as PlantFilter)}
                className={`surface h-10 w-full cursor-pointer appearance-none truncate rounded-full pr-8 pl-3 text-xs font-semibold outline-none sm:h-11 sm:text-sm ${plantFilter === "all" ? "text-forest" : "choice-active"}`}
                style={plantFilter === "all" ? undefined : { background: "#f97316", color: "#000000", borderColor: "#f97316", colorScheme: "light" }}
              >
                <option value="all">{t.cladogram.filters.all}</option>
                <option value="woody">{t.cladogram.filters.woody}</option>
                <option value="climber">{t.cladogram.filters.climber}</option>
                <option value="edible">{t.cladogram.filters.edible}</option>
                <option value="hardy">{t.cladogram.filters.hardy}</option>
              </select>
              <svg viewBox="0 0 20 20" className={`pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 ${plantFilter === "all" ? "text-forest" : "choice-active-mark"}`} style={plantFilter === "all" ? undefined : { color: "#000000" }} aria-hidden="true">
                <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </label>
            <button
              type="button"
              onClick={() => {
                setGuideOpen(false);
                setOverviewOpen(true);
              }}
              className="surface inline-flex min-h-10 items-center rounded-full px-3 text-xs font-semibold text-forest sm:min-h-11 sm:text-sm"
            >
              {t.cladogram.overview.open}
            </button>
            {graftAnchor ? (
              <button
                type="button"
                aria-pressed={graftMode}
                onClick={() => setGraftMode((on) => !on)}
                className={`surface inline-flex min-h-10 items-center rounded-full px-3 text-xs font-semibold sm:min-h-11 sm:text-sm ${graftMode ? "choice-active" : "text-forest"}`}
                style={graftMode ? { background: "#f97316", color: "#000000", borderColor: "#f97316" } : undefined}
              >
                {t.cladogram.graftToggle}
              </button>
            ) : null}
            {/* Textbanner zur Veredlung vorerst aus
            {graftMode && graftAnchor ? (
              <p role="status" className="surface flex max-w-[17rem] items-start gap-2 rounded-2xl px-3 py-2 text-xs leading-relaxed text-ink">
                {graftIds.size > 0 ? <span className="graft-pulse-point mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-white shadow-[0_0_0_1px_rgba(16,33,26,0.45)]" aria-hidden="true" /> : null}
                {graftIds.size > 0 ? t.cladogram.graftLegend : t.cladogram.graftNone}
              </p>
            ) : null}
            */}
          </div>
          <div className={`pointer-events-auto ${selectedTaxon ? "sm:mr-[24.25rem]" : ""}`}>
            <ZoomGroup
              labels={t.cladogram}
              onOut={() => zoomBy(1 / 1.28)}
              onIn={() => zoomBy(1.28)}
              onReset={resetView}
            />
          </div>
        </div>
        {mode === "globe" ? (
          <CladogramGlobe
            ref={globeRef}
            model={model}
            locale={locale}
            streetId={streetId}
            focusTarget={globeTarget}
            selected={selected ?? (loadingFamily ? null : focusId)}
            pathIds={pathIds}
            species={t.cladogram.species}
            groups={t.cladogram.groups}
            label={t.cladogram.globeLabel}
            portraitLabel={t.cladogram.portrait}
            onOpen={focusNode}
            onPortrait={setDetailId}
            onToggle={toggleBranch}
            onProgress={(progress) => setMarker({ x: 0, y: 0, t: progress })}
            onDone={(id) => arrive(id, true)}
            onIntroEnd={revealGuide}
            graftIds={graftIds}
            filterIds={filterIds}
          />
        ) : null}
        {graftNotice ? (
          <div
            className="absolute inset-0 z-40 flex items-center justify-center bg-[#10211a]/55 px-6"
            onClick={() => {
              setGraftNotice(false);
              setGraftMode(false);
            }}
          >
            <div role="status" className="relative w-full max-w-md rounded-[1.6rem] bg-[#f7fbf6] px-8 py-7 text-center shadow-xl">
              <button
                type="button"
                aria-label={t.panel.close}
                onClick={() => {
                  setGraftNotice(false);
                  setGraftMode(false);
                }}
                className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full text-lg text-[#163328]"
              >
                ×
              </button>
              <p className="text-base leading-relaxed font-semibold text-[#163328]">{t.cladogram.graftMissing}</p>
            </div>
          </div>
        ) : null}
        {/* Baumansicht vorerst aus
        {mode === "tree" ? (
        <div
          ref={frameRef}
          className={`contain-inline relative h-full w-full min-w-0 max-w-full touch-none overflow-hidden select-none ${grabbing ? "cursor-grabbing" : "cursor-grab"} ${ready ? "opacity-100" : "opacity-0"}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
        >
          <svg
            className="block h-full w-full max-w-full overflow-hidden"
            role="application"
            aria-label={t.cladogram.svgLabel}
          >
            <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
              {model.marks.map((mark) => (
                <g key={mark.id}>
                  <line
                    x1={model.minX}
                    x2={model.maxX}
                    y1={mark.y}
                    y2={mark.y}
                    stroke="var(--chart-mark)"
                    strokeWidth={1 / view.k}
                  />
                  <g transform={`translate(${model.minX} ${mark.y}) scale(${1 / view.k})`}>
                    <text
                      textAnchor="end"
                      x={-12}
                      y={4}
                      fill="var(--chart-muted)"
                      fontSize="12"
                      fontFamily="var(--font-sans), ui-sans-serif, sans-serif"
                    >
                      {mark.id === "m0" ? t.cladogram.today : mark.label}
                    </text>
                    {mark.id !== "m0" ? (
                      <text
                        textAnchor="end"
                        x={-12}
                        y={18}
                        fill="var(--chart-muted)"
                        fontSize="10"
                        fontFamily="var(--font-sans), ui-sans-serif, sans-serif"
                      >
                        {t.cladogram.millionYears}
                      </text>
                    ) : null}
                  </g>
                </g>
              ))}

              {backgroundEdges.map((edge) => (
                <path
                  key={edge.id}
                  d={edge.d}
                  fill="none"
                  stroke={streetMode ? "var(--chart-line-dim)" : (lineColor(edge.targetId) ?? "var(--chart-line)")}
                  strokeWidth={stroke}
                  strokeLinejoin="round"
                />
              ))}
              {onwardEdges.map((edge) => (
                <path
                  key={edge.id}
                  d={edge.d}
                  fill="none"
                  stroke="var(--chart-street)"
                  strokeWidth={stroke}
                  strokeLinejoin="round"
                />
              ))}
              {streetMode
                ? focusEdges.map((edge) => (
                    <g key={edge.id}>
                      <path d={edge.d} fill="none" stroke="var(--chart-street-glow)" strokeWidth={16 / view.k} strokeLinejoin="round" opacity={0.46} />
                      <path d={edge.d} fill="none" stroke="var(--chart-street-glow)" strokeWidth={7 / view.k} strokeLinejoin="round" opacity={0.9} />
                      <path d={edge.d} fill="none" stroke="var(--chart-street)" strokeWidth={2.6 / view.k} strokeLinejoin="round" />
                    </g>
                  ))
                : focusEdges.map((edge) => (
                    <path key={edge.id} d={edge.d} fill="none" stroke="var(--chart-gold)" strokeWidth={focusStroke} strokeLinejoin="round" />
                  ))}
              {introD ? (
                <g opacity={introOrange} pointerEvents="none">
                  <path d={introD} fill="none" stroke="var(--chart-street-glow)" strokeWidth={16 / view.k} strokeLinejoin="round" strokeLinecap="round" opacity={0.5} />
                  <path d={introD} fill="none" stroke="var(--chart-street)" strokeWidth={2.6 / view.k} strokeLinejoin="round" strokeLinecap="round" />
                </g>
              ) : null}

              {orderedNodes.map((node) => {
                const active = node.id === selected || node.id === streetId || (!selected && !loadingFamily && node.id === focusId);
                const onPath = pathIds.has(node.id);
                const show = visibleLabels.has(node.id);
                const italic = italicName(node.rank);
                const hit = 18 / view.k;
                const dot = (active ? 6.5 : 4.6) / view.k;
                const accent = pointColor(node.id, onPath, streetMode);
                const labelFill = streetMode && onPath ? "var(--chart-street)" : onPath ? "var(--chart-gold)" : "var(--chart-label)";
                const dim = streetMode && !onPath && !onwardIds.has(node.id);
                const counterHidden = Boolean(node.remainder) && counterFade < 0.35;
                const badge =
                  node.collapsed && node.hiddenSpecies > 0
                    ? fill(t.cladogram.species, { n: node.hiddenSpecies })
                    : node.collapsed && node.hiddenTips > 0
                      ? fill(t.cladogram.groups, { n: node.hiddenTips })
                      : "";
                return (
                  <g
                    key={node.id}
                    data-node={counterHidden ? undefined : node.id}
                    role="button"
                    tabIndex={counterHidden ? -1 : 0}
                    aria-hidden={counterHidden ? true : undefined}
                    pointerEvents={counterHidden ? "none" : undefined}
                    opacity={node.remainder ? undefined : dim ? 0.62 : 1}
                    style={
                      node.remainder
                        ? { opacity: (dim ? 0.62 : 1) * counterFade, transition: "opacity 240ms ease" }
                        : undefined
                    }
                    aria-pressed={active}
                    aria-label={
                      node.remainder
                        ? fill(t.cladogram.moreSpecies, { n: node.remainder })
                        : `${displayName(node.name)}${badge ? `. ${badge}` : ""}`
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        focusNode(node.id);
                      }
                    }}
                  >
                    <circle cx={node.x} cy={node.y} r={hit} fill="transparent" />
                    {node.remainder ? (
                      <g transform={`translate(${node.x} ${node.y}) scale(${1 / view.k})`} pointerEvents="none">
                        {(() => {
                          const count = String(node.remainder);
                          const radius = Math.max(15, 9 + count.length * 3.6);
                          return (
                            <g>
                              <circle r={radius} fill="var(--chart-street)" stroke="var(--chart-paper)" strokeWidth={1.8} />
                              <text
                                textAnchor="middle"
                                dominantBaseline="central"
                                fill="#10211a"
                                fontSize={count.length > 3 ? 11 : 13}
                                fontWeight={700}
                                fontFamily="var(--font-sans), ui-sans-serif, sans-serif"
                              >
                                {count}
                              </text>
                            </g>
                          );
                        })()}
                      </g>
                    ) : null}
                    <circle
                      className="focus-ring"
                      cx={node.x}
                      cy={node.y}
                      r={11 / view.k}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={1.6 / view.k}
                      pointerEvents="none"
                    />
                    {active ? (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={11 / view.k}
                        fill="none"
                        stroke="var(--leaf)"
                        strokeWidth={1.6 / view.k}
                      />
                    ) : null}
                    {node.id === streetId ? (
                      <circle
                        className="search-pulse-ring"
                        cx={node.x}
                        cy={node.y}
                        r={dot * 2.8}
                        fill="none"
                        stroke="var(--chart-street)"
                        strokeWidth={2.2 / view.k}
                        pointerEvents="none"
                      />
                    ) : graftIds.has(node.id) ? (
                      <g pointerEvents="none">
                        <circle className="graft-pulse-ring" cx={node.x} cy={node.y} r={dot * 2.3} fill="none" stroke="#fff" strokeWidth={1.7 / view.k} />
                        <circle className="graft-pulse-point" cx={node.x} cy={node.y} r={dot * 1.45} fill="#fff" />
                      </g>
                    ) : null}
                    <circle
                      className={node.id === streetId ? "node-dot search-pulse-point" : "node-dot"}
                      cx={node.x}
                      cy={node.y}
                      r={dot}
                      fill={accent}
                      stroke={accent}
                      strokeWidth={1.4 / view.k}
                      pointerEvents="none"
                    />
                    {show ? (
                      <g transform={`translate(${node.x} ${node.y}) scale(${1 / view.k})`} pointerEvents="none">
                        <text
                          transform="rotate(-90)"
                          x={-16}
                          y={0}
                          textAnchor="end"
                          dominantBaseline="central"
                          fill={labelFill}
                          fontSize="13"
                          fontStyle={italic ? "italic" : "normal"}
                          fontFamily="var(--font-sans), ui-sans-serif, sans-serif"
                          stroke="var(--cream)"
                          strokeWidth={3}
                          paintOrder="stroke"
                        >
                          {displayName(node.name)
                            .split(" ")
                            .map((part, index) => (
                              <tspan key={`${part}-${index}`} dx={index === 0 ? 0 : 4}>
                                {part}
                              </tspan>
                            ))}
                        </text>
                        {badge ? (
                          <g>
                            <rect x={10} y={-26} width={badge.length * 6.4 + 14} height={16} rx={8} fill="var(--chart-badge)" />
                            <text
                              x={17 + badge.length * 3.2}
                              y={-14}
                              textAnchor="middle"
                              fill="var(--chart-badge-ink)"
                              fontSize="11"
                              fontFamily="var(--font-sans), ui-sans-serif, sans-serif"
                            >
                              {badge}
                            </text>
                          </g>
                        ) : null}
                      </g>
                    ) : null}
                  </g>
                );
              })}
              {marker ? (
                <g>
                  <circle className="search-pulse-ring" cx={marker.x} cy={marker.y} r={11 / view.k} fill="var(--chart-street)" opacity={0.28} />
                  <circle
                    className="search-pulse-point"
                    cx={marker.x}
                    cy={marker.y}
                    r={5.2 / view.k}
                    fill="var(--chart-street)"
                    stroke="var(--chart-paper)"
                    strokeWidth={1.7 / view.k}
                  />
                </g>
              ) : null}
            </g>
          </svg>
          {treePortraits.length > 0 ? (
            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
              {treePortraits.map((item) => (
                <div key={item.id} className="absolute" style={{ left: item.left, top: item.top }}>
                  <TaxonPortrait
                    taxon={item.record}
                    size={item.size}
                    stem={item.stem}
                    accent={item.accent}
                    label={item.label}
                    pulse={item.id === streetId || graftIds.has(item.id)}
                    pulseTone={item.id === streetId ? "search" : "graft"}
                    eager={item.top + item.size > 0 && item.top < (chartH > 0 ? chartH : 100000) - PORTRAIT_FOOTER && item.left + item.size > 0 && (chartW <= 0 || item.left < chartW)}
                    onOpen={() => setDetailId(item.id)}
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>
        ) : null}
        */}

        {marker && stations.length > 0 ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex justify-center px-3">
            <div
              className="surface pointer-events-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-3xl px-4 py-2"
              role="status"
              aria-live="polite"
            >
              <p className="text-sm text-muted">
                {stations.map((station, index) => {
                  const passed = station.t <= marker.t + 0.02;
                  return (
                    <span key={station.id}>
                      {index > 0 ? <span className="px-1 text-line">→</span> : null}
                      <span className={passed ? "font-semibold text-forest" : ""}>{station.label}</span>
                    </span>
                  );
                })}
              </p>
              <button type="button" onClick={cancelRide} className="min-h-11 rounded-full px-3 text-sm font-semibold text-muted hover:text-forest">
                {t.cladogram.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (modeRef.current === "globe") {
                    globeRef.current?.finish();
                    return;
                  }
                  const ride = rideRef.current;
                  if (ride) arrive(ride.targetId, ride.follow);
                }}
                className="min-h-11 rounded-full bg-forest px-3 text-sm font-semibold text-paper"
              >
                {t.cladogram.skip}
              </button>
            </div>
          </div>
        ) : null}

        {loadingFamily ? (
          <div className="absolute inset-0 z-[28] flex items-center justify-center bg-cream/80 px-6 backdrop-blur-[2px]">
            <div
              className="surface w-full max-w-sm rounded-3xl px-5 py-4"
              role="status"
              aria-live="polite"
            >
              <p className="text-sm font-semibold text-forest">{loadingLabel}</p>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={loadingProgress}
                aria-valuetext={loadingLabel}
              >
                <div className="h-full rounded-full bg-forest transition-[width] duration-500" style={{ width: `${loadingProgress}%` }} />
              </div>
            </div>
          </div>
        ) : null}

        <div className={`pointer-events-auto absolute inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex w-full min-w-0 max-w-full justify-center overflow-x-hidden px-3 ${selectedTaxon ? "sm:pr-[24rem]" : ""}`}>
          <div ref={familyListRef} className="w-full max-w-xs">
            {familyOpen ? (
              <div className="surface mb-2 flex max-h-72 flex-col overflow-hidden rounded-2xl">
                <form
                  autoComplete="off"
                  className="shrink-0 border-b border-line p-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (visibleFamilies[0]) selectFamily(visibleFamilies[0].id);
                  }}
                >
                  <label htmlFor="clade-query" className="sr-only">
                    {t.cladogram.familyFilter}
                  </label>
                  <input
                    ref={familyFilterRef}
                    id="clade-query"
                    value={familyFilter}
                    type="search"
                    enterKeyHint="search"
                    inputMode="search"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    placeholder={t.cladogram.familyFilter}
                    onChange={(event) => setFamilyFilter(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setFamilyOpen(false);
                      if (event.key === "Enter" && visibleFamilies[0]) {
                        event.preventDefault();
                        selectFamily(visibleFamilies[0].id);
                      }
                    }}
                    className="h-9 w-full rounded-full border border-line bg-cream px-3 text-sm text-ink outline-none placeholder:text-muted/80 focus:outline-none focus:ring-0"
                  />
                </form>
                <div
                  role="listbox"
                  aria-label={t.cladogram.familyMenu}
                  className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain p-1"
                  style={{ touchAction: "pan-y", WebkitOverflowScrolling: "touch" }}
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    familyPress.current = { x: event.clientX, y: event.clientY, moved: false };
                  }}
                  onPointerMove={(event) => {
                    const press = familyPress.current;
                    if (!press) return;
                    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) press.moved = true;
                  }}
                  onPointerCancel={() => {
                    if (familyPress.current) familyPress.current.moved = true;
                  }}
                >
                  {visibleFamilies.map((family) => (
                    <button
                      key={family.id}
                      type="button"
                      role="option"
                      aria-selected={family.id === shownFamilyId}
                      className={`block w-full touch-pan-y rounded-xl px-3 py-2 text-left text-sm ${
                        family.id === shownFamilyId ? "choice-active font-semibold" : "text-ink"
                      }`}
                      style={{
                        touchAction: "pan-y",
                        background: family.id === shownFamilyId ? "#f97316" : `color-mix(in srgb, ${familyColor(family.id) ?? "var(--leaf)"} 24%, transparent)`,
                        color: family.id === shownFamilyId ? "#000000" : undefined,
                      }}
                      onClick={(event) => {
                        if (familyPress.current?.moved) {
                          event.preventDefault();
                          familyPress.current = null;
                          return;
                        }
                        familyPress.current = null;
                        selectFamily(family.id);
                      }}
                    >
                      {family.name}
                    </button>
                  ))}
                  {visibleFamilies.length === 0 ? <p className="px-3 py-2 text-sm text-muted">{t.cladogram.familyEmpty}</p> : null}
                </div>
              </div>
            ) : null}
            <button
              type="button"
              aria-expanded={familyOpen}
              aria-haspopup="listbox"
              aria-label={t.cladogram.familyMenu}
              onClick={() => setFamilyOpen((open) => !open)}
              className="surface choice-active flex h-11 w-full items-center justify-between rounded-full px-4 text-sm font-semibold"
              style={{ background: "#f97316", color: "#000000", borderColor: "#f97316" }}
            >
              <span>{shownFamilyName}</span>
              <svg viewBox="0 0 24 24" className={`h-4 w-4 transition-transform ${familyOpen ? "rotate-180" : ""}`} aria-hidden="true">
                <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        {selectedTaxon ? (
          <TaxonPanel
            taxon={selectedTaxon}
            lineage={lineage}
            tab={tab}
            onTab={setTab}
            onClose={() => setSelected(null)}
            onOpen={focusNode}
            branchCollapsed={collapsed.has(selectedTaxon.id)}
            onToggleBranch={isCollapsible(selectedTaxon.id) ? () => toggleBranch(selectedTaxon.id) : undefined}
          />
        ) : null}
        <CladogramGuide open={guideOpen} suspendEscape={Boolean(detailId) || overviewOpen} onClose={() => setGuideOpen(false)} />
        {overviewOpen ? (
          <CladogramOverview
            locale={locale}
            catalogVersion={catalogVersion}
            searchQuery={query}
            labels={t}
            suspendEscape={Boolean(detailId)}
            onClose={() => setOverviewOpen(false)}
            onOpen={setDetailId}
            onFocus={(id) => {
              setOverviewOpen(false);
              chooseHit(id);
            }}
            onCatalogChange={bumpCatalog}
          />
        ) : null}
      </div>
      {shelfGenus ? (
        <GenusShelf
          genusId={shelfGenus}
          suspendEscape={Boolean(detailId)}
          onClose={() => {
            shelfFromSearch.current = false;
            setShelfGenus(null);
          }}
          onOpen={setDetailId}
        />
      ) : null}
      {detailId ? (
        <PlantDetailModal
          taxonId={detailId}
          hint={(() => {
            const taxon = taxonById(detailId);
            if (!taxon) return null;
            const spoken = vernacularHint(query, taxon.name);
            return spoken ? fill(t.cladogram.vernacularHit, { query: spoken.name, name: taxon.name }) : null;
          })()}
          onClose={() => setDetailId(null)}
          onShowExternal={() => {
            flushSync(() => releaseFocus(true));
          }}
        />
      ) : null}
      <MobileNav />
    </div>
  );
}
