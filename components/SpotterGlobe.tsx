"use client";

import { useEffect, useId, useRef, useState } from "react";

export type SpotterPin = {
  id: string;
  lat: number;
  lng: number;
  label: string;
};

type Camera = { yaw: number; pitch: number; zoom: number };

const DEG = Math.PI / 180;
const ZOOM_MIN = 0.9;
const ZOOM_MAX = 2.7;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerpAngle(from: number, to: number, t: number) {
  const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + delta * t;
}

/** Coarse land outlines, only so the globe reads as a world. Not a map product. */
const LAND: number[][][] = [
  [
    [72, -40], [76, -68], [82, -60], [83, -30], [77, -18], [71, -22], [70, -42],
  ],
  [
    [71, -156], [70, -140], [66, -136], [60, -140], [58, -158], [64, -166], [70, -168],
  ],
  [
    [70, -140], [68, -166], [60, -166], [55, -160], [51, -128], [55, -132], [60, -146], [66, -136],
  ],
  [
    [70, -140], [60, -148], [50, -126], [40, -124], [32, -117], [23, -110], [18, -98], [26, -80], [30, -84], [35, -76], [45, -66], [47, -53], [52, -56], [60, -64], [68, -70], [70, -90], [68, -136],
  ],
  [
    [32, -117], [23, -110], [16, -95], [20, -87], [26, -80], [30, -81], [31, -84], [29, -95], [26, -97], [29, -103], [32, -106], [34, -120],
  ],
  [
    [16, -88], [14, -91], [18, -95], [21, -105], [16, -106], [15, -92], [9, -83], [8, -77], [11, -74], [15, -84],
  ],
  [
    [12, -72], [8, -77], [0, -80], [-5, -81], [-15, -76], [-18, -70], [-28, -71], [-41, -74], [-52, -75], [-55, -68], [-52, -68], [-40, -62], [-23, -42], [-8, -35], [0, -50], [8, -60], [11, -74],
  ],
  [
    [71, 26], [60, 5], [51, 2], [43, -9], [36, -6], [36, 0], [43, 3], [46, 14], [54, 10], [58, 12], [62, 5], [68, 16], [70, 28],
  ],
  [
    [36, -6], [32, -9], [21, -17], [14, -17], [5, -8], [4, 9], [-5, 12], [-18, 12], [-34, 18], [-35, 20], [-34, 26], [-26, 33], [-15, 40], [0, 42], [11, 51], [12, 44], [2, 42], [5, 12], [32, 32], [31, 10], [37, 10],
  ],
  [
    [-12, 43], [-16, 44], [-25, 44], [-26, 45], [-22, 48], [-15, 50], [-12, 49],
  ],
  [
    [41, 29], [36, 36], [31, 34], [22, 38], [12, 44], [15, 52], [22, 58], [27, 56], [26, 62], [27, 66], [30, 48], [37, 36],
  ],
  [
    [70, 60], [76, 100], [72, 130], [66, 170], [60, 164], [54, 142], [42, 132], [30, 122], [22, 114], [8, 98], [1, 104], [8, 80], [22, 72], [26, 56], [30, 48], [41, 29], [48, 40], [60, 30], [66, 40],
  ],
  [
    [46, 142], [42, 141], [34, 130], [31, 131], [36, 140], [42, 145],
  ],
  [
    [-12, 131], [-15, 124], [-22, 114], [-34, 116], [-35, 137], [-38, 146], [-28, 153], [-16, 146],
  ],
  [
    [-35, 173], [-41, 175], [-47, 167], [-46, 166], [-41, 172],
  ],
];

function ring(points: number[][], step = 1): { lat: number; lng: number }[] {
  const out: { lat: number; lng: number }[] = [];
  for (let index = 0; index < points.length; index += step) {
    const [lat, lng] = points[index];
    out.push({ lat: lat * DEG, lng: lng * DEG });
  }
  return out;
}

