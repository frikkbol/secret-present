import type { TrackPoint } from "./gpx";

export interface ViewportPadding {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export const TERRAIN_EXAGGERATION = 1.35;

export const ZERO_PADDING: ViewportPadding = {
  top: 0,
  bottom: 0,
  left: 0,
  right: 0,
};

const EARTH_CIRCUMFERENCE_M = 2 * Math.PI * 6378137;
const DEFAULT_MAPLIBRE_FOV_RAD = 2 * Math.atan(1 / 3); // ~36.87 deg

function mercatorX(lon: number): number {
  return (lon + 180) / 360;
}

function mercatorY(lat: number): number {
  const sin = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.max(-0.9999, Math.min(0.9999, sin));
  return 0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI);
}

function unmercatorX(x: number): number {
  return x * 360 - 180;
}

function unmercatorY(y: number): number {
  const n = Math.PI - 2 * Math.PI * y;
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

/**
 * Computes safe viewport padding that keeps the entire GPX trail (plus endpoint
 * badges and hovering trail photo cards) clear of the top bar, trip switcher,
 * desktop left HUD inspector (left-5 + w-[385px] = 405px), or mobile sheet.
 */
export function getTripSafePadding(
  width: number,
  height: number
): ViewportPadding {
  const isMobile = width < 768;
  if (isMobile) {
    return {
      left: 44,
      right: 44,
      top: 136,
      bottom: Math.min(290, Math.max(250, Math.round(height * 0.32))),
    };
  }

  // Desktop left inspector sits at left-5 (20px) with width 385px -> 405px
  const hudRight = 405;
  const availableRightOfHud = Math.max(180, width - hudRight);
  const extraLeft = Math.min(
    75,
    Math.max(32, Math.round(availableRightOfHud * 0.08))
  );
  const right = Math.min(
    96,
    Math.max(48, Math.round(availableRightOfHud * 0.1))
  );

  return {
    left: hudRight + extraLeft,
    right,
    top: Math.min(185, Math.max(136, Math.round(height * 0.19))),
    bottom: Math.min(100, Math.max(60, Math.round(height * 0.1))),
  };
}

function projectPoint3D(
  pt: TrackPoint,
  params: {
    centerLon: number;
    centerLat: number;
    centerEle: number;
    zoom: number;
    pitchDeg: number;
    bearingDeg: number;
    width: number;
    height: number;
    padding: ViewportPadding;
    fovRad: number;
  }
): { x: number; y: number } | null {
  const {
    centerLon,
    centerLat,
    centerEle,
    zoom,
    pitchDeg,
    bearingDeg,
    width,
    height,
    padding,
    fovRad,
  } = params;

  const worldSize = 512 * Math.pow(2, zoom);
  const cx = mercatorX(centerLon) * worldSize;
  const cy = mercatorY(centerLat) * worldSize;
  const pixelsPerMeter =
    worldSize / (EARTH_CIRCUMFERENCE_M * Math.cos((centerLat * Math.PI) / 180));

  const dx = mercatorX(pt.lon) * worldSize - cx;
  const dy = mercatorY(pt.lat) * worldSize - cy;
  const dz = (pt.ele * TERRAIN_EXAGGERATION - centerEle) * pixelsPerMeter;

  const b = (-bearingDeg * Math.PI) / 180;
  const cb = Math.cos(b);
  const sb = Math.sin(b);
  const x3 = dx * cb - dy * sb;
  const y3 = dx * sb + dy * cb;
  const z3 = dz;

  const p = (pitchDeg * Math.PI) / 180;
  const cp = Math.cos(p);
  const sp = Math.sin(p);
  const x4 = x3;
  const y4 = y3 * cp - z3 * sp;
  const z4 = y3 * sp + z3 * cp;

  const d = (0.5 / Math.tan(fovRad / 2)) * height;
  const depth = d - z4;
  if (depth <= 1) return null;

  const scale = d / depth;
  const centerPointX = (padding.left + width - padding.right) / 2;
  const centerPointY = (padding.top + height - padding.bottom) / 2;

  return {
    x: centerPointX + x4 * scale,
    y: centerPointY + y4 * scale,
  };
}

/**
 * Downsample track points while always preserving start, end, and geographic/elevation extrema.
 */
export function sampleTrailPointsForBounds(
  points: TrackPoint[],
  maxSamples = 80
): TrackPoint[] {
  if (points.length <= maxSamples) return points;
  const indices = new Set<number>([0, points.length - 1]);
  const step = (points.length - 1) / (maxSamples - 1);
  for (let i = 0; i < maxSamples; i++) {
    indices.add(Math.round(i * step));
  }
  return Array.from(indices)
    .sort((a, b) => a - b)
    .map((i) => points[i]);
}

/**
 * Solves for the 3D MapLibre camera (center + zoom) that frames every 3D GPX
 * track point strictly inside the unobstructed safe viewport, accounting for
 * pitch foreshortening/expansion, bearing, camera padding, and 3D elevation.
 */
export function compute3DCameraForTrail(
  points: TrackPoint[],
  options: {
    pitch: number;
    bearing: number;
    width: number;
    height: number;
    padding: ViewportPadding;
    maxZoom?: number;
    fovDeg?: number;
  }
): { center: [number, number]; zoom: number } {
  const {
    pitch,
    bearing,
    width,
    height,
    padding,
    maxZoom = 14.3,
    fovDeg,
  } = options;
  const fovRad =
    fovDeg !== undefined ? (fovDeg * Math.PI) / 180 : DEFAULT_MAPLIBRE_FOV_RAD;

  const samples = sampleTrailPointsForBounds(points, 80);

  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  let eleSum = 0;

  for (const pt of samples) {
    if (pt.lon < minLon) minLon = pt.lon;
    if (pt.lon > maxLon) maxLon = pt.lon;
    if (pt.lat < minLat) minLat = pt.lat;
    if (pt.lat > maxLat) maxLat = pt.lat;
    eleSum += pt.ele;
  }

  let centerLon = (minLon + maxLon) / 2;
  let centerLat = (minLat + maxLat) / 2;
  const centerEle =
    samples.length > 0 ? (eleSum / samples.length) * TERRAIN_EXAGGERATION : 0;

  const safeW = Math.max(80, width - padding.left - padding.right);
  const safeH = Math.max(80, height - padding.top - padding.bottom);
  const targetCx = padding.left + safeW / 2;
  const targetCy = padding.top + safeH / 2;

  const spanX = Math.max(1e-7, mercatorX(maxLon) - mercatorX(minLon));
  const spanY = Math.max(1e-7, mercatorY(minLat) - mercatorY(maxLat));
  const span = Math.hypot(spanX, spanY);
  let zoom = Math.min(
    maxZoom,
    Math.max(5, Math.log2(Math.min(safeW, safeH) / (span * 512)) + 0.25)
  );

  const bRad = (bearing * Math.PI) / 180;
  const cosP = Math.max(0.25, Math.cos((pitch * Math.PI) / 180));

  for (let iter = 0; iter < 16; iter++) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let behindCamera = false;

    for (const pt of samples) {
      const projected = projectPoint3D(pt, {
        centerLon,
        centerLat,
        centerEle,
        zoom,
        pitchDeg: pitch,
        bearingDeg: bearing,
        width,
        height,
        padding,
        fovRad,
      });
      if (!projected) {
        behindCamera = true;
        break;
      }
      if (projected.x < minX) minX = projected.x;
      if (projected.x > maxX) maxX = projected.x;
      if (projected.y < minY) minY = projected.y;
      if (projected.y > maxY) maxY = projected.y;
    }

    if (behindCamera) {
      zoom = Math.max(4, zoom - 0.7);
      continue;
    }

    const projW = Math.max(1, maxX - minX);
    const projH = Math.max(1, maxY - minY);
    const projCx = (minX + maxX) / 2;
    const projCy = (minY + maxY) / 2;

    const errX = projCx - targetCx;
    const errY = (projCy - targetCy) / cosP;
    const worldSize = 512 * Math.pow(2, zoom);
    const dMx = (errX * Math.cos(bRad) - errY * Math.sin(bRad)) / worldSize;
    const dMy = (errX * Math.sin(bRad) + errY * Math.cos(bRad)) / worldSize;

    centerLon = unmercatorX(mercatorX(centerLon) + dMx * 0.85);
    centerLat = unmercatorY(mercatorY(centerLat) + dMy * 0.85);

    // Leave 5% breathing room inside the safe padding box
    const scale = Math.min((safeW * 0.95) / projW, (safeH * 0.95) / projH);
    zoom = Math.min(maxZoom, Math.max(4, zoom + Math.log2(scale) * 0.85));
  }

  return { center: [centerLon, centerLat], zoom };
}

