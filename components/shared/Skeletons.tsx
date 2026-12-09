"use client";

import React from "react";
import { useTheme } from "@/lib/themeContext";

export function SkeletonBox({ className = "h-4 w-full rounded-lg" }: { className?: string }) {
  const { isLight } = useTheme();
  return (
    <div
      className={`animate-pulse ${
        isLight ? "bg-slate-200/90" : "bg-white/10"
      } ${className}`}
    />
  );
}

export function KpiRowSkeleton({ count = 4 }: { count?: number }) {
  const { isLight } = useTheme();
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`rounded-2xl border p-5 space-y-3 ${
            isLight
              ? "bg-white border-slate-200 shadow-sm"
              : "bg-[#111622]/80 border-white/10"
          }`}
        >
          <div className="flex items-center justify-between">
            <SkeletonBox className="h-3 w-24 rounded" />
            <SkeletonBox className="h-9 w-9 rounded-xl" />
          </div>
          <SkeletonBox className="h-7 w-28 rounded-lg" />
          <SkeletonBox className="h-2.5 w-32 rounded" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  const { isLight } = useTheme();
  return (
    <div
      className={`rounded-2xl border overflow-hidden ${
        isLight ? "bg-white border-slate-200" : "bg-[#111622]/85 border-white/10"
      }`}
    >
      <div
        className={`px-5 py-3.5 border-b flex items-center gap-4 ${
          isLight ? "bg-slate-50 border-slate-200" : "bg-[#0B101E] border-white/10"
        }`}
      >
        {Array.from({ length: cols }).map((_, c) => (
          <SkeletonBox key={c} className="h-3 flex-1 rounded" />
        ))}
      </div>
      <div className={`divide-y ${isLight ? "divide-slate-100" : "divide-white/5"}`}>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="px-5 py-4 flex items-center gap-4">
            {Array.from({ length: cols }).map((_, c) => (
              <SkeletonBox
                key={c}
                className={`h-3.5 flex-1 rounded ${c === 0 ? "max-w-[160px]" : ""}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  const { isLight } = useTheme();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`rounded-2xl border p-5 space-y-3.5 ${
            isLight ? "bg-white border-slate-200" : "bg-[#141A28] border-white/10"
          }`}
        >
          <div className="flex items-center justify-between">
            <SkeletonBox className="h-5 w-20 rounded-full" />
            <SkeletonBox className="h-4 w-12 rounded" />
          </div>
          <SkeletonBox className="h-5 w-3/4 rounded-lg" />
          <SkeletonBox className="h-3 w-full rounded" />
          <SkeletonBox className="h-3 w-2/3 rounded" />
          <div className="pt-2 flex gap-2">
            <SkeletonBox className="h-8 w-20 rounded-lg" />
            <SkeletonBox className="h-8 w-20 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function KanbanSkeleton({ columns = 4 }: { columns?: number }) {
  const { isLight } = useTheme();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: columns }).map((_, c) => (
        <div
          key={c}
          className={`rounded-2xl border p-4 space-y-3 ${
            isLight ? "bg-slate-50 border-slate-200" : "bg-[#111622]/70 border-white/10"
          }`}
        >
          <div className="flex items-center justify-between pb-2">
            <SkeletonBox className="h-4 w-24 rounded" />
            <SkeletonBox className="h-5 w-8 rounded-full" />
          </div>
          {Array.from({ length: 3 }).map((_, card) => (
            <div
              key={card}
              className={`rounded-xl border p-3.5 space-y-2.5 ${
                isLight ? "bg-white border-slate-200" : "bg-[#0B101E] border-white/10"
              }`}
            >
              <SkeletonBox className="h-4 w-3/4 rounded" />
              <SkeletonBox className="h-3 w-1/2 rounded" />
              <div className="flex justify-between pt-1">
                <SkeletonBox className="h-3 w-16 rounded" />
                <SkeletonBox className="h-3 w-12 rounded" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function PageWorkspaceSkeleton() {
  const { isLight } = useTheme();
  return (
    <div
      className={`min-h-screen w-full p-6 space-y-6 ${
        isLight ? "bg-[#F6F7FB]" : "bg-[#060B19]"
      }`}
    >
      {/* Top Bar Skeleton */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <SkeletonBox className="h-9 w-9 rounded-xl" />
          <div className="space-y-2">
            <SkeletonBox className="h-5 w-48 rounded-lg" />
            <SkeletonBox className="h-3 w-64 rounded" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SkeletonBox className="h-9 w-28 rounded-xl" />
          <SkeletonBox className="h-9 w-32 rounded-xl" />
        </div>
      </div>

      <KpiRowSkeleton count={4} />
      <TableSkeleton rows={6} cols={5} />
    </div>
  );
}
