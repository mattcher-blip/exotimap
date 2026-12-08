"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { italicName, taxonById, type UiLang } from "@/lib/cladogramData";
import { TaxonPortrait } from "@/components/PlantDetailModal";
import { lineColor, pointColor } from "@/lib/familyColor";
import { fill } from "@/lib/i18n";
import {
  CROWN_STEP,
  descendantIds,
  isCollapsible,
  displayName,
  easeInOut,
  fadeIn,
  introClock,
  labelPriority,
  openingRide,
  packPortraitRows,
  pointAlong,
  PORTRAIT_BLEED_X,
  PORTRAIT_BLEED_Y,
  PORTRAIT_FOOTER,
  PORTRAIT_SHELF_SIZE,
  streetRoute,
  type CladogramModel,
  type Point,
} from "@/lib/cladogram-layout";

export type GlobeHandle = {
  zoomBy: (factor: number) => void;
  reset: (immediate?: boolean) => void;
  play: (id: string) => void;
  finish: () => void;
  stop: () => void;
  lookAt: (id: string, placement?: "overview" | "near") => void;
  aim: (id: string) => void;
  intro: (id: string) => void;
};

type Camera = { yaw: number; pitch: number; zoom: number };
type Sphere = { lat: number; lon: number };

const INITIAL: Camera = { yaw: 0, pitch: -0.2, zoom: 1 };
const ZOOM_MIN = 0.72;
const ZOOM_MAX = 22;
/** Zähler-Kreise bleiben im weiten Ausschnitt aus und blenden erst beim Heranzoomen ein. */
const COUNTER_ZOOM_IN = 4.8;
const COUNTER_ZOOM_FULL = 6.4;
const LON_SPAN = 2.5;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function sphereOf(x: number, y: number, model: CladogramModel): Sphere {
  const xSpan = Math.max(1, model.maxX - model.minX);
  const base = model.crownBaseY;
  const lat =
    y >= base
      ? -0.28 - Math.min(1, (y - base) / Math.max(1, model.maxY - base)) * 0.82
      : Math.min(1.05, -0.28 + ((base - y) / CROWN_STEP) * 0.098);
  return {
    lat,
    lon: ((x - model.minX) / xSpan - 0.5) * LON_SPAN,
  };
}

function clusterOwns(id: string | null | undefined, genusId: string | undefined, clusterId: string) {
  if (!id) return false;
  if (id === clusterId || (genusId !== undefined && id === genusId)) return true;
  let current = taxonById(id);
  for (let step = 0; current && step < 16; step += 1) {
    if (genusId && (current.id === genusId || current.parentId === genusId)) return true;
    current = current.parentId ? taxonById(current.parentId) : undefined;
  }
  return false;
}

function cameraFor(sphere: Sphere, zoom: number, pitchOffset: number): Camera {
  return { yaw: -sphere.lon, pitch: sphere.lat + pitchOffset, zoom };
}

/** Start und Reset: Familie unten links, die Krone nach oben und weit nach rechts. */
function openingCamera(sphere: Sphere, width: number, height: number): Camera {
  const zoom = clamp(Math.min(width, height) / 255, 1.6, 3.15);
  return { yaw: -sphere.lon - 0.5, pitch: sphere.lat + 0.32, zoom };
}

function nearCamera(sphere: Sphere, width: number, height: number): Camera {
  const zoom = clamp(Math.min(width, height) / 72, 10.5, 15.5);
  const reserve = Math.min(88, height * 0.12);
  const availH = Math.max(1, height - reserve);
  const radius = Math.min(width, availH) * 0.4 * zoom;
  const cy = availH * 0.56;
  const sine = clamp((availH * 0.48 - cy) / Math.max(1, radius), -0.85, 0.85);
  return cameraFor(sphere, zoom, Math.asin(sine));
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
  onDone?: () => void,
) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || ms <= 0) {
    apply(to);
    onDone?.();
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
    else onDone?.();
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
  const runs: Run[] = [];
  let samples: { sx: number; sy: number }[] = [];
  const flush = () => {
    if (samples.length >= 2) {
      const d = samples.map((sample, index) => `${index === 0 ? "M" : "L"} ${sample.sx.toFixed(1)} ${sample.sy.toFixed(1)}`).join(" ");
      runs.push({ d, z: 1, street, onward: false, color: null });
    }
    samples = [];
  };
  let previous: Sphere | null = null;
  for (const point of points) {
    const next = sphereOf(point.x, point.y, model);
    const steps = previous ? 6 : 1;
    for (let step = previous ? 1 : 0; step <= steps; step += 1) {
      const t = previous ? step / steps : 0;
      const sphere = previous
        ? { lat: previous.lat + (next.lat - previous.lat) * t, lon: lerpAngle(previous.lon, next.lon, t) }
        : next;
      const placed = project(sphere);
      if (placed.z < 0.04) {
        flush();
        continue;
      }
      samples.push(placed);
    }
    previous = next;
  }
  flush();
  return runs;
}