export function SpotterGlobe({
  pins,
  selectedId,
  onSelect,
  label,
  zoomInLabel,
  zoomOutLabel,
}: {
  pins: SpotterPin[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  label: string;
  zoomInLabel: string;
  zoomOutLabel: string;
}) {
  const clipId = useId().replace(/:/g, "");
  const hostRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<Camera>({ yaw: 0.15, pitch: 0.35, zoom: 1.15 });
  const frameRef = useRef(0);
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number; moved: boolean } | null>(null);
  const pinsRef = useRef(pins);
  const [camera, setCamera] = useState<Camera>(cameraRef.current);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    pinsRef.current = pins;
  }, [pins]);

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
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const next = clamp(cameraRef.current.zoom * (event.deltaY > 0 ? 0.92 : 1.08), ZOOM_MIN, ZOOM_MAX);
      const cameraNext = { ...cameraRef.current, zoom: next };
      cameraRef.current = cameraNext;
      setCamera(cameraNext);
    };
    host.addEventListener("wheel", onWheel, { passive: false });
    return () => host.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const pin = pinsRef.current.find((item) => item.id === selectedId);
    if (!pin) return;
    const from = cameraRef.current;
    const to = { yaw: -pin.lng * DEG, pitch: clamp(pin.lat * DEG, -1.15, 1.15), zoom: Math.max(from.zoom, 1.35) };
    cancelAnimationFrame(frameRef.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cameraRef.current = to;
      setCamera(to);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const raw = Math.min(1, (now - start) / 700);
      const t = 1 - (1 - raw) ** 3;
      const next = {
        yaw: lerpAngle(from.yaw, to.yaw, t),
        pitch: from.pitch + (to.pitch - from.pitch) * t,
        zoom: from.zoom + (to.zoom - from.zoom) * t,
      };
      cameraRef.current = next;
      setCamera(next);
      if (raw < 1) frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameRef.current);
  }, [selectedId]);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const radius = Math.min(size.w, size.h) * 0.38 * camera.zoom;
  const cx = size.w / 2;
  const cy = size.h / 2;

  function project(lat: number, lng: number) {
    const lon = Math.atan2(Math.sin(lng + camera.yaw), Math.cos(lng + camera.yaw));
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const x = cosLat * Math.sin(lon);
    const y0 = sinLat;
    const z0 = cosLat * Math.cos(lon);
    const cosP = Math.cos(camera.pitch);
    const sinP = Math.sin(camera.pitch);
    const y = y0 * cosP - z0 * sinP;
    const z = y0 * sinP + z0 * cosP;
    return { sx: cx + x * radius, sy: cy - y * radius, z };
  }

  function pathOf(points: { lat: number; lng: number }[]) {
    let d = "";
    let open = false;
    for (const point of points) {
      const at = project(point.lat, point.lng);
      if (at.z <= 0.05) {
        open = false;
        continue;
      }
      d += `${open ? "L" : "M"}${at.sx.toFixed(1)} ${at.sy.toFixed(1)}`;
      open = true;
    }
    return d;
  }

  const graticule: { lat: number; lng: number }[][] = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    const line = [];
    for (let lng = -180; lng <= 180; lng += 8) line.push({ lat: lat * DEG, lng: lng * DEG });
    graticule.push(line);
  }
  for (let lng = -180; lng < 180; lng += 30) {
    const line = [];
    for (let lat = -80; lat <= 80; lat += 6) line.push({ lat: lat * DEG, lng: lng * DEG });
    graticule.push(line);
  }

  const placed = pins
    .map((pin) => ({ pin, ...project(pin.lat * DEG, pin.lng * DEG) }))
    .filter((item) => item.z > 0.08)
    .sort((a, b) => a.z - b.z);

  function zoomBy(factor: number) {
    const next = { ...cameraRef.current, zoom: clamp(cameraRef.current.zoom * factor, ZOOM_MIN, ZOOM_MAX) };
    cameraRef.current = next;
    setCamera(next);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    hostRef.current?.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, yaw: cameraRef.current.yaw, pitch: cameraRef.current.pitch, moved: false };
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (dx * dx + dy * dy > 16) drag.moved = true;
    if (!drag.moved) return;
    const next = {
      ...cameraRef.current,
      yaw: drag.yaw - dx * 0.008,
      pitch: clamp(drag.pitch + dy * 0.006, -1.2, 1.2),
    };
    cameraRef.current = next;
    setCamera(next);
  }

  function onPointerUp() {
    dragRef.current = null;
  }

  return (
    <div
      ref={hostRef}
      className="relative h-[min(70vh,34rem)] min-h-80 w-full touch-none overflow-hidden rounded-[1.75rem] border border-line bg-cream"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {size.w > 0 ? (
        <svg className="block h-full w-full" role="application" aria-label={label}>
          <defs>
            <radialGradient id={`${clipId}-shade`} cx="36%" cy="32%" r="72%">
              <stop offset="0%" stopColor="#24382e" />
              <stop offset="70%" stopColor="#14211b" />
              <stop offset="100%" stopColor="#0d1612" />
            </radialGradient>
            <clipPath id={clipId}>
              <circle cx={cx} cy={cy} r={radius} />
            </clipPath>
          </defs>
          <circle cx={cx} cy={cy} r={radius} fill={`url(#${clipId}-shade)`} />
          <g clipPath={`url(#${clipId})`}>
            {graticule.map((line, index) => (
              <path key={`g-${index}`} d={pathOf(line)} fill="none" stroke="var(--chart-line)" strokeOpacity={0.45} strokeWidth={1} />
            ))}
            {LAND.map((polygon, index) => (
              <path key={`land-${index}`} d={pathOf(ring(polygon))} fill="color-mix(in srgb, var(--leaf) 16%, #1a2b22)" stroke="color-mix(in srgb, var(--leaf) 55%, white)" strokeOpacity={0.55} strokeWidth={1.1} />
            ))}
          </g>
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="var(--chart-line)" strokeOpacity={0.7} strokeWidth={1.4} />
        </svg>
      ) : null}
      {placed.map((item) => {
        const active = item.pin.id === selectedId;
        return (
          <button
            key={item.pin.id}
            type="button"
            aria-pressed={active}
            aria-label={item.pin.label}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => onSelect(item.pin.id)}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
            style={{ left: item.sx, top: item.sy }}
          >
            <span
              className={`block rounded-full border-2 border-white shadow-[0_0_0_4px_rgba(249,115,22,0.28)] ${active ? "h-4 w-4 bg-leaf" : "h-3 w-3 bg-[var(--chart-street)]"}`}
            />
          </button>
        );
      })}
      <div className="absolute top-3 right-3 z-20 flex flex-col overflow-hidden rounded-full border border-line bg-cream/90" onPointerDown={(event) => event.stopPropagation()}>
        <button type="button" onClick={() => zoomBy(1.12)} className="min-h-10 min-w-10 text-lg text-forest" aria-label={zoomInLabel}>
          +
        </button>
        <button type="button" onClick={() => zoomBy(0.9)} className="min-h-10 min-w-10 border-t border-line text-lg text-forest" aria-label={zoomOutLabel}>
          −
        </button>
      </div>
    </div>
  );
}
