"use client";

import React, { useRef } from "react";
import { cn } from "@/lib/utils";

export const CardSpotlight = ({
  children,
  radius = 280,
  color = "rgba(36, 95, 115, 0.25)",
  className,
  ...props
}) => {
  const divRef = useRef(null);
  const rectRef = useRef(null);

  const handleMouseEnter = (e) => {
    rectRef.current = e.currentTarget.getBoundingClientRect();
  };

  const handleMouseMove = (e) => {
    if (!rectRef.current) {
      rectRef.current = e.currentTarget.getBoundingClientRect();
    }
    const el = divRef.current || e.currentTarget;
    if (!el || !rectRef.current) return;
    el.style.setProperty("--mouse-x", `${e.clientX - rectRef.current.left}px`);
    el.style.setProperty("--mouse-y", `${e.clientY - rectRef.current.top}px`);
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
  };

  return (
    <div
      ref={divRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "group relative rounded-3xl border border-zinc-800 bg-zinc-950/90 p-6 sm:p-7 overflow-hidden shadow-xl",
        className
      )}
      {...props}
    >
      {/* GPU Accelerated CSS Radial Spotlight Layer driven purely by CSS custom properties */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 transform-gpu"
        style={{
          background: `radial-gradient(${radius}px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), ${color}, transparent 80%)`,
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
};

export default CardSpotlight;
