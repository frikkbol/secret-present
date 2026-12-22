export interface TrackPoint {
  lon: number;
  lat: number;
  ele: number;
  /** Cumulative distance in kilometers from start */
  distKm: number;
}

export interface ParsedGpx {
  points: TrackPoint[];
  coordinates: [number, number][];
  bounds: [[number, number], [number, number]];
  minEle: number;
  maxEle: number;
  totalDistKm: number;
}

const EARTH_RADIUS_KM = 6371;

function haversineKm(
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function parseGpxXml(xmlText: string): ParsedGpx {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "application/xml");
  const trkpts = Array.from(doc.getElementsByTagName("trkpt"));

  const points: TrackPoint[] = [];
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minEle = Infinity;
  let maxEle = -Infinity;
  let cumDist = 0;

  for (let i = 0; i < trkpts.length; i++) {
    const el = trkpts[i];
    const lat = Number.parseFloat(el.getAttribute("lat") ?? "0");
    const lon = Number.parseFloat(el.getAttribute("lon") ?? "0");
    const eleNode = el.getElementsByTagName("ele")[0];
    const ele = eleNode?.textContent ? Number.parseFloat(eleNode.textContent) : 0;

    if (Number.isNaN(lat) || Number.isNaN(lon)) continue;

    if (points.length > 0) {
      const prev = points[points.length - 1];
      cumDist += haversineKm(prev.lon, prev.lat, lon, lat);
    }

    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (ele < minEle) minEle = ele;
    if (ele > maxEle) maxEle = ele;

    points.push({ lon, lat, ele, distKm: cumDist });
  }

  return {
    points,
    coordinates: points.map((p) => [p.lon, p.lat]),
    bounds: [
      [minLon, minLat],
      [maxLon, maxLat],
    ],
    minEle: Number.isFinite(minEle) ? minEle : 0,
    maxEle: Number.isFinite(maxEle) ? maxEle : 0,
    totalDistKm: cumDist,
  };
}

/**
 * Return the TrackPoint closest to a normalized fraction [0, 1] along the track.
 */
export function getPointAtProgress(
  gpx: ParsedGpx,
  progress: number
): TrackPoint {
  if (gpx.points.length === 0) {
    return { lon: 0, lat: 0, ele: 0, distKm: 0 };
  }
  const clamped = Math.max(0, Math.min(1, progress));
  const idx = Math.round(clamped * (gpx.points.length - 1));
  return gpx.points[idx];
}

/**
 * Downsample track points to N samples for a crisp SVG elevation profile.
 */
export function sampleElevationProfile(
  gpx: ParsedGpx,
  samples = 64
): TrackPoint[] {
  if (gpx.points.length <= samples) return gpx.points;
  const result: TrackPoint[] = [];
  for (let i = 0; i < samples; i++) {
    const idx = Math.round((i / (samples - 1)) * (gpx.points.length - 1));
    result.push(gpx.points[idx]);
  }
  return result;
}
