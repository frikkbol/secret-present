"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, ChevronLeft, ChevronRight, MapPin, X } from "lucide-react";
import { TrailPhoto } from "@/lib/trips";
import { LiquidGlass } from "./LiquidGlass";

interface PhotoLightboxProps {
  photos: TrailPhoto[];
  activePhoto: TrailPhoto | null;
  onSelectPhoto: (photo: TrailPhoto) => void;
  onClose: () => void;
}

export function PhotoLightbox({
  photos,
  activePhoto,
  onSelectPhoto,
  onClose,
}: PhotoLightboxProps) {
  const currentIdx = activePhoto
    ? photos.findIndex((p) => p.id === activePhoto.id)
    : -1;

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && currentIdx >= 0) {
        onSelectPhoto(photos[(currentIdx + 1) % photos.length]);
      }
      if (e.key === "ArrowLeft" && currentIdx >= 0) {
        onSelectPhoto(photos[(currentIdx - 1 + photos.length) % photos.length]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhoto, currentIdx, photos, onClose, onSelectPhoto]);

  return (
    <AnimatePresence>
      {activePhoto && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div
            className="absolute inset-0 bg-[#060e1a]/80 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            key={activePhoto.id}
            className="relative z-10 w-full max-w-2xl"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <LiquidGlass variant="dark" className="overflow-hidden rounded-[24px]">
              <div className="relative">
                {/* Main image */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                  <img
                    src={activePhoto.url}
                    alt={activePhoto.caption}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060e1a]/70 via-transparent to-[#060e1a]/30" />

                  {/* Close button */}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Lukk bilde"
                    className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-[#060e1a]/80 text-white transition hover:bg-[#060e1a] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  {/* Location label */}
                  <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#060e1a]/80 px-2.5 py-1 text-xs font-medium text-white">
                    <MapPin className="h-3.5 w-3.5 text-sky-300" />
                    <span>{activePhoto.locationLabel}</span>
                  </div>

                  {/* Prev / Next arrows */}
                  {currentIdx >= 0 && photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectPhoto(
                            photos[(currentIdx - 1 + photos.length) % photos.length]
                          )
                        }
                        aria-label="Forrige bilde"
                        className="absolute top-1/2 left-3 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-[#060e1a]/75 text-white transition hover:bg-[#060e1a] cursor-pointer"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectPhoto(photos[(currentIdx + 1) % photos.length])
                        }
                        aria-label="Neste bilde"
                        className="absolute top-1/2 right-3 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-[#060e1a]/75 text-white transition hover:bg-[#060e1a] cursor-pointer"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Caption bar */}
                <div className="px-5 py-4 sm:px-6">
                  <p className="text-sm leading-relaxed text-white sm:text-base">
                    {activePhoto.caption}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-xs text-slate-200">
                    <span className="inline-flex items-center gap-1.5">
                      <Camera className="h-3.5 w-3.5 text-slate-300" />
                      <span>
                        {activePhoto.isPersonal
                          ? activePhoto.photographer || "Privat bilde"
                          : `Foto: ${activePhoto.photographer} (UT.no)`}
                      </span>
                    </span>
                    {currentIdx >= 0 && (
                      <span className="font-medium tabular-nums text-slate-200">
                        {currentIdx + 1} / {photos.length}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </LiquidGlass>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
