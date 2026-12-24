"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { GIFT_CONFIG } from "@/lib/gift-config";
import { LiquidGlass } from "./LiquidGlass";

interface IntroExperienceProps {
  onContinue: () => void;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export function IntroExperience({ onContinue }: IntroExperienceProps) {
  const prefersReducedMotion = useReducedMotion();

  const d = (seconds: number) => (prefersReducedMotion ? 0 : seconds);

  return (
    <motion.main
      key="intro-stage"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0, transition: { duration: 0.15 } }
          : {
              opacity: 0,
              y: -18,
              scale: 0.98,
              transition: { duration: 0.28, ease: EASE_OUT_EXPO },
            }
      }
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center px-3.5 py-8 sm:px-6 sm:py-12"
    >
      <motion.section
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 28, scale: 0.96 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: d(0.6), ease: EASE_OUT_EXPO }}
        className="w-full"
      >
        <LiquidGlass
          variant="dark"
          className="rounded-[24px] px-5 py-6 sm:px-8 sm:py-8"
        >
          {/* Masked Headline Reveal */}
          <div className="overflow-hidden pb-1">
            <motion.h1
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { y: "100%", opacity: 0 }
              }
              animate={{ y: 0, opacity: 1 }}
              transition={{
                duration: d(0.55),
                delay: d(0.18),
                ease: EASE_OUT_EXPO,
              }}
              className="text-3xl font-bold tracking-tight text-white sm:text-5xl"
            >
              Hva er dette for no&apos;?
            </motion.h1>
          </div>

          {/* Lead Sentence */}
          <motion.p
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: d(0.5),
              delay: d(0.32),
              ease: EASE_OUT_EXPO,
            }}
            className="mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-100 sm:text-base"
          >
            Du ville ikke ha flere bjeller, det synes jeg ikke noe om. Men jeg
            får prøve å finne på noe annet
          </motion.p>

          {/* Expanding Hairline Divider */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 0 } : { scaleX: 0, opacity: 0 }
            }
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{
              duration: d(0.55),
              delay: d(0.42),
              ease: EASE_OUT_EXPO,
            }}
            className="mt-5 h-px origin-left bg-white/12"
          />

          {/* Letter Copy */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: d(0.55),
              delay: d(0.5),
              ease: EASE_OUT_EXPO,
            }}
            className="mt-4 space-y-3.5 text-xs leading-relaxed text-slate-200 sm:text-sm"
          >
            <p>Så istedet gir jeg deg litt Norsk natur i gave.</p>
            <p>
              Så hva er denne flotte nettsida til? Her har jeg lagt fram fire
              forslag til turer jeg veit er veldig fine å gå. Jeg har kartlagt
              vanskelighetsgrad, varighet/lengde, stigning i antall meter, og
              hvor lang tid det tar å kjøre dit fra Revetal.
            </p>
            <p>
              Ingen av turene trenger å ta lengre enn en dag, så vi trenger i
              teorien ikke å overnatte. Hvis det blir langt å kjøre kan vi i
              verste fall overnatte i campingbilen eller på et billig hotell før
              eller etter vi har gått turen.
            </p>
            <p>
              Jeg kan stille med det meste vi trenger, inkludert tursekk,
              primus, godt humør, transport med bil, sterk gjennomføringsvilje,
              og alt imellom. Du må ha dine egne tursko og passende turklær.
            </p>
            <p>
              Dette er bare forslag til (utfordrende) turer, men disse må man
              oppleve en gang i livet, så hvorfor ikke gjøre det nå? Jeg/vi kan
              selvsagt også finne noe annet!
            </p>
          </motion.div>

          {/* Highlighted ("Fremhevet") Planned Timeframe + Primary CTA */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: d(0.55),
              delay: d(0.74),
              ease: EASE_OUT_EXPO,
            }}
            className="mt-6 flex flex-col gap-4 rounded-2xl border border-white/15 bg-white/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5"
          >
            <div>
              <p className="text-xs font-medium text-slate-300 sm:text-sm">
                {GIFT_CONFIG.plannedWindowPrefix}
              </p>
              <p className="mt-0.5 text-2xl font-bold tracking-tight tabular-nums text-white sm:text-3xl">
                {GIFT_CONFIG.plannedWindowRange}
              </p>
            </div>

            <motion.button
              type="button"
              onClick={onContinue}
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: d(0.45),
                delay: d(0.92),
                ease: EASE_OUT_EXPO,
              }}
              className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#f4f8fc] px-5 py-3 text-sm font-semibold text-[#060e1a] transition hover:bg-white active:scale-[0.99] cursor-pointer sm:w-auto"
            >
              <span>Se turforslagene</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </motion.button>
          </motion.div>
        </LiquidGlass>
      </motion.section>
    </motion.main>
  );
}
