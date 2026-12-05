"use client";

import React from "react";
import { CardSpotlight } from "@/components/ui/card-spotlight";
import { cn } from "@/lib/utils";

export function SpotlightCard({ item, className = "" }) {
  const Icon = item.icon;
  const color = "#245F73";

  return (
    <CardSpotlight
      color="rgba(36, 95, 115, 0.25)"
      className={cn(
        "flex flex-col justify-between gap-5 p-6 sm:p-7 min-h-[220px] transition-colors duration-300",
        "bg-[#0e1921]/90 border border-[#1d3a47] text-[#F2F0EF] shadow-xl",
        className
      )}
    >
      <div className="space-y-4">
        {Icon && (
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl shrink-0 transition-transform duration-300 bg-[#245F73]/20 border border-[#245F73]/40"
          >
            <Icon size={22} strokeWidth={2} style={{ color: "#3892ad" }} />
          </div>
        )}

        <div className="space-y-2">
          <h3 className="font-bold text-base sm:text-lg tracking-tight leading-snug text-[#F2F0EF]">
            {item.title}
          </h3>
          <p className="text-xs sm:text-[13px] leading-relaxed text-[#BBBDBC]">
            {item.description || item.desc}
          </p>
        </div>
      </div>

      {item.techs && (
        <div className="flex flex-wrap gap-1.5 pt-3">
          {item.techs.map((t, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 text-xs font-semibold rounded-md border bg-zinc-900/90 text-zinc-300 border-zinc-800"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </CardSpotlight>
  );
}

export default function SpotlightCards({ items = [], className = "" }) {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10", className)}>
      {items.map((item, idx) => (
        <SpotlightCard key={item.title || idx} item={item} />
      ))}
    </div>
  );
}
