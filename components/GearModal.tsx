"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Backpack, Check, Tent, X } from "lucide-react";
import { GEAR_LIST, GIFT_CONFIG } from "@/lib/gift-config";
import { LiquidGlass } from "./LiquidGlass";

interface GearModalProps {
  open: boolean;
  onClose: () => void;
}

export function GearModal({ open, onClose }: GearModalProps) {
  const provided = GEAR_LIST.filter((i) => i.category === "provided");
  const bring = GEAR_LIST.filter((i) => i.category === "bring");

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div
            className="absolute inset-0 bg-[#060e1a]/75 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            className="relative z-10 w-full max-w-xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <LiquidGlass
              variant="dark"
              className="max-h-[85dvh] overflow-hidden rounded-[24px]"
            >
              <div className="flex max-h-[85dvh] flex-col">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-white/12 px-5 pt-5 pb-4 sm:px-6">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-white">
                      {GIFT_CONFIG.gearHeadline}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                      {GIFT_CONFIG.gearSummary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Lukk utstyrsliste"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Scrollable body */}
                <div className="space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
                  <section>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-200">
                      <Tent className="h-4 w-4 shrink-0 text-emerald-300" />
                      <span>Jeg kan ta med ved behov</span>
                    </h3>
                    <ul className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
                      {provided.map((item) => (
                        <li key={item.name} className="space-y-1">
                          <div className="flex items-center gap-2 text-sm font-semibold text-white">
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                            <span>{item.name}</span>
                          </div>
                          <p className="pl-5.5 text-xs leading-relaxed text-slate-200">
                            {item.detail}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="border-t border-white/10 pt-5">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-sky-200">
                      <Backpack className="h-4 w-4 shrink-0 text-sky-300" />
                      <span>Fint om du har selv</span>
                    </h3>
                    <ul className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
                      {bring.map((item) => (
                        <li key={item.name} className="space-y-1">
                          <div className="text-sm font-semibold text-white">
                            {item.name}
                          </div>
                          <p className="text-xs leading-relaxed text-slate-200">
                            {item.detail}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <p className="border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-200">
                    Vi tilpasser pakkelista sammen ut fra hvilken tur vi lander
                    på.
                  </p>
                </div>

                {/* Footer */}
                <div className="flex justify-end border-t border-white/10 px-5 py-3.5 sm:px-6">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl bg-[#f4f8fc] px-5 py-2 text-sm font-semibold text-[#060e1a] transition hover:bg-white cursor-pointer"
                  >
                    Lukk
                  </button>
                </div>
              </div>
            </LiquidGlass>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