type GlobeProps = {
  model: CladogramModel;
  locale: UiLang;
  streetId: string | null;
  focusTarget: string | null;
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
  onIntroEnd?: () => void;
  graftIds?: ReadonlySet<string>;
  filterIds?: ReadonlySet<string> | null;
};

export const CladogramGlobe = forwardRef<GlobeHandle, GlobeProps>(function CladogramGlobe(
  { model, streetId, focusTarget, selected, pathIds, species, groups, label, portraitLabel, onOpen, onPortrait, onToggle, onProgress, onDone, onIntroEnd, graftIds, filterIds },
  ref,
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [camera, setCamera] = useState<Camera>(INITIAL);
  const [marker, setMarker] = useState<Sphere | null>(null);
  const cameraRef = useRef(camera);
  const adjustedRef = useRef(false);
  const modelRef = useRef(model);
  const callbacks = useRef({ onOpen, onToggle, onProgress, onDone, onPortrait, onIntroEnd });
  const motionRef = useRef(0);
  const introRef = useRef(0);
  const openingActive = useRef(false);
  const introPlayed = useRef(false);
  const introPoints = useRef<Point[] | null>(null);
  const introOrangeRef = useRef(0);
  const [introOrange, setIntroOrange] = useState(0);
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
    callbacks.current = { onOpen, onToggle, onProgress, onDone, onPortrait, onIntroEnd };
  }, [onOpen, onToggle, onProgress, onDone, onPortrait, onIntroEnd]);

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
      adjustedRef.current = true;
      stopMotion();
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

  function stopMotion(notifyIntro = true) {
    const opening = openingActive.current;
    introRef.current += 1;
    if (motionRef.current) cancelAnimationFrame(motionRef.current);
    motionRef.current = 0;
    if (introPoints.current || introOrangeRef.current > 0) {
      introPoints.current = null;
      introOrangeRef.current = 0;
      setIntroOrange(0);
    }
    if (!opening) return;
    openingActive.current = false;
    if (notifyIntro) callbacks.current.onIntroEnd?.();
  }

  function applyCamera(next: Camera) {
    cameraRef.current = next;
    setCamera(next);
  }

  function beginIntro(targetId: string) {
    const currentModel = modelRef.current;
    const node = currentModel.nodes.find((item) => item.id === targetId);
    const box = hostRef.current?.getBoundingClientRect();
    const width = box?.width || size.w || 390;
    const height = box?.height || size.h || 640;
    if (!node) return;
    const target = openingCamera(sphereOf(node.x, node.y, currentModel), width, height);
    stopMotion(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const points = openingRide(currentModel, node.id);
    if (reduced || points.length < 2) {
      applyCamera(target);
      callbacks.current.onIntroEnd?.();
      return;
    }
    const token = introRef.current;
    openingActive.current = true;
    const startZoom = clamp(Math.min(width, height) / 160, 4.2, 5.4);
    const tip = points[0];
    const familyPoint = points[points.length - 1];
    const closeOn = (point: Point) => cameraFor(sphereOf(point.x, point.y, currentModel), startZoom, 0.08);
    const familyClose = closeOn(familyPoint);
    introPoints.current = points;
    introOrangeRef.current = 0;
    const startedAt = performance.now();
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
        applyCamera(closeOn(pointAlong(points, easeInOut(clock.ride))));
      } else if (clock.phase === 3) {
        if (!heldFamily) {
          heldFamily = true;
          applyCamera(familyClose);
        }
      } else if (clock.phase === 4) {
        const blend = easeInOut(clock.settle);
        applyCamera({
          yaw: lerpAngle(familyClose.yaw, target.yaw, blend),
          pitch: familyClose.pitch + (target.pitch - familyClose.pitch) * blend,
          zoom: familyClose.zoom + (target.zoom - familyClose.zoom) * blend,
        });
      } else {
        applyCamera(closeOn(tip));
      }
    };
    const step = (now: number) => {
      if (introRef.current !== token) return;
      const clock = introClock(now - startedAt);
      place(clock);
      if (!clock.done) motionRef.current = requestAnimationFrame(step);
      else {
        openingActive.current = false;
        introRef.current = 0;
        introPoints.current = null;
        paintOrange(0);
        applyCamera(target);
        callbacks.current.onIntroEnd?.();
      }
    };
    place(introClock(0));
    motionRef.current = requestAnimationFrame(step);
  }

  useEffect(() => {
    if (rideRef.current || streetId || introRef.current !== 0 || size.w < 2 || size.h < 2 || adjustedRef.current) return;
    const node =
      model.nodes.find((item) => item.id === selected && item.rank === "family") ??
      model.nodes.find((item) => item.rank === "family");
    if (!node) return;
    if (introPlayed.current) {
      const target = openingCamera(sphereOf(node.x, node.y, model), size.w, size.h);
      const from = cameraRef.current;
      const settled =
        Math.abs(from.zoom - target.zoom) < 0.02 &&
        Math.abs(from.yaw - target.yaw) < 0.02 &&
        Math.abs(from.pitch - target.pitch) < 0.02;
      if (settled) return;
      stopMotion();
      animateCamera(from, target, 700, applyCamera, (id) => {
        motionRef.current = id;
      });
      return;
    }
    introPlayed.current = true;
    beginIntro(node.id);
    // Pause on the top picture, drive the orange line to the family, fade it, then ease to the opening crop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, size.w, size.h, streetId]);

  useEffect(() => {
    if (!focusTarget || size.w < 2 || size.h < 2 || adjustedRef.current) return;
    const node = model.nodes.find((item) => item.id === focusTarget);
    if (!node) return;
    const box = hostRef.current?.getBoundingClientRect();
    const width = box?.width || size.w;
    const height = box?.height || size.h;
    const sphere = sphereOf(node.x, node.y, model);
    const framingFamily = node.rank === "family";
    if (framingFamily && introRef.current !== 0) return;
    if (!framingFamily) adjustedRef.current = true;
    const target = framingFamily ? openingCamera(sphere, width, height) : nearCamera(sphere, width, height);
    stopMotion();
    animateCamera(cameraRef.current, target, 420, applyCamera, (id) => {
      motionRef.current = id;
    });
    // A view switch focuses the current target in the upper part of the globe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTarget, size.w, size.h]);

  useImperativeHandle(ref, () => ({
    zoomBy(factor: number) {
      if (rideRef.current) rideRef.current.follow = false;
      adjustedRef.current = true;
      stopMotion();
      setCamera((current) => ({ ...current, zoom: clamp(current.zoom * factor, ZOOM_MIN, ZOOM_MAX) }));
    },
    reset(immediate = false) {
      if (rideRef.current) rideRef.current.follow = false;
      rideRef.current = null;
      adjustedRef.current = true;
      stopMotion();
      setMarker(null);
      const from = cameraRef.current;
      const node =
        modelRef.current.nodes.find((item) => item.id === selected && item.rank === "family") ??
        modelRef.current.nodes.find((item) => item.rank === "family") ??
        modelRef.current.nodes.find((item) => item.id === selected);
      const box = hostRef.current?.getBoundingClientRect();
      if (!box || box.width < 2 || box.height < 2) {
        adjustedRef.current = false;
        return;
      }
      const next = node
        ? openingCamera(sphereOf(node.x, node.y, modelRef.current), box.width, box.height)
        : INITIAL;
      animateCamera(from, next, immediate ? 0 : 800, applyCamera, (id) => {
        motionRef.current = id;
      }, () => {
        adjustedRef.current = false;
      });
    },
    lookAt(id: string, placement: "overview" | "near" = "near") {
      const node = modelRef.current.nodes.find((item) => item.id === id);
      if (!node) return;
      stopMotion();
      const from = cameraRef.current;
      const box = hostRef.current?.getBoundingClientRect();
      const overview = placement === "overview";
      const target = overview
        ? openingCamera(sphereOf(node.x, node.y, modelRef.current), box?.width ?? 390, box?.height ?? 640)
        : nearCamera(sphereOf(node.x, node.y, modelRef.current), box?.width ?? 390, box?.height ?? 640);
      adjustedRef.current = !overview;
      animateCamera(from, target, 420, applyCamera, (idFrame) => {
        motionRef.current = idFrame;
      });
    },
    aim(id: string) {
      const node = modelRef.current.nodes.find((item) => item.id === id);
      if (!node) return;
      if (rideRef.current) rideRef.current.follow = false;
      adjustedRef.current = true;
      stopMotion();
      const from = cameraRef.current;
      const box = hostRef.current?.getBoundingClientRect();
      const framed = nearCamera(sphereOf(node.x, node.y, modelRef.current), box?.width ?? 390, box?.height ?? 640);
      animateCamera(from, { yaw: framed.yaw, pitch: framed.pitch, zoom: from.zoom }, 420, applyCamera, (idFrame) => {
        motionRef.current = idFrame;
      });
    },
    play(id: string) {
      const currentModel = modelRef.current;
      const route = streetRoute(currentModel, id);
      adjustedRef.current = true;
      stopMotion();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || route.points.length < 2) {
        const node = currentModel.nodes.find((item) => item.id === id);
        if (node) {
          const box = hostRef.current?.getBoundingClientRect();
          applyCamera(nearCamera(sphereOf(node.x, node.y, currentModel), box?.width ?? 390, box?.height ?? 640));
        }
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
          const box = hostRef.current?.getBoundingClientRect();
          const end = nearCamera(sphere, box?.width ?? 390, box?.height ?? 640);
          applyCamera({
            yaw: end.yaw,
            pitch: sphere.lat + (end.pitch - sphere.lat) * t,
            zoom: ride.startZoom + (end.zoom - ride.startZoom) * t,
          });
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
      const box = hostRef.current?.getBoundingClientRect();
      applyCamera(nearCamera(sphere, box?.width ?? 390, box?.height ?? 640));
      setMarker(null);
      callbacks.current.onProgress(1);
      callbacks.current.onDone(ride.id);
    },
    intro(id: string) {
      rideRef.current = null;
      setMarker(null);
      beginIntro(id);
    },
    stop() {
      rideRef.current = null;
      stopMotion();
      setMarker(null);
    },
  }));

  const reserve = Math.min(88, size.h * 0.12);
  const availH = Math.max(1, size.h - reserve);
  const radius = Math.min(size.w, availH) * 0.4 * camera.zoom;
  const cx = size.w / 2;
  const cy = availH * 0.56;

  function place(sphere: Sphere) {
    const lon = Math.atan2(Math.sin(sphere.lon + camera.yaw), Math.cos(sphere.lon + camera.yaw));
    const cosLat = Math.cos(sphere.lat);
    const sinLat = Math.sin(sphere.lat);
    const x = cosLat * Math.sin(lon);
    const y0 = sinLat;
    const z0 = cosLat * Math.cos(lon);
    const cosP = Math.cos(camera.pitch);
    const sinP = Math.sin(camera.pitch);
    const y = y0 * cosP - z0 * sinP;
    const z = y0 * sinP + z0 * cosP;
    return {
      sx: cx + x * radius,
      sy: cy - y * radius,
      z,
    };
  }

  function introScreenPath(points: Point[]) {
    let d = "";
    let open = false;
    for (const point of points) {
      const at = place(sphereOf(point.x, point.y, model));
      if (at.z <= 0.02) {
        open = false;
        continue;
      }
      d += `${open ? "L" : "M"}${at.sx.toFixed(1)} ${at.sy.toFixed(1)}`;
      open = true;
    }
    return d;
  }

  const streetMode = Boolean(streetId);
  const introD = introPoints.current && introOrange > 0.015 && !streetMode ? introScreenPath(introPoints.current) : "";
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
        .filter((item) => item.z > 0.05 && item.sx > -PORTRAIT_BLEED_X && item.sx < size.w + PORTRAIT_BLEED_X && item.sy > -PORTRAIT_BLEED_Y && item.sy < size.h + PORTRAIT_BLEED_Y)
        .sort((a, b) => a.z - b.z)
    : [];

  const labels = new Set<string>();
  const placed: { sx: number; sy: number; span: number }[] = [];
  const labelCandidates = [...nodes].sort((a, b) => {
    const aPin = a.node.id === streetId ? 1 : 0;
    const bPin = b.node.id === streetId ? 1 : 0;
    const aPath = pathIds.has(a.node.id) ? 1 : 0;
    const bPath = pathIds.has(b.node.id) ? 1 : 0;
    return bPin - aPin || bPath - aPath || labelPriority(b.node, pathIds.has(b.node.id)) - labelPriority(a.node, pathIds.has(a.node.id));
  });
  for (const item of labelCandidates) {
    if (item.node.remainder) continue;
    const priority = labelPriority(item.node, pathIds.has(item.node.id));
    const onPath = pathIds.has(item.node.id);
    const visible = onPath || item.node.id === selected || priority >= 46 || camera.zoom >= 1.2;
    if (!visible) continue;
    const span = 18 + displayName(item.node.name).length * 7.2;
    if (item.sy + 14 + span > size.h - 76) continue;
    const pin = item.node.id === streetId;
    const clash = placed.some(
      (spot) => Math.abs(spot.sx - item.sx) < 22 && spot.sy < item.sy + span && item.sy < spot.sy + spot.span,
    );
    if (clash && !pin) continue;
    placed.push({ sx: item.sx, sy: item.sy, span });
    labels.add(item.node.id);
  }

  const portraits: { id: string; sx: number; sy: number; size: number; stem: number }[] = [];
  if (camera.zoom >= 0.92 || streetId) {
    const reserved: { x: number; y: number; size: number }[] = [];
    const pinned = streetId ? model.nodes.find((node) => node.id === streetId && node.tip && !node.remainder && node.rank !== "family") : undefined;
    if (pinned) {
      const at = place(sphereOf(pinned.x, pinned.y, model));
      if (at.z > 0.02) {
        const tile = clamp(78 + camera.zoom * 7, 104, 148);
        let stem = 28;
        let top = at.sy - tile - stem;
        const footerTop = size.h - PORTRAIT_FOOTER;
        if (top + tile > footerTop) {
          const lifted = footerTop - tile;
          const nextStem = at.sy - (lifted + tile);
          if (nextStem >= 6 && nextStem <= 96) {
            top = lifted;
            stem = nextStem;
          }
        }
        if (top + tile <= footerTop) {
          const box = { x: at.sx - tile / 2, y: top, size: tile };
          portraits.push({ id: pinned.id, sx: box.x, sy: box.y, size: tile, stem });
          reserved.push(box);
        }
      }
    }
    const shelf = PORTRAIT_SHELF_SIZE;
    const packed = packPortraitRows(
      nodes.flatMap((item) => {
        const node = item.node;
        if (node.remainder || node.rank === "family" || node.id === pinned?.id) return [];
        const species = node.rank === "species";
        const group = node.rank === "genus" || node.rank === "subgenus" || node.rank === "section" || node.rank === "subfamily";
        const clade = node.rank === "clade";
        if (!species && !group && !clade) return [];
        return [
          {
            id: node.id,
            sx: item.sx,
            sy: item.sy,
            tier: species ? 0 : group ? 1 : 2,
            sizes: species ? [shelf, 40, 32, 24, 18] : group ? [40, 32, 24, 18] : [32, 24, 18],
          },
        ];
      }),
      { width: size.w, height: size.h, bleedX: PORTRAIT_BLEED_X, bleedY: PORTRAIT_BLEED_Y, bottom: PORTRAIT_FOOTER },
      placed.map((label) => ({ x: label.sx - 12, y: label.sy, w: 24, h: label.span })),
      reserved,
    );
    for (const item of packed) portraits.push({ id: item.id, sx: item.x, sy: item.y, size: item.size, stem: item.stem });
  }

  const markerPoint = marker ? place(marker) : null;
  const counterFade = fadeIn(camera.zoom, COUNTER_ZOOM_IN, COUNTER_ZOOM_FULL);

  function hitTest(clientX: number, clientY: number) {
    const rect = hostRef.current?.getBoundingClientRect();
    if (!rect) return undefined;
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    let best: { id: string; z: number; dist: number } | undefined;
    for (const item of nodes) {
      if (item.z < 0.02) continue;
      if (item.node.remainder && counterFade < 0.35) continue;
      const dist = Math.hypot(item.sx - sx, item.sy - sy);
      const reach = item.node.remainder ? 24 : 16;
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
    if (pointers.current.size >= 2) {
      stopMotion();
      const points = [...pointers.current.values()];
      const dist = Math.max(1, Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y));
      if (pinchRef.current) {
        const factor = dist / pinchRef.current.dist;
        if (rideRef.current) rideRef.current.follow = false;
        adjustedRef.current = true;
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
    stopMotion();
    if (rideRef.current) rideRef.current.follow = false;
    adjustedRef.current = true;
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
          <defs>
            <radialGradient id="globe-shade" cx="36%" cy="32%" r="72%">
              <stop offset="0%" stopColor="var(--chart-paper)" />
              <stop offset="62%" stopColor="var(--cream)" />
              <stop offset="100%" stopColor="var(--cream)" />
            </radialGradient>
          </defs>
          <rect width={size.w} height={size.h} fill="var(--cream)" />
          {radius > 8 ? (
            <g>
              <circle cx={cx} cy={cy} r={radius} fill="url(#globe-shade)" />
              <circle cx={cx} cy={cy} r={radius} fill="none" stroke="var(--chart-line)" strokeOpacity={0.45} strokeWidth={1.4} />
            </g>
          ) : null}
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
            {introD ? (
              <g opacity={introOrange} pointerEvents="none">
                <path d={introD} fill="none" stroke="var(--chart-street-glow)" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" opacity={0.55} />
                <path d={introD} fill="none" stroke="var(--chart-street)" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
              </g>
            ) : null}
            {nodes.map((item) => {
              const depth = clamp((item.z + 0.25) / 1.25, 0, 1);
              const onPath = pathIds.has(item.node.id);
              const active = item.node.id === selected || item.node.id === streetId;
              const dot = (active ? 6.2 : 3.1 + depth * 2.4) * (0.82 + camera.zoom * 0.12);
              const badge =
                item.node.collapsed && item.node.hiddenSpecies > 0
                  ? fill(species, { n: item.node.hiddenSpecies })
                  : item.node.collapsed && item.node.hiddenTips > 0
                    ? fill(groups, { n: item.node.hiddenTips })
                    : "";
              const quiet = streetMode && !onPath && !onwardIds.has(item.node.id);
              const accent = pointColor(item.node.id, onPath, streetMode);
              if (item.node.remainder) {
                const count = String(item.node.remainder);
                const radius = Math.max(14, 8 + count.length * 3.4);
                const shown = counterFade >= 0.35;
                const genusId = item.node.parentId ?? undefined;
                const focused = clusterOwns(streetId, genusId, item.node.id) || clusterOwns(selected, genusId, item.node.id);
                const graft = Boolean(graftIds && [...graftIds].some((id) => clusterOwns(id, genusId, item.node.id)));
                const ring = radius + 4;
                const listed = !filterIds || filterIds.has(item.node.id) || focused || graft;
                const marked = Boolean(filterIds?.has(item.node.id));
                return (
                  <g
                    key={item.node.id}
                    pointerEvents={shown ? "auto" : "none"}
                    style={{ opacity: ((quiet && !focused && !graft ? 0.55 : 1) * (listed ? 1 : 0.28)) * counterFade, transition: "opacity 240ms ease" }}
                  >
                    {marked ? (
                      <circle cx={item.sx} cy={item.sy} r={radius + 7} fill="none" stroke="var(--chart-gold)" strokeWidth={2} pointerEvents="none" />
                    ) : null}
                    {shown && graft ? (
                      <g pointerEvents="none">
                        <circle className="graft-pulse-ring" cx={item.sx} cy={item.sy} r={ring} fill="none" stroke="#10211a" strokeWidth={4.2} />
                        <circle className="graft-pulse-ring" cx={item.sx} cy={item.sy} r={ring} fill="none" stroke="#fff" strokeWidth={2.2} />
                      </g>
                    ) : shown && focused ? (
                      <circle
                        className="search-pulse-ring"
                        cx={item.sx}
                        cy={item.sy}
                        r={ring}
                        fill="none"
                        stroke="var(--chart-street)"
                        strokeWidth={2.4}
                        pointerEvents="none"
                      />
                    ) : null}
                    <circle cx={item.sx} cy={item.sy} r={radius} fill="var(--chart-street)" stroke="var(--chart-paper)" strokeWidth={1.8} />
                    <text
                      x={item.sx}
                      y={item.sy}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#10211a"
                      fontSize={count.length > 3 ? 10 : 12}
                      fontWeight={700}
                      fontFamily="var(--font-sans), ui-sans-serif, sans-serif"
                      pointerEvents="none"
                    >
                      {count}
                    </text>
                  </g>
                );
              }
              const listed = !filterIds || filterIds.has(item.node.id) || item.node.id === streetId || item.node.id === selected || Boolean(graftIds?.has(item.node.id));
              const marked = Boolean(filterIds?.has(item.node.id));
              return (
                <g key={item.node.id} opacity={(quiet ? 0.22 + depth * 0.18 : 0.16 + depth * 0.84) * (listed ? 1 : 0.28)}>
                  {marked ? (
                    <circle cx={item.sx} cy={item.sy} r={dot + 6} fill="none" stroke="var(--chart-gold)" strokeWidth={1.8} pointerEvents="none" />
                  ) : null}
                  {item.node.id === streetId ? (
                    <circle
                      className="search-pulse-ring"
                      cx={item.sx}
                      cy={item.sy}
                      r={dot * 2.6}
                      fill="none"
                      stroke="var(--chart-street)"
                      strokeWidth={2}
                      pointerEvents="none"
                    />
                  ) : graftIds?.has(item.node.id) ? (
                    <g pointerEvents="none">
                      <circle className="graft-pulse-ring" cx={item.sx} cy={item.sy} r={dot * 2.15} fill="none" stroke="#fff" strokeWidth={1.6} />
                      <circle className="graft-pulse-point" cx={item.sx} cy={item.sy} r={dot * 1.45} fill="#fff" />
                    </g>
                  ) : null}
                  <circle
                    cx={item.sx}
                    cy={item.sy}
                    r={dot}
                    fill={accent}
                    stroke={accent}
                    strokeWidth={1.4}
                    className={item.node.id === streetId ? "search-pulse-point" : undefined}
                  />
                  {labels.has(item.node.id) ? (
                    <g pointerEvents="none">
                      <text
                        transform={`rotate(-90 ${item.sx} ${item.sy})`}
                        x={item.sx - 14}
                        y={item.sy}
                        textAnchor="end"
                        dominantBaseline="central"
                        fill={streetMode && onPath ? "var(--chart-street)" : onPath ? "var(--chart-gold)" : "var(--chart-label)"}
                        fontSize={item.z > 0.72 ? 13 : 12}
                        fontStyle={italicName(item.node.rank) ? "italic" : "normal"}
                        fontFamily="var(--font-sans), ui-sans-serif, sans-serif"
                        stroke="var(--cream)"
                        strokeWidth={3}
                        paintOrder="stroke"
                      >
                        {displayName(item.node.name)
                          .split(" ")
                          .map((part, index) => (
                            <tspan key={`${part}-${index}`} dx={index === 0 ? 0 : 4}>
                              {part}
                            </tspan>
                          ))}
                      </text>
                      {badge ? (
                        <g>
                          <rect x={item.sx + 8} y={item.sy - 22} width={badge.length * 6.2 + 14} height={16} rx={8} fill="var(--chart-badge)" />
                          <text
                            x={item.sx + 15 + badge.length * 3.1}
                            y={item.sy - 10}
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
                <circle className="search-pulse-ring" cx={markerPoint.sx} cy={markerPoint.sy} r={11} fill="var(--chart-street)" opacity={0.28} />
                <circle className="search-pulse-point" cx={markerPoint.sx} cy={markerPoint.sy} r={5.2} fill="var(--chart-street)" stroke="var(--chart-paper)" strokeWidth={1.7} />
              </g>
            ) : null}
        </svg>
        {portraits.length > 0 ? (
          <div className="pointer-events-none absolute inset-0 z-10">
            {portraits.map((item) => {
              const record = taxonById(item.id);
              if (!record) return null;
              return (
                <div
                  key={item.id}
                  className="absolute"
                  style={{
                    left: item.sx,
                    top: item.sy,
                    opacity: !filterIds || filterIds.has(item.id) || item.id === streetId || Boolean(graftIds?.has(item.id)) ? 1 : 0.28,
                  }}
                >
                  <TaxonPortrait
                    taxon={record}
                    size={item.size}
                    stem={item.stem}
                    accent={pointColor(item.id, pathIds.has(item.id), streetMode)}
                    pulse={item.id === streetId || Boolean(graftIds?.has(item.id))}
                    pulseTone={item.id === streetId ? "search" : "graft"}
                    label={`${portraitLabel}: ${displayName(record.name)}`}
                    eager={item.sy + item.size > 0 && item.sy < size.h - PORTRAIT_FOOTER && item.sx + item.size > 0 && item.sx < size.w}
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
