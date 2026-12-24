"use client";

import React, { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import { GIFT_CONFIG } from "@/lib/gift-config";
import { getPointAtProgress, ParsedGpx, parseGpxXml } from "@/lib/gpx";
import {
  compute3DCameraForTrail,
  computeRefinedCameraFromScreenBounds,
  getTripSafePadding,
  sampleTrailPointsForBounds,
  TERRAIN_EXAGGERATION,
  ZERO_PADDING,
} from "@/lib/map-camera";
import { TrailPhoto, TripOption, TRIPS } from "@/lib/trips";

export type MapLayerMode = "satellite" | "topo";

interface NorwayMapProps {
  selectedTrip: TripOption | null;
  isIntro?: boolean;
  mapLayer: MapLayerMode;
  activePhotoId: string | null;
  onSelectTrip: (trip: TripOption) => void;
  onSelectPhoto: (photo: TrailPhoto) => void;
  onGpxLoaded: (tripId: string, gpx: ParsedGpx) => void;
}

const OVERVIEW_CENTER_DESKTOP: [number, number] = [7.95, 60.45];
const OVERVIEW_CENTER_MOBILE: [number, number] = [7.9, 60.35];

function buildOverviewArcsGeoJson(): {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    properties: { id: string; color: string };
    geometry: { type: "LineString"; coordinates: [number, number][] };
  }[];
} {
  const [rLon, rLat] = GIFT_CONFIG.departureCoords;
  const features = TRIPS.map((trip) => {
    const [tLon, tLat] = trip.pinCoords;
    // Slight curved midpoint for visual elegance
    const midLon = (rLon + tLon) / 2;
    const midLat = (rLat + tLat) / 2 + 0.25;
    const coords: [number, number][] = [];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const lon =
        (1 - t) * (1 - t) * rLon +
        2 * (1 - t) * t * midLon +
        t * t * tLon;
      const lat =
        (1 - t) * (1 - t) * rLat +
        2 * (1 - t) * t * midLat +
        t * t * tLat;
      coords.push([lon, lat]);
    }
    return {
      type: "Feature" as const,
      properties: { id: trip.id, color: trip.accentColor },
      geometry: { type: "LineString" as const, coordinates: coords },
    };
  });
  return { type: "FeatureCollection", features };
}

