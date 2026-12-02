"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { GRAFTING, italicName, searchTaxa, taxonById } from "@/lib/cladogramData";
import {
  CLADOGRAM,
  isCollapsible,
  labelPriority,
  layoutTree,
  lineageOf,
  wantsLabel,
  type CladogramModel,
} from "@/lib/cladogram-layout";
import { TaxonPanel, type PanelTab } from "@/components/TaxonPanel";

type View = { x: number; y: number; k: number };

const MIN_K = 0.08;
const MAX_K = 3.6;
const INITIAL_VIEW: View = { x: 0, y: 0, k: 0.3 };

const SHORTCUTS = [
  { id: "embryophyta", label: "Landpflanzen (Basis)" },
  { id: "myrtaceae", label: "Myrtaceae" },
  { id: "eugenia", label: "Eugenia" },
  { id: "eugenia-subg-pseudeugenia", label: "Subg. Pseudeugenia" },
  { id: "eugenia-sect-eugenia", label: "Sect. Eugenia" },
  { id: "eugenia-sect-umbellatae", label: "Sect. Umbellatae" },
];

const GRAFT_IDS = new Set(GRAFTING.flatMap((relation) => [relation.scionId, relation.rootstockId]));

const GRAFT_LINEAGE = new Set<string>();
for (const id of GRAFT_IDS) {
  for (const node of lineageOf(id)) GRAFT_LINEAGE.add(node.id);
}

function animateView(
  from: View,
  target: View,
  commitFrame: (next: View) => void,
  setFrameId: (id: number) => void,
) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    commitFrame(target);
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / 340);
    const eased = 1 - (1 - t) ** 3;
    commitFrame({
      x: from.x + (target.x - from.x) * eased,
      y: from.y + (target.y - from.y) * eased,
      k: from.k + (target.k - from.k) * eased,
    });
    if (t < 1) setFrameId(requestAnimationFrame(step));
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
  const padX = 20;
  const padY = 36;
  const labelReserve = Math.min(176, Math.max(72, width * 0.24));
  const worldW = model.maxX - model.minX;
  const worldH = model.maxY - model.minY;
  const availableW = Math.max(80, width - padX * 2 - labelReserve);
  const availableH = Math.max(80, height - padY * 2);
  const fittedK = clamp(Math.min(availableW / worldW, availableH / worldH), MIN_K, MAX_K);
  if (fittedK >= 0.28) {
    return {
      k: fittedK,
      x: padX + Math.max(0, (availableW - worldW * fittedK) / 2) - model.minX * fittedK,
      y: (height - worldH * fittedK) / 2 - model.minY * fittedK,
    };
  }

  const root = model.nodes.find((node) => node.id === model.rootId);
  const k = clamp(Math.min(width / 760, height / 620), 0.42, 0.85);
  return {
    k,
    x: 28 - (root?.x ?? 0) * k,
    y: height * 0.42 - (root?.y ?? 0) * k,
  };
}