/**
 * Given live screen-space bounds projected by MapLibre's actual loaded 3D DEM
 * terrain (`map.project()`), returns a corrected `{ center, zoom }` if any
 * part of the trail overflows the safe viewport box, or `null` if it fits.
 */
export function computeRefinedCameraFromScreenBounds(options: {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
  padding: ViewportPadding;
  currentCenter: [number, number];
  currentZoom: number;
  pitch: number;
  bearing: number;
  maxZoom?: number;
}): { center: [number, number]; zoom: number } | null {
  const {
    minX,
    maxX,
    minY,
    maxY,
    width,
    height,
    padding,
    currentCenter,
    currentZoom,
    pitch,
    bearing,
    maxZoom = 14.3,
  } = options;

  const safeLeft = padding.left;
  const safeRight = width - padding.right;
  const safeTop = padding.top;
  const safeBottom = height - padding.bottom;

  const tolerance = 2;
  const fitsInside =
    minX >= safeLeft - tolerance &&
    maxX <= safeRight + tolerance &&
    minY >= safeTop - tolerance &&
    maxY <= safeBottom + tolerance;

  if (fitsInside) {
    return null;
  }

  const safeW = Math.max(80, safeRight - safeLeft);
  const safeH = Math.max(80, safeBottom - safeTop);
  const targetCx = safeLeft + safeW / 2;
  const targetCy = safeTop + safeH / 2;

  const projW = Math.max(1, maxX - minX);
  const projH = Math.max(1, maxY - minY);
  const projCx = (minX + maxX) / 2;
  const projCy = (minY + maxY) / 2;

  const bRad = (bearing * Math.PI) / 180;
  const cosP = Math.max(0.25, Math.cos((pitch * Math.PI) / 180));
  const worldSize = 512 * Math.pow(2, currentZoom);

  const errX = projCx - targetCx;
  const errY = (projCy - targetCy) / cosP;
  const dMx = (errX * Math.cos(bRad) - errY * Math.sin(bRad)) / worldSize;
  const dMy = (errX * Math.sin(bRad) + errY * Math.cos(bRad)) / worldSize;

  const nextCenter: [number, number] = [
    unmercatorX(mercatorX(currentCenter[0]) + dMx),
    unmercatorY(mercatorY(currentCenter[1]) + dMy),
  ];

  // Zoom out only if the trail span exceeds the safe box (with 6% margin)
  const fitScale = Math.min(1, (safeW * 0.94) / projW, (safeH * 0.94) / projH);
  const nextZoom = Math.min(
    maxZoom,
    Math.max(4, currentZoom + Math.log2(fitScale))
  );

  return { center: nextCenter, zoom: nextZoom };
}
