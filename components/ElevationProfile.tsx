"use client";

import React, { useMemo } from "react";
import { ParsedGpx, sampleElevationProfile } from "@/lib/gpx";

interface ElevationProfileProps {
  gpx: ParsedGpx | null;
  accentColor: string;
}

export function ElevationProfile({ gpx, accentColor }: ElevationProfileProps) {
  const chart = useMemo(() => {
    if (!gpx || gpx.points.length < 2) return null;
    const pts = sampleElevationProfile(gpx, 56);
    const width = 320;
    const height = 74;
    const padX = 4;
    const padTop = 8;
    const padBottom = 6;
    const minE = Math.min(...pts.map((p) => p.ele));
    const maxE = Math.max(...pts.map((p) => p.ele));
    const range = Math.max(10, maxE - minE);
    const maxDist = Math.max(0.1, pts[pts.length - 1].distKm);

    const coords = pts.map((p) => {
      const x = padX + (p.distKm / maxDist) * (width - padX * 2);
      const y =
        height -
        padBottom -
        ((p.ele - minE) / range) * (height - padTop - padBottom);
      return { x, y };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(" ");

    const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${height} L${coords[0].x.toFixed(1)},${height} Z`;

    return {
      width,
      height,
      linePath,
      areaPath,
      minE: Math.round(minE),
      maxE: Math.round(maxE),
    };
  }, [gpx]);

  if (!chart) {
    return (
      <div className="h-[84px] w-full animate-pulse rounded-xl bg-white/5" />
    );
  }

  const gradId = `ele-grad-${accentColor.replace("#", "")}`;

  return (
    <div className="rounded-xl bg-slate-950/40 px-3 py-2.5">
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-200">Høydeprofil (GPX)</span>
        <span className="font-semibold tabular-nums text-white">
          {chart.minE}–{chart.maxE} moh.
        </span>
      </div>
      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="h-[60px] w-full overflow-visible"
        preserveAspectRatio="none"
        aria-label="Høydeprofil fra GPX-spor"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.35" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={chart.areaPath} fill={`url(#${gradId})`} />
        <path
          d={chart.linePath}
          fill="none"
          stroke={accentColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