export function CladogramExplorer() {
  const frameRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<View>(INITIAL_VIEW);
  const sizeRef = useRef({ w: 0, h: 0 });
  const animRef = useRef(0);
  const didInit = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ dist: number; cx: number; cy: number } | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    lastX: number;
    lastY: number;
    dist: number;
    moved: boolean;
    nodeId?: string;
  } | null>(null);
  const lastTap = useRef<{ id: string; at: number } | null>(null);
  const pendingFocus = useRef<string | null>(null);

  const [view, setView] = useState<View>(INITIAL_VIEW);
  const [ready, setReady] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<PanelTab>("overview");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeHit, setActiveHit] = useState(0);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const [graftOnly, setGraftOnly] = useState(false);

  const model = useMemo(() => layoutTree(collapsed), [collapsed]);
  const modelIndex = useMemo(() => new Map(model.nodes.map((node) => [node.id, node])), [model]);

  const results = useMemo(() => searchTaxa(query), [query]);

  function commit(next: View) {
    viewRef.current = next;
    setView(next);
  }

  function cancelAnim() {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = 0;
    }
  }

  function animateTo(target: View) {
    cancelAnim();
    animateView(viewRef.current, target, commit, (id) => {
      animRef.current = id;
    });
  }

  function localPoint(clientX: number, clientY: number) {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return { x: clientX, y: clientY };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function focusNode(id: string, nextTab: PanelTab = "overview") {
    setSelected(id);
    setTab(nextTab);
    setQuery("");
    setSearchOpen(false);
    setActiveHit(0);
    if (openAncestors(id)) return;
    frameNode(id);
  }

  function toggleBranch(id: string) {
    const closing = !collapsed.has(id);
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (closing) next.add(id);
      else next.delete(id);
      return next;
    });
    if (closing && selected && selected !== id && lineageOf(selected).some((node) => node.id === id)) {
      setSelected(id);
    }
    pendingFocus.current = id;
  }

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let active = true;

    const measure = () => {
      const rect = frame.getBoundingClientRect();
      sizeRef.current = { w: rect.width, h: rect.height };
      if (!didInit.current && rect.width > 0 && rect.height > 0) {
        didInit.current = true;
        if (!active) return;
        commit(viewFit(CLADOGRAM, rect.width, rect.height));
        setReady(true);
      }
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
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
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  function zoomBy(factor: number) {
    const { w, h } = sizeRef.current;
    if (w === 0 || h === 0) return;
    const current = viewRef.current;
    animateTo(zoomAt(w / 2, h / 2, current.k * factor, current));
  }

  function resetView() {
    const { w, h } = sizeRef.current;
    if (w === 0 || h === 0) return;
    animateTo(viewFit(model, w, h));
  }

  function frameNode(id: string) {
    const node = modelIndex.get(id);
    const { w, h } = sizeRef.current;
    if (!node || w === 0 || h === 0) return;
    const current = viewRef.current;
    const k = clamp(Math.max(current.k, w < 640 ? 1.15 : 1.25), MIN_K, MAX_K);
    const reserveX = w >= 640 ? 300 : 0;
    const reserveY = w < 640 ? Math.min(h * 0.28, 220) : 0;
    animateTo({
      k,
      x: (w - reserveX) * 0.46 - node.x * k,
      y: (h - reserveY) * 0.46 - node.y * k,
    });
  }

  function openAncestors(id: string) {
    const next = new Set(collapsed);
    let changed = false;
    for (const node of lineageOf(id)) {
      if (node.id !== id && next.delete(node.id)) changed = true;
    }
    if (changed) {
      pendingFocus.current = id;
      setCollapsed(next);
    }
    return changed;
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    frameRef.current?.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const nodeId = (event.target as Element).closest?.("[data-node]")?.getAttribute("data-node") ?? undefined;
    dragRef.current = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
      dist: 0,
      moved: pointers.current.size > 1,
      nodeId: pointers.current.size > 1 ? undefined : nodeId,
    };
    if (pointers.current.size >= 2) pinchRef.current = null;
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    cancelAnim();

    if (pointers.current.size >= 2) {
      const points = [...pointers.current.values()];
      const cx = (points[0].x + points[1].x) / 2;
      const cy = (points[0].y + points[1].y) / 2;
      const dist = Math.max(1, Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y));
      const origin = localPoint(cx, cy);
      if (pinchRef.current) {
        const previous = localPoint(pinchRef.current.cx, pinchRef.current.cy);
        const zoomed = zoomAt(origin.x, origin.y, viewRef.current.k * (dist / pinchRef.current.dist), viewRef.current);
        commit({
          k: zoomed.k,
          x: zoomed.x + (origin.x - previous.x),
          y: zoomed.y + (origin.y - previous.y),
        });
      }
      pinchRef.current = { dist, cx, cy };
      if (dragRef.current) dragRef.current.moved = true;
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
    if (drag.dist > 5) drag.moved = true;
    if (!drag.moved && drag.nodeId) return;
    commit({
      ...viewRef.current,
      x: viewRef.current.x + dx,
      y: viewRef.current.y + dy,
    });
    setGrabbing(true);
  }

  function endPointer(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinchRef.current = null;
    if (drag && drag.pointerId === event.pointerId && !drag.moved && drag.nodeId) {
      const now = performance.now();
      const previous = lastTap.current;
      if (previous && previous.id === drag.nodeId && now - previous.at < 420 && isCollapsible(drag.nodeId)) {
        lastTap.current = null;
        toggleBranch(drag.nodeId);
      } else {
        lastTap.current = { id: drag.nodeId, at: now };
        focusNode(drag.nodeId);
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
      setActiveHit((index) => Math.min(results.length - 1, index + 1));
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
      const hit = results[activeHit] ?? results[0];
      if (hit) {
        event.preventDefault();
        focusNode(hit.id);
      }
    }
  }

  useEffect(() => {
    const id = pendingFocus.current;
    if (!id || !modelIndex.has(id)) return;
    pendingFocus.current = null;
    frameNode(id);
    // frameNode is recreated each render; the camera should run once, after the layout that pendingFocus waited for.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelIndex]);

  const pathIds = useMemo(() => {
    if (!selected) return new Set<string>();
    return new Set(lineageOf(selected).map((node) => node.id));
  }, [selected]);

  const visibleLabels = useMemo(() => {
    const placed: { sx: number; sy: number }[] = [];
    const visible = new Set<string>();
    const sorted = [...model.nodes].sort((a, b) => {
      const aPath = pathIds.has(a.id) ? 1 : 0;
      const bPath = pathIds.has(b.id) ? 1 : 0;
      return bPath - aPath || labelPriority(b, pathIds.has(b.id)) - labelPriority(a, pathIds.has(a.id));
    });
    for (const node of sorted) {
      const force = pathIds.has(node.id) || node.collapsed;
      if (!force && !wantsLabel(node, view.k, force)) continue;
      const sx = node.x * view.k;
      const sy = node.y * view.k;
      const clash = placed.some((item) => Math.abs(item.sy - sy) < 52 && Math.abs(item.sx - sx) < 210);
      if (clash && !force) continue;
      placed.push({ sx, sy });
      visible.add(node.id);
    }
    return visible;
  }, [model.nodes, pathIds, view.k]);

  const selectedTaxon = selected ? taxonById(selected) : undefined;
  const lineage = selected
    ? lineageOf(selected)
        .map((node) => taxonById(node.id))
        .filter((node): node is NonNullable<typeof node> => Boolean(node))
    : [];
  const quietEdges = model.edges.filter((edge) => !pathIds.has(edge.targetId));
  const focusEdges = model.edges.filter((edge) => pathIds.has(edge.targetId));
  const orderedNodes = [...model.nodes].sort((a, b) => Number(a.tip) - Number(b.tip));
  const stroke = 1.35 / view.k;
  const focusStroke = 2.15 / view.k;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-cream text-ink">
      <header className="z-20 flex flex-col gap-3 border-b border-line bg-paper/95 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-cream px-4 text-sm font-semibold text-forest transition-colors hover:border-forest"
          >
            <span aria-hidden="true">←</span>
            Zurück zur Startseite
          </Link>
          <div className="min-w-0">
            <p className="font-serif text-lg leading-tight text-forest">Kladogramm</p>
            <p className="text-xs text-muted">
              Landpflanzen bis Eugenia ·{" "}
              <Link href="/impressum" className="underline-offset-2 hover:underline">
                Impressum
              </Link>
              {" · "}
              <Link href="/datenschutz" className="underline-offset-2 hover:underline">
                Datenschutz
              </Link>
            </p>
          </div>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2 lg:justify-end">
          <div ref={searchRef} className="relative min-w-[16rem] flex-1 lg:w-72 lg:flex-none">
            <label htmlFor="taxon-search" className="sr-only">
              Taxon suchen
            </label>
            <input
              id="taxon-search"
              role="combobox"
              aria-expanded={searchOpen && results.length > 0}
              aria-controls="taxon-search-list"
              aria-autocomplete="list"
              value={query}
              placeholder="Name, Autor, Synonym, Trivialname…"
              autoComplete="off"
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchOpen(true);
                setActiveHit(0);
              }}
              onFocus={() => setSearchOpen(true)}
              onBlur={(event) => {
                if (searchRef.current?.contains(event.relatedTarget)) return;
                setSearchOpen(false);
              }}
              onKeyDown={onSearchKey}
              className="h-11 w-full rounded-full border border-line bg-cream px-4 text-sm text-ink outline-none placeholder:text-muted/80 focus:border-leaf"
            />
            {searchOpen && query.trim() && results.length > 0 ? (
              <ul
                id="taxon-search-list"
                role="listbox"
                className="absolute top-[calc(100%+0.4rem)] z-30 max-h-72 w-full overflow-auto rounded-2xl border border-line bg-paper p-1 shadow-[0_18px_40px_-24px_rgba(26,60,48,0.45)]"
              >
                {results.map((taxon, index) => (
                  <li key={taxon.id} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={index === activeHit}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setActiveHit(index)}
                      onClick={() => focusNode(taxon.id)}
                      className={`flex w-full flex-col rounded-xl px-3 py-2 text-left ${
                        index === activeHit ? "bg-sage" : "hover:bg-sage/70"
                      }`}
                    >
                      <span className={`text-sm text-forest ${italicName(taxon.rank) ? "italic" : ""}`}>
                        {taxon.name}
                      </span>
                      <span className="text-xs text-muted">
                        {taxon.commonNames?.de ?? taxon.cladeLabel ?? taxon.rank}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {searchOpen && query.trim() && results.length === 0 ? (
              <p className="absolute top-[calc(100%+0.4rem)] z-30 w-full rounded-2xl border border-line bg-paper px-4 py-3 text-sm text-muted">
                Kein Treffer im Beispielkladogramm.
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => focusNode("eugenia")}
            className="inline-flex min-h-11 items-center rounded-full border border-gold/40 bg-gold-soft px-4 text-sm font-semibold text-forest transition-colors hover:border-gold"
          >
            Eugenia zeigen
          </button>
          <div className="inline-flex overflow-hidden rounded-full border border-line bg-cream">
            <button type="button" onClick={() => zoomBy(1 / 1.28)} className="min-h-11 min-w-11 text-lg text-forest" aria-label="Verkleinern">
              −
            </button>
            <button
              type="button"
              onClick={resetView}
              className="min-h-11 border-x border-line px-3 text-sm font-semibold text-forest"
              aria-label="Ansicht zurücksetzen"
            >
              Reset
            </button>
            <button type="button" onClick={() => zoomBy(1.28)} className="min-h-11 min-w-11 text-lg text-forest" aria-label="Vergrößern">
              +
            </button>
          </div>
        </div>
        <div className="flex min-w-0 touch-pan-x gap-2 overflow-x-auto pb-1">
          {SHORTCUTS.map((shortcut) => (
            <button
              key={shortcut.id}
              type="button"
              onClick={() => focusNode(shortcut.id)}
              className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold whitespace-nowrap sm:text-sm ${
                selected === shortcut.id
                  ? "border-forest bg-forest text-paper"
                  : "border-line bg-cream text-forest hover:border-forest"
              }`}
            >
              {shortcut.label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={graftOnly}
            onClick={() => setGraftOnly((value) => !value)}
            className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold whitespace-nowrap sm:text-sm ${
              graftOnly ? "border-gold bg-gold-soft text-forest" : "border-line bg-cream text-forest hover:border-gold"
            }`}
          >
            Nur Arten mit Veredelungsdaten
          </button>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <div
          ref={frameRef}
          className={`h-full w-full touch-none select-none ${grabbing ? "cursor-grabbing" : "cursor-grab"} ${ready ? "opacity-100" : "opacity-0"}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
        >
          <svg
            className="h-full w-full"
            role="application"
            aria-label="Interaktives Kladogramm. Ziehen zum Verschieben, Mausrad oder zwei Finger zum Zoomen. Namen und Knoten öffnen die Detailkarte."
          >
            <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
              {model.marks.map((mark) => (
                <g key={mark.id}>
                  <line
                    x1={mark.x}
                    x2={mark.x}
                    y1={108}
                    y2={model.maxY - 24}
                    stroke="#e3dac8"
                    strokeWidth={1 / view.k}
                  />
                  <g transform={`translate(${mark.x} 86) scale(${1 / view.k})`}>
                    <text
                      textAnchor="middle"
                      fill="#3c5348"
                      fontSize="12"
                      fontFamily="var(--font-source), sans-serif"
                    >
                      {mark.label}
                    </text>
                  </g>
                </g>
              ))}

              {quietEdges.map((edge) => (
                <path key={edge.id} d={edge.d} fill="none" stroke="#245743" strokeWidth={stroke} strokeLinejoin="round" />
              ))}
              {focusEdges.map((edge) => (
                <path key={edge.id} d={edge.d} fill="none" stroke="#8d6432" strokeWidth={focusStroke} strokeLinejoin="round" />
              ))}

              {orderedNodes.map((node) => {
                const active = node.id === selected;
                const onPath = pathIds.has(node.id);
                const show = visibleLabels.has(node.id);
                const showCommon = node.common !== node.name;
                const italic = italicName(node.rank);
                const hit = Math.min(18, Math.max(8, model.leafGap * view.k * 0.42)) / view.k;
                const dot = (active ? 6.5 : 4.6) / view.k;
                const labelFill = onPath ? "#8d6432" : "#1b2c24";
                const graftMark = graftOnly && (GRAFT_IDS.has(node.id) || (node.collapsed && GRAFT_LINEAGE.has(node.id)));
                const dim = graftOnly && node.tip && !graftMark;
                const badge =
                  node.collapsed && node.hiddenSpecies > 0
                    ? `+${node.hiddenSpecies} Arten`
                    : node.collapsed && node.hiddenTips > 0
                      ? `+${node.hiddenTips} Zweige`
                      : "";
                return (
                  <g
                    key={node.id}
                    data-node={node.id}
                    role="button"
                    tabIndex={0}
                    opacity={dim ? 0.32 : 1}
                    aria-pressed={active}
                    aria-label={`${node.common}. ${node.name}${badge ? `. ${badge}` : ""}`}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        focusNode(node.id);
                      }
                    }}
                  >
                    <circle cx={node.x} cy={node.y} r={hit} fill="transparent" />
                    <circle
                      className="focus-ring"
                      cx={node.x}
                      cy={node.y}
                      r={11 / view.k}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={1.6 / view.k}
                    />
                    {active ? (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={11 / view.k}
                        fill="none"
                        stroke="#2f6b4f"
                        strokeWidth={1.6 / view.k}
                      />
                    ) : null}
                    <circle
                      className="node-dot"
                      cx={node.x}
                      cy={node.y}
                      r={dot}
                      fill={active ? "#8d6432" : "#fbf8f2"}
                      stroke={onPath || graftMark ? "#8d6432" : "#1a3c30"}
                      strokeWidth={1.4 / view.k}
                    />
                    {graftMark ? (
                      <circle
                        cx={node.x + 8 / view.k}
                        cy={node.y - 8 / view.k}
                        r={3.1 / view.k}
                        fill="#8d6432"
                        stroke="#fbf8f2"
                        strokeWidth={1 / view.k}
                      />
                    ) : null}
                    {show ? (
                      <g transform={`translate(${node.x} ${node.y}) scale(${1 / view.k})`}>
                        <text
                          x={14}
                          y={node.tip ? (showCommon ? -6 : 4) : showCommon ? -40 : -28}
                          fill={labelFill}
                          fontSize="14"
                          fontStyle={italic ? "italic" : "normal"}
                          fontFamily="var(--font-fraunces), Georgia, serif"
                        >
                          {node.name}
                        </text>
                        {showCommon ? (
                          <text
                            x={14}
                            y={node.tip ? 12 : -20}
                            fill="#3c5348"
                            fontSize="12"
                            fontFamily="var(--font-source), sans-serif"
                          >
                            {node.common}
                          </text>
                        ) : null}
                        {badge ? (
                          <g>
                            <rect x={14} y={18} width={badge.length * 6.4 + 14} height={18} rx={9} fill="#e5efe6" />
                            <text x={21} y={31} fill="#1a3c30" fontSize="11" fontFamily="var(--font-source), sans-serif">
                              {badge}
                            </text>
                          </g>
                        ) : null}
                      </g>
                    ) : null}
                  </g>
                );
              })}
            </g>
          </svg>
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
        ) : (
          <aside className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-start p-3 sm:p-4">
            <div className="pointer-events-auto max-w-md rounded-3xl border border-line bg-paper/95 p-4 shadow-[0_18px_40px_-28px_rgba(26,60,48,0.45)]">
              <p className="font-serif text-lg text-forest">Basis der Landpflanzen</p>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Links der Ursprung vor etwa 475 Mio. Jahren, rechts die Gegenwart. Namen antippen, suchen oder
                ziehen. Zoomen mit Mausrad, zwei Fingern oder +/−.
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
