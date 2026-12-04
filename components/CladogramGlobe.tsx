"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { commonName, italicName, taxonById, taxonCue, type UiLang } from "@/lib/cladogramData";
import { TaxonPortrait } from "@/components/PlantDetailModal";
import { lineColor, pointColor } from "@/lib/familyColor";
import { fill } from "@/lib/i18n";
import {
  CROWN_STEP,
  descendantIds,
  isCollapsible,
  labelPriority,
  pointAlong,
  streetRoute,
  type CladogramModel,
  type Point,
} from "@/lib/cladogram-layout";

export type GlobeHandle = {
  zoomBy: (factor: number) => void;
  reset: () => void;
  play: (id: string) => void;
  finish: () => void;
  stop: () => void;
  lookAt: (id: string) => void;
};

type Camera = { yaw: number; pitch: number; zoom: number };
type Sphere = { lat: number; lon: number };

const INITIAL: Camera = { yaw: 0, pitch: -0.48, zoom: 1 };
const ZOOM_MIN = 0.68;
const ZOOM_MAX = 22;
function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function sphereOf(x: number, y: number, model: CladogramModel): Sphere {
  const xSpan = Math.max(1, model.maxX - model.minX);
  const lonSpan = Math.PI * 1.98;
  const base = model.crownBaseY;
  const lat = y >= base ? -0.2 - Math.min(1, (y - base) / Math.max(1, model.maxY - base)) * 0.9 : -0.2 + ((base - y) / CROWN_STEP) * 0.048;
  return {
    lat,
    lon: ((x - model.minX) / xSpan - 0.5) * lonSpan,
  };
}

/** Zoom, bei dem benachbarte Blattspitzen auf dem Globus weit auseinanderliegen. */
function framingZoom(model: CladogramModel, px: number) {
  const tips = Math.max(2, model.nodes.filter((node) => node.tip).length);
  const angle = (Math.PI * 1.98) / (tips - 1);
  const gapAtOne = Math.max(80, px) * 0.42 * angle;
  return clamp(200 / Math.max(1, gapAtOne), 1.8, 16);
}

function cameraFor(sphere: Sphere, zoom: number): Camera {
  return { yaw: -sphere.lon, pitch: sphere.lat, zoom };
}

function lerpAngle(from: number, to: number, t: number) {
  const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + delta * t;
}

function animateCamera(
  from: Camera,
  to: Camera,
  ms: number,
  apply: (camera: Camera) => void,
  setFrame: (id: number) => void,
) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || ms <= 0) {
    apply(to);
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const raw = Math.min(1, (now - start) / ms);
    const t = 1 - (1 - raw) ** 3;
    apply({
      yaw: lerpAngle(from.yaw, to.yaw, t),
      pitch: from.pitch + (to.pitch - from.pitch) * t,
      zoom: from.zoom + (to.zoom - from.zoom) * t,
    });
    if (raw < 1) setFrame(requestAnimationFrame(step));
  };
  setFrame(requestAnimationFrame(step));
}

type Run = { d: string; z: number; street: boolean; onward: boolean; color: string | null };

function buildRuns(
  points: Point[],
  model: CladogramModel,
  project: (sphere: Sphere) => { sx: number; sy: number; z: number },
  street: boolean,
): Run[] {
  const samples: { sx: number; sy: number; z: number }[] = [];
  let previous: Sphere | null = null;
  for (const point of points) {
    const next = sphereOf(point.x, point.y, model);
    const steps = previous ? 6 : 1;
    for (let step = previous ? 1 : 0; step <= steps; step += 1) {
      const t = previous ? step / steps : 0;
      const sphere = previous
        ? { lat: previous.lat + (next.lat - previous.lat) * t, lon: lerpAngle(previous.lon, next.lon, t) }
        : next;
      samples.push(project(sphere));
    }
    previous = next;
  }
  if (samples.length < 2) return [];
  const d = samples.map((sample, index) => `${index === 0 ? "M" : "L"} ${sample.sx.toFixed(1)} ${sample.sy.toFixed(1)}`).join(" ");
  return [{ d, z: 1, street, onward: false, color: null }];
}

