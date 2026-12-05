import React from 'react';

export default function DashboardSkeleton() {
  return (
    <div className="space-y-8 text-[#F2F0EF] animate-pulse">
      {/* 1. Welcome Banner Skeleton */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0c1820] via-[#0f2330] to-[#0c1820] border border-[#1d3a47]/60 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3.5 w-full max-w-xl">
            {/* Badges */}
            <div className="flex items-center gap-2">
              <div className="h-6 w-32 rounded-full bg-[#1d3a47]/50" />
              <div className="h-6 w-28 rounded-full bg-[#1d3a47]/40" />
              <div className="h-6 w-24 rounded-full bg-[#1d3a47]/30" />
            </div>
            {/* Heading */}
            <div className="h-8 w-3/4 rounded-xl bg-[#1d3a47]/50" />
            {/* Subtitle */}
            <div className="h-4 w-full max-w-md rounded-lg bg-[#1d3a47]/30" />
          </div>
          {/* Action buttons skeleton */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="h-10 w-36 rounded-xl bg-[#1d3a47]/40" />
            <div className="h-10 w-40 rounded-xl bg-[#245F73]/40" />
          </div>
        </div>
      </div>

      {/* 2. 4 KPIs Stats Grid Skeleton */}
      <div className="space-y-3">
        <div className="h-4 w-44 rounded-lg bg-[#1d3a47]/40" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-[#0e1921]/90 border border-[#1d3a47]/60 rounded-2xl p-5 space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-24 rounded bg-[#1d3a47]/50" />
                <div className="w-8 h-8 rounded-xl bg-[#1d3a47]/40" />
              </div>
              <div className="space-y-1.5">
                <div className="h-7 w-20 rounded-lg bg-[#1d3a47]/60" />
                <div className="h-3 w-28 rounded bg-[#1d3a47]/30" />
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#1d3a47]/30" />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Middle Row: Continue Learning (7 col) + Today's Plan (5 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl bg-[#0e1921]/90 border border-[#1d3a47]/60 p-6 sm:p-7 min-h-[290px] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <div className="h-5 w-36 rounded-full bg-[#245F73]/40" />
              <div className="h-4 w-24 rounded bg-[#1d3a47]/40" />
            </div>
            <div className="h-4 w-28 rounded bg-[#1d3a47]/40" />
            <div className="h-7 w-3/4 rounded-xl bg-[#1d3a47]/60" />
            <div className="h-4 w-full max-w-lg rounded-lg bg-[#1d3a47]/30" />
          </div>
          <div className="pt-4 border-t border-[#1d3a47]/40 flex justify-between items-center">
            <div className="h-4 w-32 rounded bg-[#1d3a47]/30" />
            <div className="flex gap-2">
              <div className="h-9 w-20 rounded-xl bg-[#1d3a47]/40" />
              <div className="h-9 w-28 rounded-xl bg-[#245F73]/40" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-[#0e1921]/90 border border-[#1d3a47]/60 p-6 sm:p-7 min-h-[290px] flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b border-[#1d3a47]/40 pb-3">
              <div className="h-5 w-32 rounded bg-[#1d3a47]/50" />
              <div className="h-5 w-16 rounded-full bg-[#1d3a47]/30" />
            </div>
            <div className="space-y-2">
              {[1, 2, 3].map((idx) => (
                <div key={idx} className="h-12 rounded-2xl bg-[#080d12]/60 border border-[#1d3a47]/40 p-3" />
              ))}
            </div>
          </div>
          <div className="h-4 w-36 rounded bg-[#1d3a47]/30 pt-2 border-t border-[#1d3a47]/40" />
        </div>
      </div>

      {/* 4. Subject Mastery Breakdown Skeleton */}
      <div className="rounded-3xl bg-[#0e1921]/90 border border-[#1d3a47]/60 p-6 sm:p-7 space-y-5">
        <div className="flex justify-between items-center border-b border-[#1d3a47]/40 pb-3">
          <div className="h-5 w-44 rounded bg-[#1d3a47]/50" />
          <div className="h-4 w-24 rounded bg-[#1d3a47]/30" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-[#080d12]/60 border border-[#1d3a47]/40 space-y-3">
              <div className="flex justify-between">
                <div className="h-4 w-36 rounded bg-[#1d3a47]/50" />
                <div className="h-4 w-12 rounded bg-[#1d3a47]/40" />
              </div>
              <div className="h-2 w-full rounded-full bg-[#1d3a47]/30" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