export function NorwayMap({
  selectedTrip,
  isIntro = false,
  mapLayer,
  activePhotoId,
  onSelectTrip,
  onSelectPhoto,
  onGpxLoaded,
}: NorwayMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const mapReadyRef = useRef(false);
  const lastCameraModeRef = useRef<"intro" | "overview" | "trip">(
    selectedTrip ? "trip" : isIntro ? "intro" : "overview"
  );
  const gpxCacheRef = useRef<Map<string, ParsedGpx>>(new Map());
  const overviewMarkersRef = useRef<maplibregl.Marker[]>([]);
  const tripMarkersRef = useRef<maplibregl.Marker[]>([]);
  const photoMarkersMapRef = useRef<Map<string, { marker: maplibregl.Marker; coords: [number, number] }>>(
    new Map()
  );
  const routeAnimFrameRef = useRef<number | null>(null);
  const routeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userInteractedRef = useRef(false);

  // Keep latest callbacks and mode flags in refs to avoid re-initializing the map
  const onSelectTripRef = useRef(onSelectTrip);
  const onSelectPhotoRef = useRef(onSelectPhoto);
  const onGpxLoadedRef = useRef(onGpxLoaded);
  const mapLayerRef = useRef(mapLayer);
  const isIntroRef = useRef(isIntro);
  const selectedTripRef = useRef(selectedTrip);
  useEffect(() => {
    onSelectTripRef.current = onSelectTrip;
    onSelectPhotoRef.current = onSelectPhoto;
    onGpxLoadedRef.current = onGpxLoaded;
    mapLayerRef.current = mapLayer;
    isIntroRef.current = isIntro;
    selectedTripRef.current = selectedTrip;
  }, [onSelectTrip, onSelectPhoto, onGpxLoaded, mapLayer, isIntro, selectedTrip]);

  const clearTripVisuals = (map: maplibregl.Map) => {
    if (routeAnimFrameRef.current !== null) {
      cancelAnimationFrame(routeAnimFrameRef.current);
      routeAnimFrameRef.current = null;
    }
    if (routeTimeoutRef.current !== null) {
      clearTimeout(routeTimeoutRef.current);
      routeTimeoutRef.current = null;
    }
    tripMarkersRef.current.forEach((m) => m.remove());
    tripMarkersRef.current = [];
    photoMarkersMapRef.current.clear();

    const routeSource = map.getSource("trip-route") as maplibregl.GeoJSONSource | undefined;
    if (routeSource) {
      routeSource.setData({ type: "FeatureCollection", features: [] });
    }
    const bonusSource = map.getSource("bonus-route") as maplibregl.GeoJSONSource | undefined;
    if (bonusSource) {
      bonusSource.setData({ type: "FeatureCollection", features: [] });
    }
  };

  const setOverviewVisibility = (map: maplibregl.Map, visible: boolean) => {
    overviewMarkersRef.current.forEach((m) => {
      const el = m.getElement();
      el.style.opacity = visible ? "1" : "0";
      el.style.pointerEvents = visible ? "auto" : "none";
    });
    if (map.getLayer("overview-arcs")) {
      map.setLayoutProperty("overview-arcs", "visibility", visible ? "visible" : "none");
    }
  };

  // Initialize MapLibre once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // MapLibre GL v6 loads its module worker from a separate file; point it at our static public asset
    maplibregl.setWorkerUrl(`${window.location.origin}/maplibre-gl-worker.mjs`);

    const isMobile = window.innerWidth < 768;

    const map = new maplibregl.Map({
      container: containerRef.current,
      center: isMobile ? OVERVIEW_CENTER_MOBILE : OVERVIEW_CENTER_DESKTOP,
      zoom: isIntroRef.current
        ? isMobile
          ? 4.55
          : 5.0
        : isMobile
          ? 5.15
          : 5.75,
      pitch: isIntroRef.current ? 18 : 32,
      bearing: isIntroRef.current ? -14 : -6,
      maxPitch: 75,
      attributionControl: false,
      style: {
        version: 8,
        sources: {
          satellite: {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            maxzoom: 17,
            attribution: "Esri World Imagery",
          },
          kartverket: {
            type: "raster",
            tiles: [
              "https://cache.kartverket.no/v1/wmts/1.0.0/topo/default/webmercator/{z}/{y}/{x}.png",
            ],
            tileSize: 256,
            maxzoom: 18,
            attribution: "© Kartverket",
          },
          "terrain-dem": {
            type: "raster-dem",
            tiles: [
              "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
            ],
            encoding: "terrarium",
            tileSize: 256,
            maxzoom: 15,
          },
        },
        layers: [
          {
            id: "bg",
            type: "background",
            paint: { "background-color": "#060e1a" },
          },
          {
            id: "satellite-layer",
            type: "raster",
            source: "satellite",
            paint: {
              "raster-saturation": -0.08,
              "raster-contrast": 0.08,
              "raster-brightness-max": 0.92,
            },
          },
          {
            id: "kartverket-layer",
            type: "raster",
            source: "kartverket",
            layout: {
              visibility: "none",
            },
            paint: {
              "raster-saturation": -0.05,
              "raster-contrast": 0.06,
              "raster-brightness-max": 0.96,
            },
          },
        ],
        terrain: {
          source: "terrain-dem",
          exaggeration: TERRAIN_EXAGGERATION,
        },
      },
    });

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      "bottom-right"
    );

    const markUserInteraction = (e?: { originalEvent?: unknown }) => {
      if (!e || e.originalEvent) {
        userInteractedRef.current = true;
      }
    };
    map.on("dragstart", markUserInteraction);
    map.on("wheel", markUserInteraction);
    map.on("touchstart", markUserInteraction);
    map.on("zoomstart", markUserInteraction);
    map.on("rotatestart", markUserInteraction);
    map.on("pitchstart", markUserInteraction);

    let resizeTimeout: ReturnType<typeof setTimeout> | null = null;
    const handleResize = () => {
      if (resizeTimeout) clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (!mapReadyRef.current) return;
        const activeTrip = selectedTripRef.current;
        if (!activeTrip) {
          map.setPadding(ZERO_PADDING);
          return;
        }
        const w = map.getContainer().clientWidth || window.innerWidth;
        const h = map.getContainer().clientHeight || window.innerHeight;
        const nextPadding = getTripSafePadding(w, h);
        const cached = gpxCacheRef.current.get(activeTrip.id);
        if (!userInteractedRef.current && cached && cached.points.length >= 2) {
          const fitted = compute3DCameraForTrail(cached.points, {
            pitch: activeTrip.camera.pitch,
            bearing: activeTrip.camera.bearing,
            width: w,
            height: h,
            padding: nextPadding,
            maxZoom: 14.3,
          });
          map.easeTo({
            center: fitted.center,
            zoom: fitted.zoom,
            pitch: activeTrip.camera.pitch,
            bearing: activeTrip.camera.bearing,
            padding: nextPadding,
            duration: 300,
            essential: true,
          });
        } else {
          map.setPadding(nextPadding);
        }
      }, 150);
    };
    window.addEventListener("resize", handleResize);

    map.on("load", () => {
      mapReadyRef.current = true;

      // Apply initial/pending map layer selection
      if (map.getLayer("satellite-layer")) {
        map.setLayoutProperty(
          "satellite-layer",
          "visibility",
          mapLayerRef.current === "satellite" ? "visible" : "none"
        );
      }
      if (map.getLayer("kartverket-layer")) {
        map.setLayoutProperty(
          "kartverket-layer",
          "visibility",
          mapLayerRef.current === "topo" ? "visible" : "none"
        );
      }

      // Subtle dark fjord vignette tint over map when in overview
      map.addSource("overview-arcs", {
        type: "geojson",
        data: buildOverviewArcsGeoJson(),
      });

      map.addLayer({
        id: "overview-arcs",
        type: "line",
        source: "overview-arcs",
        paint: {
          "line-color": ["get", "color"],
          "line-width": 2,
          "line-opacity": 0.52,
          "line-dasharray": [2, 3],
        },
      });

      // Trip GPX route source & glowing layers
      map.addSource("trip-route", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      map.addLayer({
        id: "trip-route-glow",
        type: "line",
        source: "trip-route",
        layout: {
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": "#38bdf8",
          "line-width": 10,
          "line-blur": 4,
          "line-opacity": 0.24,
        },
      });

      map.addLayer({
        id: "trip-route-casing",
        type: "line",
        source: "trip-route",
        layout: {
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": "#ffffff",
          "line-width": 5,
          "line-opacity": 0.96,
        },
      });

      map.addLayer({
        id: "trip-route-core",
        type: "line",
        source: "trip-route",
        layout: {
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": "#38bdf8",
          "line-width": 3,
          "line-opacity": 1,
        },
      });

      // Optional nearby bonus GPX routes (e.g. personal via ferrata highlight)
      map.addSource("bonus-route", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      map.addLayer({
        id: "bonus-route-glow",
        type: "line",
        source: "bonus-route",
        layout: {
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": ["get", "color"],
          "line-width": 9,
          "line-blur": 4,
          "line-opacity": 0.3,
        },
      });

      map.addLayer({
        id: "bonus-route-casing",
        type: "line",
        source: "bonus-route",
        layout: {
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": "#ffffff",
          "line-width": 4.5,
          "line-opacity": 0.96,
        },
      });

      map.addLayer({
        id: "bonus-route-core",
        type: "line",
        source: "bonus-route",
        layout: {
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": ["get", "color"],
          "line-width": 2.75,
          "line-opacity": 1,
        },
      });

      // Home marker for Revetal
      const homeEl = document.createElement("div");
      homeEl.className = "transition-opacity duration-300 select-none";
      homeEl.innerHTML = `
        <div class="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-amber-100 border border-amber-200/40 bg-[#060e1a]/85 shadow-md">
          <span class="h-2 w-2 rounded-full bg-amber-300"></span>
          <span>Revetal</span>
        </div>
      `;
      const homeMarker = new maplibregl.Marker({ element: homeEl, anchor: "center" })
        .setLngLat(GIFT_CONFIG.departureCoords)
        .addTo(map);
      overviewMarkersRef.current.push(homeMarker);

      // Overview mountain pins
      TRIPS.forEach((trip) => {
        const pinEl = document.createElement("button");
        pinEl.type = "button";
        pinEl.className =
          "group flex items-center gap-2 rounded-full px-2.5 py-1.5 text-left text-xs font-semibold text-white border border-white/35 bg-[#060e1a]/82 shadow-md hover:scale-105 hover:bg-[#0c1a2e] transition-transform duration-200 cursor-pointer";
        pinEl.innerHTML = `
          <span class="h-2.5 w-2.5 shrink-0 rounded-full border border-white/90" style="background:${trip.accentColor}"></span>
          <span class="whitespace-nowrap">${trip.name}</span>
        `;
        pinEl.addEventListener("click", (e) => {
          e.stopPropagation();
          onSelectTripRef.current(trip);
        });
        const marker = new maplibregl.Marker({ element: pinEl, anchor: "center" })
          .setLngLat(trip.pinCoords)
          .addTo(map);
        overviewMarkersRef.current.push(marker);
      });

      // Respect initial view mode (hide overview pins & arcs during intro or trip detail)
      setOverviewVisibility(map, !isIntroRef.current && !selectedTripRef.current);
    });

    mapRef.current = map;

    return () => {
      window.removeEventListener("resize", handleResize);
      if (resizeTimeout) clearTimeout(resizeTimeout);
      clearTripVisuals(map);
      overviewMarkersRef.current.forEach((m) => m.remove());
      overviewMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
      mapReadyRef.current = false;
    };
  }, []);

  // Switch between Satellite and Norwegian Kartverket Topo seamlessly
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReadyRef.current) return;
    const applyLayer = () => {
      if (map.getLayer("satellite-layer")) {
        map.setLayoutProperty(
          "satellite-layer",
          "visibility",
          mapLayer === "satellite" ? "visible" : "none"
        );
      }
      if (map.getLayer("kartverket-layer")) {
        map.setLayoutProperty(
          "kartverket-layer",
          "visibility",
          mapLayer === "topo" ? "visible" : "none"
        );
      }
    };
    if (map.isStyleLoaded()) {
      applyLayer();
    } else {
      map.once("styledata", applyLayer);
    }
  }, [mapLayer]);

  // Handle selected trip zoom-in, GPX animated highlight, and hovering trail photos
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    let cancelled = false;
    let cleanupFitListener: (() => void) | null = null;

    const runTripAnimation = async () => {
      if (!mapReadyRef.current) {
        await new Promise<void>((resolve) => {
          map.once("load", () => resolve());
        });
      }
      if (cancelled) return;

      clearTripVisuals(map);

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!selectedTrip) {
        const targetMode = isIntro ? "intro" : "overview";
        setOverviewVisibility(map, !isIntro);
        if (lastCameraModeRef.current === targetMode) {
          return;
        }
        lastCameraModeRef.current = targetMode;
        const isMobile = window.innerWidth < 768;
        map.flyTo({
          center: isMobile ? OVERVIEW_CENTER_MOBILE : OVERVIEW_CENTER_DESKTOP,
          zoom: isIntro
            ? isMobile
              ? 4.55
              : 5.0
            : isMobile
              ? 5.15
              : 5.75,
          pitch: isIntro ? 18 : 32,
          bearing: isIntro ? -14 : -6,
          padding: ZERO_PADDING,
          duration: prefersReducedMotion ? 0 : 1450,
          essential: true,
        });
        return;
      }

      lastCameraModeRef.current = "trip";
      userInteractedRef.current = false;
      setOverviewVisibility(map, false);

      // Update route colors to match trip accent
      if (map.getLayer("trip-route-glow")) {
        map.setPaintProperty("trip-route-glow", "line-color", selectedTrip.accentColor);
      }
      if (map.getLayer("trip-route-core")) {
        map.setPaintProperty("trip-route-core", "line-color", selectedTrip.accentColor);
      }

      // Fetch & parse real public UT.no GPX data
      let parsed = gpxCacheRef.current.get(selectedTrip.id);
      if (!parsed) {
        try {
          const res = await fetch(selectedTrip.gpxPath);
          const xmlText = await res.text();
          parsed = parseGpxXml(xmlText);
          gpxCacheRef.current.set(selectedTrip.id, parsed);
        } catch (err) {
          console.error("Failed to load GPX:", err);
          return;
        }
      }

      if (cancelled || !parsed || parsed.coordinates.length < 2) return;
      onGpxLoadedRef.current(selectedTrip.id, parsed);

      const width = map.getContainer().clientWidth || window.innerWidth;
      const height = map.getContainer().clientHeight || window.innerHeight;
      const isMobile = width < 768;
      const safePadding = getTripSafePadding(width, height);

      // Solve 3D perspective camera (accounting for terrain elevation, pitch, bearing, and HUD padding)
      const cameraTarget = compute3DCameraForTrail(parsed.points, {
        pitch: selectedTrip.camera.pitch,
        bearing: selectedTrip.camera.bearing,
        width,
        height,
        padding: safePadding,
        maxZoom: 14.3,
      });

      map.flyTo({
        center: cameraTarget.center,
        zoom: cameraTarget.zoom,
        pitch: selectedTrip.camera.pitch,
        bearing: selectedTrip.camera.bearing,
        padding: safePadding,
        duration: prefersReducedMotion ? 0 : 1900,
        essential: true,
      });

      // After flight settles and live 3D DEM tiles load, verify every GPX point is inside the safe viewport
      const sampledPoints = sampleTrailPointsForBounds(parsed.points, 80);
      let refinementAttempts = 0;

      const onIdleVerifyFit = () => {
        if (cancelled || userInteractedRef.current || refinementAttempts >= 3) {
          map.off("idle", onIdleVerifyFit);
          return;
        }

        const liveWidth = map.getContainer().clientWidth || window.innerWidth;
        const liveHeight = map.getContainer().clientHeight || window.innerHeight;
        const livePadding = getTripSafePadding(liveWidth, liveHeight);

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        let invalidProjection = false;

        for (const pt of sampledPoints) {
          const projected = map.project([pt.lon, pt.lat]);
          if (
            !Number.isFinite(projected.x) ||
            !Number.isFinite(projected.y)
          ) {
            invalidProjection = true;
            break;
          }
          if (projected.x < minX) minX = projected.x;
          if (projected.x > maxX) maxX = projected.x;
          if (projected.y < minY) minY = projected.y;
          if (projected.y > maxY) maxY = projected.y;
        }

        if (invalidProjection) {
          refinementAttempts += 1;
          map.easeTo({
            zoom: Math.max(4, map.getZoom() - 0.8),
            padding: livePadding,
            duration: prefersReducedMotion ? 0 : 420,
            essential: true,
          });
          return;
        }

        const currentCenter = map.getCenter();
        const refined = computeRefinedCameraFromScreenBounds({
          minX,
          maxX,
          minY,
          maxY,
          width: liveWidth,
          height: liveHeight,
          padding: livePadding,
          currentCenter: [currentCenter.lng, currentCenter.lat],
          currentZoom: map.getZoom(),
          pitch: map.getPitch(),
          bearing: map.getBearing(),
          maxZoom: 14.3,
        });

        if (!refined) {
          map.off("idle", onIdleVerifyFit);
          return;
        }

        refinementAttempts += 1;
        map.easeTo({
          center: refined.center,
          zoom: refined.zoom,
          padding: livePadding,
          duration: prefersReducedMotion ? 0 : 420,
          essential: true,
        });
      };

      map.on("idle", onIdleVerifyFit);
      cleanupFitListener = () => map.off("idle", onIdleVerifyFit);

      // Place Start & Summit/End markers
      const startPt = parsed.points[0];
      const endPt = parsed.points[parsed.points.length - 1];

      const createEndpointBadge = (label: string, color: string, isSummit: boolean) => {
        const el = document.createElement("div");
        el.className = "pointer-events-none select-none";
        el.style.opacity = "0";
        el.style.transition = "opacity 350ms ease, transform 350ms cubic-bezier(0.22,1,0.36,1)";
        el.style.transform = "scale(0.88)";
        el.innerHTML = `
          <div class="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white border border-white/35 bg-[#060e1a]/88 shadow-lg">
            <span class="h-2.5 w-2.5 rounded-full border border-white/90" style="background:${color}"></span>
            <span>${label}${isSummit ? ` · ${Math.round(endPt.ele)} moh.` : ""}</span>
          </div>
        `;
        return el;
      };

      const startEl = createEndpointBadge("Start", "#f8fafc", false);
      const endEl = createEndpointBadge(
        selectedTrip.routeType === "Fra A til B" ? "Mål" : "Topp / Mål",
        selectedTrip.accentColor,
        selectedTrip.routeType !== "Fra A til B"
      );

      const startMarker = new maplibregl.Marker({ element: startEl, anchor: "bottom" })
        .setLngLat([startPt.lon, startPt.lat])
        .addTo(map);
      const endMarker = new maplibregl.Marker({ element: endEl, anchor: "bottom" })
        .setLngLat([endPt.lon, endPt.lat])
        .addTo(map);
      tripMarkersRef.current.push(startMarker, endMarker);

      // Prepare hovering trail photo markers along the GPX path
      const photoMarkerReveals: { progress: number; reveal: () => void; revealed: boolean }[] = [];

      selectedTrip.photos.forEach((photo, idx) => {
        const pt = getPointAtProgress(parsed!, photo.routeProgress);
        const wrapper = document.createElement("button");
        wrapper.type = "button";
        wrapper.className =
          "group relative flex flex-col items-center cursor-pointer focus:outline-none";
        wrapper.style.opacity = "0";
        wrapper.style.transform = "scale(0.85) translateY(8px)";
        wrapper.style.transition =
          "opacity 360ms cubic-bezier(0.22,1,0.36,1), transform 360ms cubic-bezier(0.22,1,0.36,1)";
        wrapper.style.zIndex = String(10 + idx);

        const sizeClass = isMobile ? "w-[74px]" : "w-[116px]";
        const imgHeightClass = isMobile ? "h-[52px]" : "h-[74px]";

        wrapper.innerHTML = `
          <div class="relative flex flex-col items-center">
            <div class="${sizeClass} rounded-xl p-1 border border-white/50 bg-[#060e1a]/82 shadow-[0_10px_26px_rgba(0,0,0,0.6)] transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-105 group-hover:border-white/90">
              <div class="relative ${imgHeightClass} w-full overflow-hidden rounded-lg bg-slate-900">
                <img src="${photo.thumbUrl}" alt="${photo.locationLabel}" class="h-full w-full object-cover" loading="eager" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#060e1a]/75 via-transparent to-transparent"></div>
                <span class="absolute bottom-1 left-1.5 right-1.5 truncate text-[10px] font-semibold text-white">${photo.locationLabel}</span>
              </div>
            </div>
            <div class="h-3.5 w-[1.5px] bg-white/75"></div>
            <span class="h-2.5 w-2.5 -mt-0.5 rounded-full border-2 border-white" style="background:${selectedTrip.accentColor}"></span>
          </div>
        `;

        wrapper.addEventListener("mouseenter", () => {
          wrapper.style.zIndex = "50";
        });
        wrapper.addEventListener("mouseleave", () => {
          wrapper.style.zIndex = String(10 + idx);
        });
        wrapper.addEventListener("click", (e) => {
          e.stopPropagation();
          onSelectPhotoRef.current(photo);
        });

        const marker = new maplibregl.Marker({
          element: wrapper,
          anchor: "bottom",
          offset: isMobile ? [0, -4] : photo.offset ?? [0, -6],
        })
          .setLngLat([pt.lon, pt.lat])
          .addTo(map);

        tripMarkersRef.current.push(marker);
        photoMarkersMapRef.current.set(photo.id, {
          marker,
          coords: [pt.lon, pt.lat],
        });

        photoMarkerReveals.push({
          progress: photo.routeProgress,
          revealed: false,
          reveal: () => {
            wrapper.style.opacity = "1";
            wrapper.style.transform = "scale(1) translateY(0)";
          },
        });
      });

      // Load optional bonus GPX trails (e.g. Vestveggen Via Ferrata on Romsdalseggen)
      const bonusFeatures: {
        type: "Feature";
        properties: { id: string; color: string };
        geometry: { type: "LineString"; coordinates: [number, number][] };
      }[] = [];
      const bonusNoteReveals: (() => void)[] = [];

      if (selectedTrip.bonusTrails && selectedTrip.bonusTrails.length > 0) {
        const loadedBonuses = await Promise.all(
          selectedTrip.bonusTrails.map(async (bonus) => {
            let bonusParsed = gpxCacheRef.current.get(bonus.id);
            if (!bonusParsed) {
              try {
                const res = await fetch(bonus.gpxPath);
                const xmlText = await res.text();
                bonusParsed = parseGpxXml(xmlText);
                gpxCacheRef.current.set(bonus.id, bonusParsed);
              } catch (err) {
                console.error("Failed to load bonus GPX:", err);
                return null;
              }
            }
            return bonusParsed && bonusParsed.coordinates.length >= 2
              ? { bonus, parsed: bonusParsed }
              : null;
          })
        );

        if (cancelled) return;

        loadedBonuses.forEach((entry) => {
          if (!entry) return;
          const { bonus, parsed: bonusParsed } = entry;
          bonusFeatures.push({
            type: "Feature",
            properties: { id: bonus.id, color: bonus.color },
            geometry: {
              type: "LineString",
              coordinates: bonusParsed.coordinates,
            },
          });

          const anchorPt = getPointAtProgress(
            bonusParsed,
            bonus.noteProgress ?? 0.4
          );
          const noteBtn = document.createElement("button");
          noteBtn.type = "button";
          noteBtn.className =
            "group relative flex flex-col items-center cursor-pointer focus:outline-none";
          noteBtn.style.opacity = "0";
          noteBtn.style.transform = "scale(0.88) translateY(-6px)";
          noteBtn.style.transition =
            "opacity 380ms cubic-bezier(0.22,1,0.36,1), transform 380ms cubic-bezier(0.22,1,0.36,1)";
          noteBtn.style.zIndex = "25";

          const cardWidthClass = isMobile ? "w-[124px]" : "w-[162px]";
          const thumbHeightClass = isMobile ? "h-[64px]" : "h-[92px]";
          const imageHtml = bonus.imageUrl
            ? `
              <div class="relative ${thumbHeightClass} w-full overflow-hidden rounded-lg bg-slate-900 mb-1.5">
                <img src="${bonus.imageUrl}" alt="${bonus.label}" class="h-full w-full object-cover object-[50%_30%]" loading="eager" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#060e1a]/45 via-transparent to-transparent"></div>
              </div>
            `
            : "";

          noteBtn.innerHTML = `
            <div class="relative flex flex-col items-center">
              <span class="h-2.5 w-2.5 -mb-0.5 rounded-full border-2 border-white shadow" style="background:${bonus.color}"></span>
              <div class="h-3.5 w-[1.5px] bg-white/80"></div>
              <div class="${bonus.imageUrl ? `${cardWidthClass} p-1.5` : "px-3 py-1.5"} rounded-xl border border-rose-300/45 bg-[#060e1a]/90 text-left shadow-[0_10px_26px_rgba(0,0,0,0.65)] backdrop-blur-md transition-transform duration-200 group-hover:scale-105 group-hover:border-rose-200/80">
                ${imageHtml}
                <div class="${bonus.imageUrl ? "px-1 pb-0.5" : ""}">
                  <div class="flex items-center gap-1.5 text-[10px] font-medium text-rose-200 truncate">
                    <span class="h-1.5 w-1.5 shrink-0 rounded-full" style="background:${bonus.color}"></span>
                    <span class="truncate">${bonus.label}</span>
                  </div>
                  <div class="mt-0.5 text-xs font-semibold text-white whitespace-nowrap">
                    ${bonus.note}
                  </div>
                </div>
              </div>
            </div>
          `;

          noteBtn.addEventListener("mouseenter", () => {
            noteBtn.style.zIndex = "55";
          });
          noteBtn.addEventListener("mouseleave", () => {
            noteBtn.style.zIndex = "25";
          });
          noteBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            userInteractedRef.current = true;
            const focusPt = getPointAtProgress(bonusParsed, 0.5);
            map.easeTo({
              center: [focusPt.lon, focusPt.lat],
              zoom: Math.max(map.getZoom(), 14.2),
              duration: 950,
              essential: true,
            });
            if (bonus.imageUrl) {
              onSelectPhotoRef.current({
                id: `bonus-photo-${bonus.id}`,
                url: bonus.imageUrl,
                thumbUrl: bonus.imageUrl,
                caption: bonus.note,
                locationLabel: bonus.label,
                photographer: "Privat bilde",
                routeProgress: bonus.noteProgress ?? 0.35,
                isPersonal: true,
              });
            }
          });

          const bonusMarker = new maplibregl.Marker({
            element: noteBtn,
            anchor: "top",
            offset: isMobile ? [0, 4] : [12, 6],
          })
            .setLngLat([anchorPt.lon, anchorPt.lat])
            .addTo(map);

          tripMarkersRef.current.push(bonusMarker);
          bonusNoteReveals.push(() => {
            noteBtn.style.opacity = "1";
            noteBtn.style.transform = "scale(1) translateY(0)";
          });
        });
      }

      const revealBonusTrails = () => {
        if (bonusFeatures.length === 0) return;
        const bonusSrc = map.getSource("bonus-route") as maplibregl.GeoJSONSource | undefined;
        if (bonusSrc) {
          bonusSrc.setData({
            type: "FeatureCollection",
            features: bonusFeatures,
          });
        }
        bonusNoteReveals.forEach((reveal) => reveal());
      };

      const revealFullRouteImmediately = () => {
        startEl.style.opacity = "1";
        startEl.style.transform = "scale(1)";
        endEl.style.opacity = "1";
        endEl.style.transform = "scale(1)";
        const src = map.getSource("trip-route") as maplibregl.GeoJSONSource | undefined;
        if (src) {
          src.setData({
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: parsed!.coordinates,
            },
          });
        }
        photoMarkerReveals.forEach((item) => {
          item.revealed = true;
          item.reveal();
        });
        revealBonusTrails();
      };

      if (prefersReducedMotion) {
        revealFullRouteImmediately();
        return;
      }

      // Begin progressive GPX route draw shortly after the camera starts diving in
      routeTimeoutRef.current = setTimeout(() => {
        if (cancelled) return;
        startEl.style.opacity = "1";
        startEl.style.transform = "scale(1)";

        const coords = parsed!.coordinates;
        const drawDuration = 1650;
        const startTime = performance.now();

        const step = (now: number) => {
          if (cancelled) return;
          const rawT = Math.min(1, (now - startTime) / drawDuration);
          // Smooth ease-out-cubic progression
          const eased = 1 - Math.pow(1 - rawT, 2.4);
          const count = Math.max(2, Math.round(eased * coords.length));
          const slice = coords.slice(0, count);

          const src = map.getSource("trip-route") as maplibregl.GeoJSONSource | undefined;
          if (src) {
            src.setData({
              type: "Feature",
              properties: {},
              geometry: {
                type: "LineString",
                coordinates: slice,
              },
            });
          }

          // Pop in hovering trail photos right as the GPX line reaches them
          photoMarkerReveals.forEach((item) => {
            if (!item.revealed && eased >= Math.max(0.08, item.progress - 0.05)) {
              item.revealed = true;
              item.reveal();
            }
          });

          if (rawT < 1) {
            routeAnimFrameRef.current = requestAnimationFrame(step);
          } else {
            endEl.style.opacity = "1";
            endEl.style.transform = "scale(1)";
            photoMarkerReveals.forEach((item) => {
              if (!item.revealed) {
                item.revealed = true;
                item.reveal();
              }
            });
            revealBonusTrails();
          }
        };

        routeAnimFrameRef.current = requestAnimationFrame(step);
      }, 650);
    };

    runTripAnimation();

    return () => {
      cancelled = true;
      cleanupFitListener?.();
    };
  }, [selectedTrip, isIntro]);

  // Gently pan toward active photo when selected from the strip or lightbox
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activePhotoId || !selectedTrip) return;
    const entry = photoMarkersMapRef.current.get(activePhotoId);
    if (!entry) return;
    userInteractedRef.current = true;
    map.easeTo({
      center: entry.coords,
      duration: 900,
      essential: true,
    });
  }, [activePhotoId, selectedTrip]);

  return (
    <div className="fixed inset-0 z-0 h-full w-full overflow-hidden bg-[#060e1a]">
      <div ref={containerRef} className="h-full w-full" />
      {/* Subtle atmospheric gradient overlay for contrast & Nordic fjord depth */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          selectedTrip
            ? "bg-gradient-to-b from-[#060e1a]/50 via-transparent to-[#060e1a]/70 opacity-75"
            : isIntro
              ? "bg-gradient-to-b from-[#060e1a]/72 via-[#060e1a]/48 to-[#060e1a]/86 opacity-100"
              : "bg-gradient-to-b from-[#060e1a]/65 via-[#060e1a]/30 to-[#060e1a]/82 opacity-100"
        }`}
      />
    </div>
  );
}
