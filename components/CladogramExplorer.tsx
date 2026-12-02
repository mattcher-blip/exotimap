"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CLADOGRAM,
  CLADOGRAM_INDEX,
  labelPriority,
  lineageOf,
  wantsLabel,
  type CladeNode,
} from "@/lib/cladogram-layout";

type View = { x: number; y: number; k: number };

const MIN_K = 0.08;
const MAX_K = 3.6;
const INITIAL_VIEW: View = { x: 0, y: 0, k: 0.3 };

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

function viewFit(width: number, height: number): View {
  const padX = 20;
  const padY = 36;
  const labelReserve = Math.min(176, Math.max(72, width * 0.24));
  const worldW = CLADOGRAM.maxX - CLADOGRAM.minX;
  const worldH = CLADOGRAM.maxY - CLADOGRAM.minY;
  const availableW = Math.max(80, width - padX * 2 - labelReserve);
  const availableH = Math.max(80, height - padY * 2);
  const fittedK = clamp(Math.min(availableW / worldW, availableH / worldH), MIN_K, MAX_K);
  if (fittedK >= 0.28) {
    return {
      k: fittedK,
      x: padX + Math.max(0, (availableW - worldW * fittedK) / 2) - CLADOGRAM.minX * fittedK,
      y: (height - worldH * fittedK) / 2 - CLADOGRAM.minY * fittedK,
    };
  }

  const root = CLADOGRAM_INDEX.get(CLADOGRAM.rootId);
  const k = clamp(Math.min(width / 760, height / 620), 0.42, 0.85);
  return {
    k,
    x: 28 - (root?.x ?? 0) * k,
    y: height * 0.42 - (root?.y ?? 0) * k,
  };
}

function ageLabel(mya: number) {
  if (mya <= 0) return "Heute lebende Gruppe";
  return `vor rund ${mya} Mio. Jahren`;
}

function scientificStyle(node: CladeNode) {
  const italic = node.rank === "Gattung" || node.rank === "Art";
  return italic ? "italic" : undefined;
}