type GlobeProps = {
  model: CladogramModel;
  locale: UiLang;
  streetId: string | null;
  selected: string | null;
  pathIds: ReadonlySet<string>;
  species: string;
  groups: string;
  label: string;
  portraitLabel: string;
  onOpen: (id: string) => void;
  onPortrait: (id: string) => void;
  onToggle: (id: string) => void;
  onProgress: (t: number) => void;
  onDone: (id: string) => void;
};

export const CladogramGlobe = forwardRef<GlobeHandle, GlobeProps>(function CladogramGlobe(
  { model, locale, streetId, selected, pathIds, species, groups, label, portraitLabel, onOpen, onPortrait, onToggle, onProgress, onDone },
  ref,
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [camera, setCamera] = useState<Camera>(INITIAL);
  const [marker, setMarker] = useState<Sphere | null>(null);
  const cameraRef = useRef(camera);
  const modelRef = useRef(model);
  const callbacks = useRef({ onOpen, onToggle, onProgress, onDone, onPortrait });
  const motionRef = useRef(0);
  const rideRef = useRef<{ id: string; points: Point[]; follow: boolean; startZoom: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ dist: number } | null>(null);
  const dragRef = useRef<{
    x: number;
    y: number;
    originX: number;
    originY: number;
    pointerType: string;
    dist: number;
    moved: boolean;
    portraitId?: string;
  } | null>(null);
  const lastTap = useRef<{ id: string; at: number } | null>(null);
  cameraRef.current = camera;
  modelRef.current = model;

  useEffect(() => {
    callbacks.current = { onOpen, onToggle, onProgress, onDone, onPortrait };
  }, [onOpen, onToggle, onProgress, onDone, onPortrait]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const measure = () => {
      const rect = host.getBoundingClientRect();
      setSize({ w: rect.width, h: rect.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (rideRef.current) rideRef.current.follow = false;
      const dy = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      const factor = Math.exp(-dy * 0.0014);
      setCamera((current) => ({ ...current, zoom: clamp(current.zoom * factor, ZOOM_MIN, ZOOM_MAX) }));
    };
    host.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      host.removeEventListener("wheel", onWheel);
      if (motionRef.current) cancelAnimationFrame(motionRef.current);
    };
  }, []);

  function stopMotion() {
    if (motionRef.current) cancelAnimationFrame(motionRef.current);
    motionRef.current = 0;
  }

  function applyCamera(next: Camera) {
    cameraRef.current = next;
    setCamera(next);
  }

  useEffect(() => {
    if (!selected || rideRef.current) return;
    const node = model.nodes.find((item) => item.id === selected);
    if (!node) return;
    const from = cameraRef.current;
    const target = cameraFor(sphereOf(node.x, node.y, model), Math.max(from.zoom, framingZoom(model, Math.min(size.w, size.h) || 390)));
    stopMotion();
    animateCamera(from, target, 420, applyCamera, (id) => {
      motionRef.current = id;
    });
    // The globe aims at the active family whenever that family or its layout changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, selected, size.w, size.h]);

  useImperativeHandle(ref, () => ({
    zoomBy(factor: number) {
      if (rideRef.current) rideRef.current.follow = false;
      stopMotion();
      setCamera((current) => ({ ...current, zoom: clamp(current.zoom * factor, ZOOM_MIN, ZOOM_MAX) }));
    },
    reset() {
      if (rideRef.current) rideRef.current.follow = false;
      stopMotion();
      const from = cameraRef.current;
      const px = hostRef.current ? Math.min(hostRef.current.clientWidth, hostRef.current.clientHeight) : 390;
      const node = modelRef.current.nodes.find((item) => item.id === selected) ?? modelRef.current.nodes.find((item) => item.tip);
      const zoom = framingZoom(modelRef.current, px);
      const next = node ? cameraFor(sphereOf(node.x, node.y, modelRef.current), zoom) : { ...INITIAL, zoom };
      animateCamera(from, next, 340, applyCamera, (id) => {
        motionRef.current = id;
      });
    },
    lookAt(id: string) {
      const node = modelRef.current.nodes.find((item) => item.id === id);
      if (!node) return;
      stopMotion();
      const from = cameraRef.current;
      const target = cameraFor(sphereOf(node.x, node.y, modelRef.current), Math.max(from.zoom, framingZoom(modelRef.current, hostRef.current ? Math.min(hostRef.current.clientWidth, hostRef.current.clientHeight) : 390)));
      animateCamera(from, target, 420, applyCamera, (idFrame) => {
        motionRef.current = idFrame;
      });
    },
    play(id: string) {
      const currentModel = modelRef.current;
      const route = streetRoute(currentModel, id);
      stopMotion();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || route.points.length < 2) {
        const node = currentModel.nodes.find((item) => item.id === id);
        if (node) applyCamera(cameraFor(sphereOf(node.x, node.y, currentModel), Math.max(cameraRef.current.zoom, 1.35)));
        setMarker(null);
        callbacks.current.onDone(id);
        return;
      }
      const ride = { id, points: route.points, follow: true, startZoom: cameraRef.current.zoom };
      rideRef.current = ride;
      let startedAt = 0;
      const step = (now: number) => {
        if (rideRef.current !== ride) return;
        if (startedAt === 0) startedAt = now;
        const raw = Math.min(1, (now - startedAt) / Math.min(6400, Math.max(3200, route.points.length * 14)));
        const t = raw < 0.5 ? 2 * raw * raw : 1 - ((-2 * raw + 2) ** 2) / 2;
        const pos = pointAlong(ride.points, t);
        const sphere = sphereOf(pos.x, pos.y, modelRef.current);
        setMarker(sphere);
        callbacks.current.onProgress(t);
        if (ride.follow) {
          const endZoom = clamp(Math.max(ride.startZoom, 1.4), ZOOM_MIN, ZOOM_MAX);
          applyCamera(cameraFor(sphere, ride.startZoom + (endZoom - ride.startZoom) * t));
        }
        if (raw < 1) motionRef.current = requestAnimationFrame(step);
        else {
          rideRef.current = null;
          setMarker(null);
          callbacks.current.onDone(id);
        }
      };
      motionRef.current = requestAnimationFrame(step);
    },
    finish() {
      const ride = rideRef.current;
      if (!ride) return;
      rideRef.current = null;
      stopMotion();
      const pos = pointAlong(ride.points, 1);
      const sphere = sphereOf(pos.x, pos.y, modelRef.current);
      applyCamera(cameraFor(sphere, clamp(Math.max(ride.startZoom, 1.4), ZOOM_MIN, ZOOM_MAX)));
      setMarker(null);
      callbacks.current.onProgress(1);
      callbacks.current.onDone(ride.id);
    },
    stop() {
      rideRef.current = null;
      stopMotion();
      setMarker(null);
    },
  }));

  const radius = Math.min(size.w, size.h) * 0.42 * camera.zoom;
  const cx = size.w / 2;
  const cy = size.h / 2;

  function place(sphere: Sphere) {
    const lon = Math.atan2(Math.sin(sphere.lon + camera.yaw), Math.cos(sphere.lon + camera.yaw));
    const drop = Math.min(size.h * 0.38, 280);
    return {
      sx: cx + lon * radius,
      sy: cy - (sphere.lat - camera.pitch) * radius + drop,
      z: 1,
    };
  }

  const streetMode = Boolean(streetId);
  const onwardIds = useMemo(() => descendantIds(model.nodes, streetId), [model.nodes, streetId]);
  const runs = size.w
    ? model.edges.flatMap((edge) =>
        buildRuns(edge.points, model, place, pathIds.has(edge.targetId)).map((run) => ({
          ...run,
          color: lineColor(edge.targetId),
          onward: onwardIds.has(edge.targetId),
        })),
      )
    : [];
  runs.sort((a, b) => a.z - b.z);

  const nodes = size.w
    ? model.nodes
        .map((node) => ({ node, ...place(sphereOf(node.x, node.y, model)) }))
        .filter((item) => item.sx > -280 && item.sx < size.w + 280 && item.sy > -280 && item.sy < size.h + 280)
        .sort((a, b) => a.z - b.z)
    : [];

  const labels = new Set<string>();
  const placed: { sx: number; sy: number }[] = [];
  const labelCandidates = [...nodes].sort((a, b) => {
    const aPin = a.node.id === selected ? 1 : 0;
    const bPin = b.node.id === selected ? 1 : 0;
    const aPath = pathIds.has(a.node.id) ? 1 : 0;
    const bPath = pathIds.has(b.node.id) ? 1 : 0;
    return bPin - aPin || bPath - aPath || labelPriority(b.node, pathIds.has(b.node.id)) - labelPriority(a.node, pathIds.has(a.node.id));
  });
  for (const item of labelCandidates) {
    const priority = labelPriority(item.node, pathIds.has(item.node.id));
    const onPath = pathIds.has(item.node.id);
    const visible = onPath || item.node.id === selected || priority >= 46 || camera.zoom >= 1.2;
    if (!visible) continue;
    if (placed.some((spot) => Math.abs(spot.sx - item.sx) < 176 && Math.abs(spot.sy - item.sy) < 104)) continue;
    placed.push({ sx: item.sx, sy: item.sy });
    labels.add(item.node.id);
  }

  const portraits: { id: string; sx: number; sy: number; size: number }[] = [];
  if (camera.zoom >= 1.45) {
    const spots: { sx: number; sy: number }[] = [];
    const ranked = [...nodes].filter((item) => item.node.tip);
    for (const item of ranked) {
      const tile = clamp(30 + camera.zoom * 1.2, 30, 56);
      const top = item.sy - tile - 78;
      if (item.sx < 4 || item.sx > size.w - 4 || top < 4 || item.sy > size.h - 8) continue;
      if (spots.some((spot) => Math.hypot(spot.sx - item.sx, spot.sy - item.sy) < tile + 36)) continue;
      spots.push({ sx: item.sx, sy: item.sy });
      portraits.push({ id: item.node.id, sx: item.sx - tile / 2, sy: top, size: tile });
    }
  }

  const markerPoint = marker ? place(marker) : null;

  function hitTest(clientX: number, clientY: number) {
    const rect = hostRef.current?.getBoundingClientRect();
    if (!rect) return undefined;
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    let best: { id: string; z: number; dist: number } | undefined;
    for (const item of nodes) {
      if (item.z < 0.02) continue;
      const dist = Math.hypot(item.sx - sx, item.sy - sy);
      const reach = 16;
      if (dist > reach) continue;
      if (!best || item.z > best.z || (Math.abs(item.z - best.z) < 0.05 && dist < best.dist)) {
        best = { id: item.node.id, z: item.z, dist };
      }
    }
    return best?.id;
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    hostRef.current?.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const portraitId = (event.target as Element).closest?.("[data-portrait]")?.getAttribute("data-portrait") ?? undefined;
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      originX: event.clientX,
      originY: event.clientY,
      pointerType: event.pointerType,
      dist: 0,
      moved: pointers.current.size > 1,
      portraitId: pointers.current.size > 1 ? undefined : portraitId,
    };
    if (pointers.current.size >= 2) pinchRef.current = null;
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    stopMotion();
    if (pointers.current.size >= 2) {
      const points = [...pointers.current.values()];
      const dist = Math.max(1, Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y));
      if (pinchRef.current) {
        const factor = dist / pinchRef.current.dist;
        if (rideRef.current) rideRef.current.follow = false;
        setCamera((current) => ({ ...current, zoom: clamp(current.zoom * factor, ZOOM_MIN, ZOOM_MAX) }));
      }
      pinchRef.current = { dist };
      if (dragRef.current) dragRef.current.moved = true;
      return;
    }
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.dist += Math.hypot(dx, dy);
    const slop = drag.pointerType === "mouse" ? 6 : 14;
    if (drag.dist > slop) drag.moved = true;
    if (!drag.moved) return;
    if (rideRef.current) rideRef.current.follow = false;
    setCamera((current) => {
      const pan = 1 / Math.max(1, current.zoom);
      return {
        ...current,
        yaw: current.yaw + dx * 0.0075 * pan,
        pitch: clamp(current.pitch + dy * 0.006 * pan, -1.2, 1.05),
      };
    });
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinchRef.current = null;
    if (drag && pointers.current.size === 0) {
      const slop = drag.pointerType === "mouse" ? 6 : 14;
      if (Math.hypot(event.clientX - drag.originX, event.clientY - drag.originY) > slop) drag.moved = true;
    }
    if (drag && !drag.moved && pointers.current.size === 0) {
      if (drag.portraitId) {
        callbacks.current.onPortrait(drag.portraitId);
      } else {
      const id = hitTest(event.clientX, event.clientY);
      if (id) {
        const now = event.timeStamp;
        const previous = lastTap.current;
        if (previous && previous.id === id && now - previous.at < 420 && isCollapsible(id)) {
          lastTap.current = null;
          callbacks.current.onToggle(id);
        } else {
          lastTap.current = { id, at: now };
          callbacks.current.onOpen(id);
        }
      }
      }
    }
    if (pointers.current.size === 0) dragRef.current = null;
  }

  return (
    <div
      ref={hostRef}
      className="contain-inline relative h-full w-full min-w-0 max-w-full touch-none overflow-hidden select-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {size.w > 0 ? (
        <>
        <svg className="block h-full w-full" role="application" aria-label={label}>
          <rect width={size.w} height={size.h} fill="var(--cream)" />
            {runs.map((run, index) =>
              run.street && streetMode ? (
                <g key={`s-${index}`}>
                  <path d={run.d} fill="none" stroke="var(--chart-street-glow)" strokeWidth={8 + run.z * 4} strokeOpacity={0.5 + run.z * 0.35} strokeLinejoin="round" />
                  <path d={run.d} fill="none" stroke="var(--chart-street)" strokeWidth={2.4} strokeLinejoin="round" />
                </g>
              ) : (
                <path
                  key={`e-${index}`}
                  d={run.d}
                  fill="none"
                  stroke={
                    run.onward && streetMode
                      ? "var(--chart-street)"
                      : run.street
                        ? "var(--chart-gold)"
                        : streetMode
                          ? "var(--chart-line-dim)"
                          : (run.color ?? "var(--chart-line)")
                  }
                  strokeWidth={1.15}
                  strokeOpacity={streetMode && !run.street && !run.onward ? 0.45 : 0.4 + run.z * 0.6}
                  strokeLinejoin="round"
                />
              ),
            )}
            {nodes.map((item) => {
              const depth = clamp((item.z + 0.25) / 1.25, 0, 1);
              const onPath = pathIds.has(item.node.id);
              const active = item.node.id === selected || item.node.id === streetId;
              const dot = (active ? 6.2 : 3.1 + depth * 2.4) * (0.82 + camera.zoom * 0.12);
              const taxon = taxonById(item.node.id);
              const taxonCommon = taxon ? commonName(taxon, locale) : item.node.common;
              const showCommon = labels.has(item.node.id) && taxonCommon !== item.node.name && camera.zoom >= 4.2 && item.z > 0.62;
              const badge =
                item.node.collapsed && item.node.hiddenSpecies > 0
                  ? fill(species, { n: item.node.hiddenSpecies })
                  : item.node.collapsed && item.node.hiddenTips > 0
                    ? fill(groups, { n: item.node.hiddenTips })
                    : "";
              const rawCue =
                taxon && labels.has(item.node.id) && !badge && camera.zoom >= 6.5
                  ? taxonCue(taxon, locale)
                  : undefined;
              const cue = rawCue && rawCue.length > 28 ? `${rawCue.slice(0, 26).trimEnd()}…` : rawCue;
              const quiet = streetMode && !onPath && !onwardIds.has(item.node.id);
              const accent = pointColor(item.node.id, onPath, streetMode);
              return (
                <g key={item.node.id} opacity={quiet ? 0.22 + depth * 0.18 : 0.16 + depth * 0.84}>
                  <circle
                    cx={item.sx}
                    cy={item.sy}
                    r={dot}
                    fill={accent}
                    stroke={accent}
                    strokeWidth={1.4}
                  />
                  {labels.has(item.node.id) ? (
                    <g pointerEvents="none">
                      {(() => {
                        const nameWidth = item.node.name.length * 7.1;
                        const commonWidth = showCommon ? taxonCommon.length * 6.1 : 0;
                        const width = Math.max(42, nameWidth, commonWidth) + 14;
                        const height = showCommon ? 38 : 22;
                        const x = item.sx + Math.max(10, dot) + 6;
                        const y = item.sy + Math.max(8, dot) + 4;
                        const cueWidth = cue ? cue.length * 5.6 + 14 : 0;
                        return (
                          <g>
                            <rect x={x} y={y} width={width} height={height} rx={8} fill="var(--chart-paper)" fillOpacity={0.94} stroke="var(--line)" strokeOpacity={0.4} />
                            <text
                              x={x + width / 2}
                              y={y + 15}
                              textAnchor="middle"
                              fill={streetMode && onPath ? "var(--chart-street)" : onPath ? "var(--chart-gold)" : "var(--chart-label)"}
                              fontSize={item.z > 0.72 ? 13 : 11}
                              fontStyle={italicName(item.node.rank) ? "italic" : "normal"}
                              fontFamily="var(--font-sans), ui-sans-serif, sans-serif"
                              fontWeight={600}
                            >
                              {item.node.name}
                            </text>
                            {showCommon ? (
                              <text
                                x={x + width / 2}
                                y={y + 30}
                                textAnchor="middle"
                                fill="var(--chart-muted)"
                                fontSize={11}
                                fontFamily="var(--font-sans), ui-sans-serif, sans-serif"
                              >
                                {taxonCommon}
                              </text>
                            ) : null}
                            {cue ? (
                              <g>
                                <rect x={x} y={y + height + 4} width={cueWidth} height={18} rx={8} fill="var(--chart-paper)" fillOpacity={0.94} />
                                <text
                                  x={x + cueWidth / 2}
                                  y={y + height + 17}
                                  textAnchor="middle"
                                  fill="var(--chart-muted)"
                                  fontSize={10}
                                  fontFamily="var(--font-sans), ui-sans-serif, sans-serif"
                                >
                                  {cue}
                                </text>
                              </g>
                            ) : null}
                          </g>
                        );
                      })()}
                      {badge ? (
                        <g>
                          <rect
                            x={item.sx + Math.max(10, dot) + 6}
                            y={item.sy + Math.max(8, dot) + 4 + (showCommon ? 38 : 22) + (cue ? 26 : 4)}
                            width={badge.length * 6.2 + 16}
                            height={16}
                            rx={8}
                            fill="var(--chart-badge)"
                          />
                          <text
                            x={item.sx + Math.max(10, dot) + 6 + badge.length * 3.1 + 8}
                            y={item.sy + Math.max(8, dot) + 4 + (showCommon ? 38 : 22) + (cue ? 26 : 4) + 12}
                            textAnchor="middle"
                            fill="var(--chart-badge-ink)"
                            fontSize={10}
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
            {markerPoint ? (
              <g>
                <circle cx={markerPoint.sx} cy={markerPoint.sy} r={11} fill="var(--chart-street)" opacity={0.28} />
                <circle cx={markerPoint.sx} cy={markerPoint.sy} r={5.2} fill="var(--chart-street)" stroke="var(--chart-paper)" strokeWidth={1.7} />
              </g>
            ) : null}
        </svg>
        {portraits.length > 0 ? (
          <div className="pointer-events-none absolute inset-0 z-10">
            {portraits.map((item) => {
              const record = taxonById(item.id);
              if (!record) return null;
              return (
                <div key={item.id} className="absolute" style={{ left: item.sx, top: item.sy }}>
                  <TaxonPortrait
                    taxon={record}
                    size={item.size}
                    stem={78}
                    accent={pointColor(item.id, pathIds.has(item.id), streetMode)}
                    label={`${portraitLabel}: ${record.name}`}
                    onOpen={() => onPortrait(item.id)}
                  />
                </div>
              );
            })}
          </div>
        ) : null}
        </>
      ) : null}
    </div>
  );
});
