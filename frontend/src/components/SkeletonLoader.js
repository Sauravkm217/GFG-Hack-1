"use client";

import { useState, useEffect } from "react";

const STEPS = [
  { label: "Analyzing your question", icon: "🔍" },
  { label: "Generating SQL query", icon: "⚡" },
  { label: "Querying your data", icon: "🗄️" },
  { label: "Selecting chart types", icon: "📊" },
  { label: "Rendering dashboard", icon: "✨" },
];

export default function SkeletonLoader() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full flex flex-col">
      {/* Progress Steps */}
      <div className="flex items-center justify-center py-6">
        <div className="flex flex-col items-center gap-4 w-full max-w-sm">
          {/* Progress bar */}
          <div className="w-full h-1.5 bg-[var(--color-border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[var(--color-accent)] to-[#9B51E0] rounded-full transition-all duration-700 ease-out"
              style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
            />
          </div>

          {/* Current step label */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[var(--color-accent-light)] flex items-center justify-center text-sm">
              {STEPS[currentStep].icon}
            </div>
            <span className="text-sm font-medium text-[var(--color-text-primary)]" style={{ animation: "stepPulse 1.5s ease-in-out infinite" }}>
              {STEPS[currentStep].label}…
            </span>
          </div>
        </div>
      </div>

      {/* Skeleton Cards */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 px-1">
        {/* KPI Row */}
        <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={`kpi-${i}`}
              className="bg-white rounded-2xl p-6 border border-[var(--color-border)]"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <div className="skeleton h-3 w-20 mb-3" />
              <div className="skeleton h-8 w-28 mb-2" />
              <div className="skeleton h-2.5 w-16" />
            </div>
          ))}
        </div>

        {/* Large chart skeleton */}
        <div className="bg-white rounded-2xl p-6 border border-[var(--color-border)]">
          <div className="skeleton h-4 w-40 mb-2" />
          <div className="skeleton h-3 w-64 mb-6" />
          <div className="skeleton h-48 w-full rounded-xl" />
        </div>

        {/* Right chart skeleton */}
        <div className="bg-white rounded-2xl p-6 border border-[var(--color-border)]">
          <div className="skeleton h-4 w-36 mb-2" />
          <div className="skeleton h-3 w-52 mb-6" />
          <div className="skeleton h-48 w-full rounded-xl" />
        </div>

        {/* Table skeleton */}
        <div className="md:col-span-2 bg-white rounded-2xl p-6 border border-[var(--color-border)]">
          <div className="skeleton h-4 w-32 mb-4" />
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={`row-${i}`} className="flex gap-4">
                <div className="skeleton h-3 flex-1" />
                <div className="skeleton h-3 flex-1" />
                <div className="skeleton h-3 flex-1" />
                <div className="skeleton h-3 w-24" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
