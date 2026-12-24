"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Backpack,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  Layers,
  Map as MapIcon,
  QrCode,
  Route,
  Send,
  Tent,
  TrendingUp,
} from "lucide-react";
import { GIFT_CONFIG } from "@/lib/gift-config";
import { ParsedGpx } from "@/lib/gpx";
import { TrailPhoto, TripOption, TRIPS } from "@/lib/trips";
import { ElevationProfile } from "./ElevationProfile";
import { GearModal } from "./GearModal";
import { IntroExperience } from "./IntroExperience";
import { LiquidGlass, LiquidGlassFilterDefs } from "./LiquidGlass";
import { MapLayerMode, NorwayMap } from "./NorwayMap";
import { PhotoLightbox } from "./PhotoLightbox";

/**
 * Semantic DNT Norwegian trail grade badge:
 * Blue = Middels, Red = Krevende.
 */
function DifficultyBadge({ trip }: { trip: TripOption }) {
  const isModerate = trip.difficulty === "moderate";
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${
        isModerate
          ? "bg-sky-950/90 text-sky-200 ring-1 ring-sky-400/40"
          : "bg-rose-950/90 text-rose-200 ring-1 ring-rose-400/40"
      }`}
    >
      {trip.difficultyLabel}
    </span>
  );
}

export function TripExperience() {
  const [showIntro, setShowIntro] = useState(true);
  const [selectedTrip, setSelectedTrip] = useState<TripOption | null>(null);
  const [mapLayer, setMapLayer] = useState<MapLayerMode>("satellite");
  const [gpxByTrip, setGpxByTrip] = useState<Record<string, ParsedGpx>>({});
  const [activePhoto, setActivePhoto] = useState<TrailPhoto | null>(null);
  const [gearOpen, setGearOpen] = useState(false);
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  const handleEnterTrips = useCallback(() => {
    setShowIntro(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleOpenIntro = useCallback(() => {
    setSelectedTrip(null);
    setActivePhoto(null);
    setMobileSheetExpanded(false);
    setShowIntro(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleSelectTrip = useCallback((trip: TripOption) => {
    setShowIntro(false);
    setSelectedTrip(trip);
    setActivePhoto(null);
    setMobileSheetExpanded(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleBackToOverview = useCallback(() => {
    setSelectedTrip(null);
    setActivePhoto(null);
    setMobileSheetExpanded(false);
  }, []);

  const handleGpxLoaded = useCallback((tripId: string, gpx: ParsedGpx) => {
    setGpxByTrip((prev) => (prev[tripId] ? prev : { ...prev, [tripId]: gpx }));
  }, []);

  const handleShareInterest = useCallback(
    async (trip?: TripOption | null) => {
      const text = trip
        ? `Hei! Tusen takk for fin julegave. ${trip.name} ser veldig bra ut – la oss planlegge når det nærmer seg sommer!`
        : `Hei! Tusen takk for den fine fjelltur-julegaven. Gleder meg – la oss planlegge hvilken tur vi skal ta i sommer!`;

      // Try native mobile Web Share Sheet first
      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share({
            title: trip ? `Fjelltur: ${trip.name}` : "Sommerens fjelltur",
            text,
          });
          return;
        } catch (err) {
          if ((err as Error)?.name === "AbortError") return;
        }
      }

      // If phone number is configured, offer SMS deep link on mobile
      if (
        GIFT_CONFIG.senderPhone &&
        /iPhone|iPad|Android/i.test(navigator.userAgent)
      ) {
        const sep = /iPhone|iPad/i.test(navigator.userAgent) ? "&" : "?";
        window.location.href = `sms:${GIFT_CONFIG.senderPhone}${sep}body=${encodeURIComponent(text)}`;
        return;
      }

      // Fallback: copy message cleanly to clipboard
      try {
        await navigator.clipboard.writeText(text);
        showToast("Melding kopiert. Send meg det på LinkedIn");
      } catch {
        showToast(text);
      }
    },
    [showToast],
  );

  const currentGpx = selectedTrip ? (gpxByTrip[selectedTrip.id] ?? null) : null;

  return (
    <div className="relative min-h-dvh w-full text-slate-100">
      <LiquidGlassFilterDefs />

      {/* Live Full-Screen 3D Norway Map Backdrop */}
      <NorwayMap
        selectedTrip={selectedTrip}
        isIntro={showIntro}
        mapLayer={mapLayer}
        activePhotoId={activePhoto?.id ?? null}
        onSelectTrip={handleSelectTrip}
        onSelectPhoto={setActivePhoto}
        onGpxLoaded={handleGpxLoaded}
      />

      {/* =======================================================
          FLOATING TOP LIQUID GLASS BAR (VISIBLE AFTER INTRO)
          ======================================================= */}
      <AnimatePresence>
        {!showIntro && (
          <motion.header
            key="top-bar"
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-none fixed top-0 right-0 left-0 z-30 px-3 pt-3 sm:px-5 sm:pt-4"
          >
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
              {/* Left: Back to all trips when zoomed in, or revisit intro card from overview */}
              <div className="pointer-events-auto flex items-center gap-2">
                {selectedTrip ? (
                  <LiquidGlass
                    variant="pill"
                    interactive
                    className="rounded-full"
                  >
                    <button
                      type="button"
                      onClick={handleBackToOverview}
                      className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white sm:px-4 sm:text-sm cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Alle turer</span>
                    </button>
                  </LiquidGlass>
                ) : (
                  <LiquidGlass
                    variant="pill"
                    interactive
                    className="rounded-full"
                  >
                    <button
                      type="button"
                      onClick={handleOpenIntro}
                      className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white sm:px-4 sm:text-sm cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Om gaven</span>
                    </button>
                  </LiquidGlass>
                )}
              </div>

              {/* Right: Map Layer Toggle (3D Satellite / Kartverket Topo) + Gear Button */}
              <div className="pointer-events-auto flex items-center gap-2">
                <LiquidGlass variant="pill" className="rounded-full p-1">
                  <div
                    className="flex items-center gap-0.5 text-xs font-semibold"
                    role="group"
                    aria-label="Velg kartlag"
                  >
                    <button
                      type="button"
                      onClick={() => setMapLayer("satellite")}
                      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 transition cursor-pointer sm:px-3 ${
                        mapLayer === "satellite"
                          ? "bg-[#f4f8fc] text-[#060e1a]"
                          : "text-slate-200 hover:text-white"
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>3D Satellitt</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapLayer("topo")}
                      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 transition cursor-pointer sm:px-3 ${
                        mapLayer === "topo"
                          ? "bg-[#f4f8fc] text-[#060e1a]"
                          : "text-slate-200 hover:text-white"
                      }`}
                    >
                      <MapIcon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Kartverket</span>
                      <span className="sm:hidden">Topo</span>
                    </button>
                  </div>
                </LiquidGlass>

                <LiquidGlass
                  variant="pill"
                  interactive
                  className="rounded-full"
                >
                  <button
                    type="button"
                    onClick={() => setGearOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white sm:px-3.5 cursor-pointer"
                    aria-label="Se pakkeliste og turutstyr"
                  >
                    <Tent className="h-3.5 w-3.5 text-emerald-300" />
                    <span className="hidden sm:inline">Utstyr</span>
                  </button>
                </LiquidGlass>
              </div>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* =======================================================
          VIEW 0 & 1: INTRO STAGE -> 4 TRIP OPTIONS OVERVIEW
          ======================================================= */}
      <AnimatePresence mode="wait">
        {showIntro && !selectedTrip && (
          <IntroExperience key="intro" onContinue={handleEnterTrips} />
        )}

        {!showIntro && !selectedTrip && (
          <motion.main
            key="trips-overview"
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 mx-auto flex min-h-dvh max-w-6xl flex-col px-3.5 pt-20 pb-10 sm:px-6 sm:pt-24 sm:pb-14"
          >
            {/* 4 Trip Cards Grid */}
            <section className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
              {TRIPS.map((trip, index) => (
                <motion.div
                  key={trip.id}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 16 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.38,
                    delay: prefersReducedMotion ? 0 : index * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-full"
                >
                  <LiquidGlass
                    variant="dark"
                    interactive
                    className="group h-full overflow-hidden rounded-[24px] cursor-pointer"
                    onClick={() => handleSelectTrip(trip)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectTrip(trip);
                      }
                    }}
                  >
                    <article className="flex h-full flex-col">
                      {/* Hero Trail Image */}
                      <div className="relative h-48 w-full overflow-hidden sm:h-52">
                        <img
                          src={trip.heroImage}
                          alt={trip.name}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#091323] via-[#091323]/30 to-transparent" />

                        {/* Region & DNT Difficulty Grade */}
                        <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                          <span className="rounded-md bg-[#060e1a]/82 px-2.5 py-1 text-xs font-medium text-slate-100">
                            {trip.region}
                          </span>
                          <DifficultyBadge trip={trip} />
                        </div>

                        {/* Title overlay */}
                        <div className="absolute right-4 bottom-3 left-4">
                          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                            {trip.name}
                          </h2>
                          <p className="mt-0.5 text-xs font-medium text-slate-100 sm:text-sm">
                            {trip.subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Card Body & Required Stats */}
                      <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
                        <p className="text-sm leading-relaxed text-slate-100">
                          {trip.tagline}
                        </p>

                        {/* Clean Borderless Spec Grid */}
                        <dl className="space-y-3 border-t border-white/12 pt-3.5">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <dt className="flex items-center gap-1.5 text-xs text-slate-300">
                                <span>Lengde og tid</span>
                              </dt>
                              <dd className="mt-1 text-sm font-semibold tabular-nums text-white">
                                {trip.distanceKm.toLocaleString("nb-NO")} km ·{" "}
                                {trip.durationText}
                              </dd>
                              <dd className="text-xs text-slate-300">
                                {trip.distanceNote}
                              </dd>
                            </div>

                            <div>
                              <dt className="flex items-center gap-1.5 text-xs text-slate-300">
                                <span>Total stigning</span>
                              </dt>
                              <dd className="mt-1 text-sm font-semibold tabular-nums text-white">
                                +{trip.elevationGainM} hm
                              </dd>
                              <dd className="text-xs text-slate-300">
                                Topp {trip.summitElevationM} moh.
                              </dd>
                            </div>
                          </div>

                          <div className="flex items-baseline justify-between gap-3 border-t border-white/10 pt-3">
                            <div className="min-w-0">
                              <dt className="flex items-center gap-1.5 text-xs text-slate-300">
                                <span>
                                  Bil fra {GIFT_CONFIG.departurePlace}
                                </span>
                              </dt>
                              <dd className="mt-0.5 text-xs text-slate-300">
                                ca. {trip.driveDistanceKm} km
                              </dd>
                            </div>
                            <dd className="shrink-0 text-sm font-semibold tabular-nums text-amber-100">
                              {trip.driveTimeFromRevetal}
                            </dd>
                          </div>
                        </dl>

                        {/* Single Clear Card Action */}
                        <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs font-semibold text-sky-200 sm:text-sm">
                          <span>Utforsk ruta på kartet</span>
                          <span
                            aria-hidden="true"
                            className="transition-transform duration-200 group-hover:translate-x-1"
                          >
                            →
                          </span>
                        </div>
                      </div>
                    </article>
                  </LiquidGlass>
                </motion.div>
              ))}
            </section>

            {/* Gear & Camping Highlight Card */}
            <section className="mt-5 sm:mt-6">
              <LiquidGlass variant="dark" className="rounded-[24px] p-5 sm:p-6">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-200">
                      <Tent className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white sm:text-lg">
                        {GIFT_CONFIG.gearHeadline}
                      </h3>
                      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-200">
                        {GIFT_CONFIG.gearSummary}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setGearOpen(true)}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 cursor-pointer sm:text-sm"
                  >
                    <Backpack className="h-4 w-4 text-emerald-300" />
                    <span>Se utstyrsliste</span>
                  </button>
                </div>
              </LiquidGlass>
            </section>

            {/* Bottom Actions & Attribution */}
            <footer className="mt-6 flex flex-col items-center justify-between gap-3 px-1 text-xs text-slate-200 sm:flex-row">
              <span>
                GPX-data og turbilder fra UT.no · Kart: Esri og Kartverket
              </span>
              <div className="flex items-center gap-2.5">
                <Link
                  href="/qr"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-white/20"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>QR-gavekort</span>
                </Link>
              </div>
            </footer>
          </motion.main>
        )}
      </AnimatePresence>

      {/* =======================================================
          VIEW 2: SELECTED TRIP 3D MAP EXPLORER HUD
          ======================================================= */}
      <AnimatePresence>
        {selectedTrip && (
          <>
            {/* Quick Trip Switcher Strip */}
            <motion.div
              key="trip-switcher"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-none fixed top-16 right-0 left-0 z-20 flex justify-center px-3 sm:top-[68px]"
            >
              <LiquidGlass
                variant="pill"
                className="pointer-events-auto max-w-full overflow-x-auto no-scrollbar rounded-full p-1"
              >
                <div className="flex items-center gap-1">
                  {TRIPS.map((t) => {
                    const active = t.id === selectedTrip.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleSelectTrip(t)}
                        className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-[#f4f8fc] text-[#060e1a]"
                            : "text-slate-200 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: t.accentColor }}
                        />
                        <span>{t.name.split(" ")[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </LiquidGlass>
            </motion.div>

            {/* DESKTOP LEFT FLOATING LIQUID GLASS INSPECTOR */}
            <motion.aside
              key={`desktop-panel-${selectedTrip.id}`}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto fixed top-28 bottom-5 left-5 z-20 hidden w-[385px] md:block"
            >
              <LiquidGlass
                variant="dark"
                className="flex h-full flex-col overflow-hidden rounded-[24px]"
              >
                <div className="flex h-full flex-col space-y-4 overflow-y-auto p-5">
                  {/* Title & Metadata */}
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-200">
                        {selectedTrip.region}
                      </span>
                      <DifficultyBadge trip={selectedTrip} />
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-white">
                      {selectedTrip.name}
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-slate-200">
                      {selectedTrip.subtitle}
                    </p>
                  </div>

                  {/* Clean Borderless 2x2 Spec Grid */}
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5 border-y border-white/12 py-3.5">
                    <div>
                      <dt className="flex items-center gap-1.5 text-xs text-slate-300">
                        <Route className="h-3.5 w-3.5 text-sky-300" />
                        <span>Total lengde</span>
                      </dt>
                      <dd className="mt-1 text-base font-bold tabular-nums text-white">
                        {selectedTrip.distanceKm.toLocaleString("nb-NO")} km
                      </dd>
                      <dd className="text-xs text-slate-300">
                        {selectedTrip.distanceNote}
                      </dd>
                    </div>

                    <div>
                      <dt className="flex items-center gap-1.5 text-xs text-slate-300">
                        <Clock className="h-3.5 w-3.5 text-sky-300" />
                        <span>Varighet</span>
                      </dt>
                      <dd className="mt-1 text-base font-bold tabular-nums text-white">
                        {selectedTrip.durationText}
                      </dd>
                      <dd className="text-xs leading-snug text-slate-300">
                        {selectedTrip.durationHoursNote}
                      </dd>
                    </div>

                    <div>
                      <dt className="flex items-center gap-1.5 text-xs text-slate-300">
                        <TrendingUp className="h-3.5 w-3.5 text-emerald-300" />
                        <span>Total stigning</span>
                      </dt>
                      <dd className="mt-1 text-base font-bold tabular-nums text-white">
                        +{selectedTrip.elevationGainM} m
                      </dd>
                      <dd className="text-xs text-slate-300">
                        Topp {selectedTrip.summitElevationM} moh.
                      </dd>
                    </div>

                    <div>
                      <dt className="flex items-center gap-1.5 text-xs text-slate-300">
                        <Car className="h-3.5 w-3.5 text-amber-300" />
                        <span>Bil fra {GIFT_CONFIG.departurePlace}</span>
                      </dt>
                      <dd className="mt-1 text-base font-bold tabular-nums text-amber-100">
                        {selectedTrip.driveTimeFromRevetal}
                      </dd>
                      <dd className="text-xs text-slate-300">
                        ca. {selectedTrip.driveDistanceKm} km
                      </dd>
                    </div>
                  </dl>

                  {/* Real GPX Elevation Profile */}
                  <ElevationProfile
                    gpx={currentGpx}
                    accentColor={selectedTrip.accentColor}
                  />

                  {/* Description & Tip */}
                  <div className="space-y-3 text-xs leading-relaxed text-slate-100">
                    <p>{selectedTrip.description}</p>
                    <p className="rounded-xl bg-white/[0.06] px-3.5 py-2.5 text-slate-100">
                      {selectedTrip.specialTip}
                    </p>
                  </div>

                  {/* Trail Photo Strip */}
                  <div>
                    <div className="mb-2 text-xs font-medium text-slate-200">
                      Bilder langs stien
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {selectedTrip.photos.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setActivePhoto(photo)}
                          className="group relative aspect-square overflow-hidden rounded-lg border border-white/25 bg-slate-900 transition hover:border-white cursor-pointer"
                          title={photo.locationLabel}
                        >
                          <img
                            src={photo.thumbUrl}
                            alt={photo.locationLabel}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Gear note */}
                  <button
                    type="button"
                    onClick={() => setGearOpen(true)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-left text-xs text-slate-100 transition hover:bg-white/[0.12] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Tent className="h-4 w-4 shrink-0 text-emerald-300" />
                      <span>
                        Jeg har telt, primus, liggeunderlag og turutstyr hvis vi
                        trenger det.
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold text-emerald-200">
                      Utstyr →
                    </span>
                  </button>

                  {/* Non-binding Primary CTA + UT.no & GPX links */}
                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleShareInterest(selectedTrip)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f4f8fc] px-4 py-3 text-sm font-semibold text-[#060e1a] transition hover:bg-white cursor-pointer"
                    >
                      <Send className="h-4 w-4" />
                      <span>Dette frister! La oss planlegge</span>
                    </button>
                    <p className="text-center text-xs leading-snug text-slate-200">
                      Helt uforpliktende – vi bestemmer endelig tur og dato
                      sammen senere.
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                      <a
                        href={selectedTrip.utUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sky-200 hover:text-white"
                      >
                        <span>Se på UT.no</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={selectedTrip.gpxPath}
                        download={`${selectedTrip.id}.gpx`}
                        className="inline-flex items-center gap-1 text-slate-200 hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Last ned GPX</span>
                      </a>
                    </div>
                  </div>
                </div>
              </LiquidGlass>
            </motion.aside>

            {/* MOBILE COLLAPSIBLE LIQUID GLASS BOTTOM SHEET */}
            <motion.div
              key={`mobile-sheet-${selectedTrip.id}`}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto fixed right-2.5 bottom-2.5 left-2.5 z-20 md:hidden"
            >
              <LiquidGlass
                variant="dark"
                className="overflow-hidden rounded-[22px]"
              >
                <div className="px-4 pt-3 pb-3.5">
                  <button
                    type="button"
                    onClick={() => setMobileSheetExpanded((v) => !v)}
                    className="mb-2 flex w-full flex-col items-center cursor-pointer"
                    aria-label={
                      mobileSheetExpanded
                        ? "Minimer turdetaljer"
                        : "Utvid turdetaljer"
                    }
                  >
                    <span className="h-1 w-10 rounded-full bg-white/35" />
                  </button>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-lg font-bold text-white">
                          {selectedTrip.name}
                        </h2>
                        <DifficultyBadge trip={selectedTrip} />
                      </div>
                      <p className="truncate text-xs text-slate-200">
                        {selectedTrip.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMobileSheetExpanded((v) => !v)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white cursor-pointer"
                      aria-label="Vis eller skjul detaljer"
                    >
                      {mobileSheetExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronUp className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Compact Always-Visible Core Metrics */}
                  <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-white/12 pt-2.5">
                    <div>
                      <dt className="text-[11px] text-slate-300">
                        Lengde / tid
                      </dt>
                      <dd className="text-xs font-semibold tabular-nums text-white">
                        {selectedTrip.distanceKm.toLocaleString("nb-NO")} km ·{" "}
                        {selectedTrip.durationText}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-300">Stigning</dt>
                      <dd className="text-xs font-semibold tabular-nums text-emerald-200">
                        +{selectedTrip.elevationGainM} hm
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-300">
                        Bil {GIFT_CONFIG.departurePlace}
                      </dt>
                      <dd className="text-xs font-semibold tabular-nums text-amber-100">
                        {selectedTrip.driveTimeFromRevetal.replace("ca. ", "")}
                      </dd>
                    </div>
                  </dl>

                  {/* Quick photo thumbnails strip when collapsed */}
                  {!mobileSheetExpanded && (
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {selectedTrip.photos.map((photo) => (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => setActivePhoto(photo)}
                            className="h-10 w-10 overflow-hidden rounded-lg border border-white/25 bg-slate-900 cursor-pointer"
                          >
                            <img
                              src={photo.thumbUrl}
                              alt={photo.locationLabel}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileSheetExpanded(true)}
                        className="rounded-xl border border-white/25 bg-white/12 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        Mer info ↑
                      </button>
                    </div>
                  )}

                  {/* Expanded Scrollable Details */}
                  <AnimatePresence initial={false}>
                    {mobileSheetExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 max-h-[54dvh] space-y-3 overflow-y-auto pr-0.5 pb-1">
                          <ElevationProfile
                            gpx={currentGpx}
                            accentColor={selectedTrip.accentColor}
                          />

                          <p className="text-xs leading-relaxed text-slate-100">
                            {selectedTrip.description}
                          </p>

                          <p className="rounded-xl bg-white/[0.06] px-3 py-2.5 text-xs leading-relaxed text-slate-100">
                            {selectedTrip.specialTip}
                          </p>

                          <div className="grid grid-cols-4 gap-1.5">
                            {selectedTrip.photos.map((photo) => (
                              <button
                                key={photo.id}
                                type="button"
                                onClick={() => setActivePhoto(photo)}
                                className="aspect-square overflow-hidden rounded-lg border border-white/25 bg-slate-900 cursor-pointer"
                              >
                                <img
                                  src={photo.thumbUrl}
                                  alt={photo.locationLabel}
                                  className="h-full w-full object-cover"
                                />
                              </button>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => setGearOpen(true)}
                            className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2.5 text-left text-xs text-slate-100 cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <Tent className="h-4 w-4 shrink-0 text-emerald-300" />
                              <span>
                                Jeg har telt, primus, liggeunderlag og turutstyr
                                hvis vi trenger det.
                              </span>
                            </span>
                            <span className="shrink-0 font-semibold text-emerald-200">
                              Liste →
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleShareInterest(selectedTrip)}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f4f8fc] px-4 py-3 text-sm font-semibold text-[#060e1a] cursor-pointer"
                          >
                            <Send className="h-4 w-4" />
                            <span>Dette frister! La oss planlegge</span>
                          </button>

                          <p className="text-center text-xs text-slate-200">
                            Helt uforpliktende – vi planlegger videre sammen
                            senere.
                          </p>

                          <div className="flex items-center justify-between pt-1 text-xs">
                            <a
                              href={selectedTrip.utUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-sky-200"
                            >
                              <span>Åpne på UT.no</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                            <a
                              href={selectedTrip.gpxPath}
                              download={`${selectedTrip.id}.gpx`}
                              className="inline-flex items-center gap-1 text-slate-200"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Last ned GPX</span>
                            </a>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </LiquidGlass>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Modals */}
      <GearModal open={gearOpen} onClose={() => setGearOpen(false)} />
      <PhotoLightbox
        photos={selectedTrip?.photos ?? []}
        activePhoto={activePhoto}
        onSelectPhoto={setActivePhoto}
        onClose={() => setActivePhoto(null)}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-6 left-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2"
          >
            <LiquidGlass variant="pill" className="rounded-xl px-4 py-3">
              <div className="flex items-center gap-2.5 text-xs font-medium text-white sm:text-sm">
                <Check className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>{toastMessage}</span>
              </div>
            </LiquidGlass>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