export function CladogramExplorer() {
  const frameRef = useRef<HTMLDivElement>(null);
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

  const [view, setView] = useState<View>(INITIAL_VIEW);
  const [ready, setReady] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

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

  function reveal(id: string) {
    const node = CLADOGRAM_INDEX.get(id);
    const { w, h } = sizeRef.current;
    if (!node || w === 0 || h === 0) return;
    const current = viewRef.current;
    const sx = current.x + node.x * current.k;
    const sy = current.y + node.y * current.k;
    const margin = 72;
    let x = current.x;
    let y = current.y;
    if (sx < margin) x += margin - sx;
    if (sx > w - margin - 150) x -= sx - (w - margin - 150);
    if (sy < margin) y += margin - sy;
    if (sy > h - margin - 40) y -= sy - (h - margin - 40);
    if (x !== current.x || y !== current.y) animateTo({ ...current, x, y });
  }

  function selectNode(id: string) {
    setSelected(id);
    reveal(id);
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
        commit(viewFit(rect.width, rect.height));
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
    animateTo(viewFit(w, h));
  }

  function showEugenia() {
    const node = CLADOGRAM_INDEX.get(CLADOGRAM.focusId);
    const { w, h } = sizeRef.current;
    if (!node || w === 0 || h === 0) return;
    const k = clamp(Math.max(viewRef.current.k, 1.5), MIN_K, MAX_K);
    setSelected(node.id);
    animateTo({
      k,
      x: w * 0.34 - node.x * k,
      y: h * 0.46 - node.y * k,
    });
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
      selectNode(drag.nodeId);
    }
    if (pointers.current.size === 0) {
      dragRef.current = null;
      setGrabbing(false);
    }
  }

  const visibleLabels = useMemo(() => {
    const placed: { sx: number; sy: number }[] = [];
    const visible = new Set<string>();
    const sorted = [...CLADOGRAM.nodes].sort((a, b) => {
      if (a.id === selected) return -1;
      if (b.id === selected) return 1;
      return labelPriority(b) - labelPriority(a) || Number(b.focus) - Number(a.focus);
    });
    for (const node of sorted) {
      const force = node.id === selected;
      if (!force && !wantsLabel(node, view.k)) continue;
      const sx = node.x * view.k;
      const sy = node.y * view.k;
      const clash = placed.some((item) => Math.abs(item.sy - sy) < 52 && Math.abs(item.sx - sx) < 210);
      if (clash && !force) continue;
      placed.push({ sx, sy });
      visible.add(node.id);
    }
    return visible;
  }, [selected, view.k]);

  const selectedNode = selected ? CLADOGRAM_INDEX.get(selected) : undefined;
  const lineage = selected ? lineageOf(selected) : [];
  const quietEdges = CLADOGRAM.edges.filter((edge) => !edge.focus);
  const focusEdges = CLADOGRAM.edges.filter((edge) => edge.focus);
  const orderedNodes = [...CLADOGRAM.nodes].sort((a, b) => Number(a.tip) - Number(b.tip));
  const stroke = 1.35 / view.k;
  const focusStroke = 2.15 / view.k;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-cream text-ink">
      <header className="z-20 flex flex-col gap-3 border-b border-line bg-paper/95 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={showEugenia}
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
            aria-label="Interaktives Kladogramm. Ziehen zum Verschieben, Mausrad oder zwei Finger zum Zoomen. Knoten auswählen für eine Kurzinfo."
          >
            <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
              {CLADOGRAM.marks.map((mark) => (
                <g key={mark.id}>
                  <line
                    x1={mark.x}
                    x2={mark.x}
                    y1={108}
                    y2={CLADOGRAM.maxY - 24}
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
                const show = visibleLabels.has(node.id);
                const italic = scientificStyle(node);
                const hit = Math.min(18, Math.max(8, CLADOGRAM.leafGap * view.k * 0.42)) / view.k;
                const dot = (node.id === "eugenia" ? 6.5 : 4.6) / view.k;
                const labelFill = node.focus ? "#8d6432" : "#1b2c24";
                return (
                  <g
                    key={node.id}
                    data-node={node.id}
                    role="button"
                    tabIndex={0}
                    aria-pressed={active}
                    aria-label={`${node.common}. ${node.name}, ${node.rank}`}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        selectNode(node.id);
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
                      cx={node.x}
                      cy={node.y}
                      r={dot}
                      fill={node.id === "eugenia" || node.id.startsWith("eugenia-") ? "#8d6432" : "#fbf8f2"}
                      stroke={node.focus ? "#8d6432" : "#1a3c30"}
                      strokeWidth={1.4 / view.k}
                    />
                    {show ? (
                      <g transform={`translate(${node.x} ${node.y}) scale(${1 / view.k})`}>
                        <text
                          x={14}
                          y={node.tip ? -6 : -40}
                          fill={labelFill}
                          fontSize="14"
                          fontStyle={italic}
                          fontFamily="var(--font-fraunces), Georgia, serif"
                        >
                          {node.name}
                        </text>
                        <text
                          x={14}
                          y={node.tip ? 12 : -20}
                          fill="#3c5348"
                          fontSize="12"
                          fontFamily="var(--font-source), sans-serif"
                        >
                          {node.common}
                        </text>
                      </g>
                    ) : null}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <aside className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-start p-3 sm:p-4">
          <div className="pointer-events-auto max-h-[34vh] w-full overflow-auto rounded-3xl border border-line bg-paper/95 p-3 shadow-[0_18px_40px_-28px_rgba(26,60,48,0.45)] sm:max-h-[min(42vh,22rem)] sm:max-w-md sm:p-4">
            {selectedNode ? (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{selectedNode.rank}</p>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-full px-2 py-1 text-sm text-muted hover:text-forest"
                  >
                    Schließen
                  </button>
                </div>
                <h2
                  className={`mt-1 font-serif text-2xl text-forest ${scientificStyle(selectedNode) ?? ""}`}
                >
                  {selectedNode.name}
                </h2>
                <p className="text-sm text-ink">{selectedNode.common}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink">{selectedNode.summary}</p>
                <p className="mt-3 text-sm text-muted">{ageLabel(selectedNode.mya)}</p>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  {lineage.map((node) => node.common).join(" · ")}
                </p>
              </div>
            ) : (
              <div>
                <p className="font-serif text-lg text-forest">Basis der Landpflanzen</p>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  Links der Ursprung vor etwa 475 Mio. Jahren, rechts die Gegenwart. Ziehen zum Verschieben,
                  zoomen mit Mausrad, zwei Fingern oder +/−.
                </p>
              </div>
            )}
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Vereinfachtes Beispielkladogramm. Zeiten sind gerundete Orientierungswerte, keine vollständige Systematik.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
