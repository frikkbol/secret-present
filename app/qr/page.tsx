"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { GIFT_CONFIG } from "@/lib/gift-config";
import { LiquidGlass, LiquidGlassFilterDefs } from "@/components/LiquidGlass";

type CardFormat = "a6" | "square";

const emptySubscribe = () => () => {};

export default function QrCardPage() {
  const defaultOrigin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => "https://marco-fjelltur.vercel.app",
  );
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const url = customUrl ?? defaultOrigin;
  const [recipient, setRecipient] = useState<string>(GIFT_CONFIG.recipientName);
  const [sender, setSender] = useState<string>(GIFT_CONFIG.senderName);
  const [subtitle, setSubtitle] = useState(
    "Skann QR-koden for å få julegaven din",
  );
  const [format, setFormat] = useState<CardFormat>("a6");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    const targetUrl = url.trim() || "https://ut.no";
    QRCode.toDataURL(targetUrl, {
      width: 640,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#0a1628",
        light: "#ffffff",
      },
    })
      .then((dataUrl) => {
        if (active) setQrDataUrl(dataUrl);
      })
      .catch((err) => console.error("QR generation failed:", err));

    return () => {
      active = false;
    };
  }, [url]);

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `fjelltur-qr-${recipient.toLowerCase() || "gave"}.png`;
    a.click();
  };

  return (
    <div className="min-h-dvh bg-[#060e1a] px-4 py-6 text-slate-100 sm:px-8 sm:py-10">
      <LiquidGlassFilterDefs />

      {/* Top Controls (Hidden when printing) */}
      <div className="no-print mx-auto mb-8 max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <LiquidGlass variant="pill" interactive className="rounded-full">
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Tilbake til fjellturene</span>
            </Link>
          </LiquidGlass>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20 cursor-pointer sm:text-sm"
            >
              <Download className="h-4 w-4" />
              <span>Last ned QR (PNG)</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#f4f8fc] px-4 py-2 text-xs font-semibold text-[#060e1a] transition hover:bg-white cursor-pointer sm:text-sm"
            >
              <Printer className="h-4 w-4" />
              <span>Skriv ut gavekort</span>
            </button>
          </div>
        </div>

        <LiquidGlass variant="dark" className="rounded-[24px] p-5 sm:p-6">
          <h2 className="mb-4 text-sm font-semibold text-white sm:text-base">
            Lag utskriftsklart QR-gavekort til konvolutten
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-200">
                Nettadresse (lim inn publisert URL her)
              </span>
              <input
                type="url"
                value={url}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://din-side.vercel.app"
                className="w-full rounded-xl border border-white/20 bg-[#060e1a]/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-sky-300 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-200">
                Mottaker
              </span>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="w-full rounded-xl border border-white/20 bg-[#060e1a]/80 px-3.5 py-2.5 text-sm text-white focus:border-sky-300 focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-200">
                Signatur (Fra)
              </span>
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                className="w-full rounded-xl border border-white/20 bg-[#060e1a]/80 px-3.5 py-2.5 text-sm text-white focus:border-sky-300 focus:outline-none"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-200">
                Undertekst på kortet
              </span>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-xl border border-white/20 bg-[#060e1a]/80 px-3.5 py-2.5 text-sm text-white focus:border-sky-300 focus:outline-none"
              />
            </label>

            <div className="flex items-end gap-2 sm:col-span-2">
              <button
                type="button"
                onClick={() => setFormat("a6")}
                className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  format === "a6"
                    ? "border-white bg-[#f4f8fc] text-[#060e1a]"
                    : "border-white/20 bg-white/5 text-slate-200 hover:bg-white/15"
                }`}
              >
                Konvolutt-kort (A6)
              </button>
              <button
                type="button"
                onClick={() => setFormat("square")}
                className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  format === "square"
                    ? "border-white bg-[#f4f8fc] text-[#060e1a]"
                    : "border-white/20 bg-white/5 text-slate-200 hover:bg-white/15"
                }`}
              >
                Kvadratisk kort
              </button>
            </div>
          </div>
        </LiquidGlass>
      </div>

      {/* Printable Nordic Christmas Gift Card */}
      <div className="flex justify-center">
        <div
          className={`print-card-shadow relative overflow-hidden rounded-xl border border-slate-200 bg-[#fbfcfe] text-[#0c1a2e] shadow-xl ${
            format === "a6"
              ? "min-h-[590px] w-full max-w-[440px]"
              : "aspect-square w-full max-w-[480px]"
          } flex flex-col justify-between p-8 sm:p-10`}
        >
          {/* Subtle Nordic Alpine Contour Hairline */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 120"
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-24 w-full"
            preserveAspectRatio="none"
          >
            <path
              d="M0,108 L65,56 L120,82 L195,28 L265,74 L330,44 L400,88 L400,120 L0,120 Z"
              fill="#0c1a2e"
              fillOpacity={0.05}
            />
          </svg>

          {/* Header */}
          <div className="relative z-10 text-center">
            <p className="text-xs font-semibold text-slate-600">
              {GIFT_CONFIG.seasonLabel}
            </p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Til {recipient || "Marco"}
            </h1>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-700">
              {subtitle}
            </p>
          </div>

          {/* Crisp Centered QR Code */}
          <div className="relative z-10 my-5 flex flex-col items-center">
            <div className="rounded-lg border border-slate-200 bg-white p-3.5">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="QR-kode til fjelltur-gave"
                  className="h-48 w-48 sm:h-52 sm:w-52"
                />
              ) : (
                <div className="h-48 w-48 animate-pulse rounded bg-slate-100" />
              )}
            </div>
            <span className="mt-3 max-w-[280px] truncate font-mono text-xs text-slate-700">
              {url}
            </span>
          </div>

          {/* Footer Signature */}
          <div className="relative z-10 border-t border-slate-200 pt-4 text-center">
            <p className="text-xs font-medium text-slate-700">
              Fra en GOAT til en annen
            </p>
            <p className="mt-1 text-base font-bold text-slate-900">
              God jul, hilsen {sender}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
