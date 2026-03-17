"use client";

import { useState } from "react";
import ChartCard from "./ChartCard";

export default function Dashboard({ charts, summary, sql, rawData, onRegenerate }) {
  const [showSQL, setShowSQL] = useState(false);
  const [showTable, setShowTable] = useState(false);

  // Separate KPI cards from regular charts
  const kpiCharts = charts.filter((c) => c.type === "kpi");
  const regularCharts = charts.filter((c) => c.type !== "kpi");

  return (
    <div className="space-y-5">
      {/* Summary Banner */}
      {summary && (
        <div className="flex items-start gap-3 p-4 bg-[var(--color-accent-light)] rounded-2xl border border-[var(--color-accent)] border-opacity-15 fade-in">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[var(--color-text-primary)] leading-relaxed">
              {summary}
            </p>
            <div className="flex items-center gap-3 mt-2">
              <button
                onClick={() => setShowSQL(!showSQL)}
                className="text-xs text-[var(--color-accent)] hover:underline cursor-pointer flex items-center gap-1"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 18 22 12 16 6" />
                  <polyline points="8 6 2 12 8 18" />
                </svg>
                {showSQL ? "Hide SQL" : "View SQL"}
              </button>
              {rawData.length > 0 && (
                <button
                  onClick={() => setShowTable(!showTable)}
                  className="text-xs text-[var(--color-accent)] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <line x1="3" y1="9" x2="21" y2="9" />
                    <line x1="3" y1="15" x2="21" y2="15" />
                    <line x1="9" y1="3" x2="9" y2="21" />
                  </svg>
                  {showTable ? "Hide data" : "View raw data"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SQL Preview */}
      {showSQL && sql && (
        <div className="bg-[#1A1A2E] text-[#E5E7EB] rounded-2xl p-5 text-sm font-mono overflow-x-auto scale-in">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-[#6B7280] font-sans uppercase tracking-wider">Generated SQL</span>
            <button
              onClick={() => navigator.clipboard.writeText(sql)}
              className="text-xs text-[#6B7280] hover:text-white transition-colors cursor-pointer font-sans flex items-center gap-1"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy
            </button>
          </div>
          <code className="whitespace-pre-wrap text-xs leading-relaxed break-all">{sql}</code>
        </div>
      )}

      {/* KPI Cards Row */}
      {kpiCharts.length > 0 && (
        <div className={`grid gap-4 ${
          kpiCharts.length === 1 ? "grid-cols-1 md:grid-cols-2" :
          kpiCharts.length === 2 ? "grid-cols-2" :
          kpiCharts.length === 3 ? "grid-cols-2 md:grid-cols-3" :
          "grid-cols-2 md:grid-cols-4"
        }`}>
          {kpiCharts.map((chart, i) => (
            <ChartCard
              key={`kpi-${i}`}
              chart={chart}
              index={i}
              onRegenerate={onRegenerate}
            />
          ))}
        </div>
      )}

      {/* Regular Charts Grid */}
      {regularCharts.length > 0 && (
        <div className={`grid gap-4 ${
          regularCharts.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2"
        }`}>
          {regularCharts.map((chart, i) => (
            <ChartCard
              key={`chart-${i}`}
              chart={chart}
              index={kpiCharts.length + i}
              onRegenerate={(originalIdx) => onRegenerate(kpiCharts.length + originalIdx)}
            />
          ))}
        </div>
      )}

      {/* Raw Data Table */}
      {showTable && rawData.length > 0 && (
        <div className="chart-card p-6 scale-in">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">
                Raw Data
              </h3>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                Showing {Math.min(rawData.length, 100)} of {rawData.length} rows
              </p>
            </div>
          </div>
          <div className="border border-[var(--color-border)] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[var(--color-canvas)]">
                    {Object.keys(rawData[0]).map((col, i) => (
                      <th key={i} className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider whitespace-nowrap">
                        {col.replace(/_/g, " ")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rawData.slice(0, 50).map((row, ri) => (
                    <tr key={ri} className="border-t border-[var(--color-border)] hover:bg-[var(--color-canvas)] transition-colors">
                      {Object.values(row).map((cell, ci) => (
                        <td key={ci} className="px-4 py-2.5 text-xs text-[var(--color-text-primary)] whitespace-nowrap">
                          {cell === null ? (
                            <span className="text-[var(--color-text-muted)] italic">null</span>
                          ) : typeof cell === "number" ? (
                            <span className="font-medium tabular-nums">
                              {cell % 1 === 0 ? cell.toLocaleString() : cell.toFixed(2)}
                            </span>
                          ) : (
                            String(cell)
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
