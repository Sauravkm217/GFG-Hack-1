"use client";

import {
  BarChart, Bar,
  LineChart, Line,
  PieChart, Pie, Cell,
  ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-chart-6)",
  "var(--color-chart-7)",
  "var(--color-chart-8)",
];

const SOLID_COLORS = [
  "#2F80ED", "#27AE60", "#F2994A", "#9B51E0",
  "#EB5757", "#56CCF2", "#219653", "#BB6BD9",
];

function formatNumber(val) {
  if (typeof val !== "number") return val;
  if (Math.abs(val) >= 1_000_000) return (val / 1_000_000).toFixed(1) + "M";
  if (Math.abs(val) >= 1_000) return (val / 1_000).toFixed(1) + "K";
  return val % 1 === 0 ? val.toString() : val.toFixed(2);
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#1A1A2E] text-white px-4 py-3 rounded-xl shadow-xl border border-[#2A2D3E] text-xs">
      {label && <p className="font-semibold mb-1.5 text-[#9CA3AF]">{label}</p>}
      {payload.map((entry, i) => (
        <p key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-[#D1D5DB]">{entry.name || entry.dataKey}:</span>
          <span className="font-semibold">{formatNumber(entry.value)}</span>
        </p>
      ))}
    </div>
  );
}

function KPICard({ data, title }) {
  const value = data?.value ?? "—";
  return (
    <div className="flex flex-col items-center justify-center h-full py-6">
      <p className="text-4xl md:text-5xl font-extrabold gradient-text tracking-tight">
        {typeof value === "number" ? formatNumber(value) : value}
      </p>
      <p className="text-sm text-[var(--color-text-secondary)] mt-2">{title}</p>
    </div>
  );
}

function RenderBarChart({ data }) {
  if (!data || data.length === 0) return null;
  const keys = Object.keys(data[0]).filter((k) => k !== "name");

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: "#9CA3AF" }}
          axisLine={{ stroke: "#E5E7EB" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#9CA3AF" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={formatNumber}
        />
        <Tooltip content={<CustomTooltip />} />
        {keys.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
        {keys.map((key, i) => (
          <Bar
            key={key}
            dataKey={key}
            fill={SOLID_COLORS[i % SOLID_COLORS.length]}
            radius={[6, 6, 0, 0]}
            maxBarSize={48}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

function RenderLineChart({ data }) {
  if (!data || data.length === 0) return null;
  const keys = Object.keys(data[0]).filter((k) => k !== "name");

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: "#9CA3AF" }}
          axisLine={{ stroke: "#E5E7EB" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#9CA3AF" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={formatNumber}
        />
        <Tooltip content={<CustomTooltip />} />
        {keys.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
        {keys.map((key, i) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={SOLID_COLORS[i % SOLID_COLORS.length]}
            strokeWidth={2.5}
            dot={{ r: 3, fill: SOLID_COLORS[i % SOLID_COLORS.length] }}
            activeDot={{ r: 5, strokeWidth: 2, stroke: "white" }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

function RenderPieChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={100}
          paddingAngle={3}
          dataKey="value"
          nameKey="name"
          stroke="none"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={SOLID_COLORS[i % SOLID_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 11 }}
          formatter={(value) => <span style={{ color: "#6B7280" }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

function RenderScatterChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={280}>
      <ScatterChart margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
        <XAxis
          dataKey="x"
          tick={{ fontSize: 11, fill: "#9CA3AF" }}
          axisLine={{ stroke: "#E5E7EB" }}
          tickLine={false}
          name="X"
          tickFormatter={formatNumber}
        />
        <YAxis
          dataKey="y"
          tick={{ fontSize: 11, fill: "#9CA3AF" }}
          axisLine={false}
          tickLine={false}
          name="Y"
          tickFormatter={formatNumber}
        />
        <Tooltip content={<CustomTooltip />} />
        <Scatter data={data} fill="#2F80ED" />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

export default function ChartCard({ chart, index, onRegenerate }) {
  const { type, title, description, data } = chart;

  const renderChart = () => {
    switch (type) {
      case "kpi":
        return <KPICard data={data} title={description || title} />;
      case "bar":
      case "histogram":
        return <RenderBarChart data={data} />;
      case "line":
        return <RenderLineChart data={data} />;
      case "pie":
        return <RenderPieChart data={data} />;
      case "scatter":
        return <RenderScatterChart data={data} />;
      default:
        return <RenderBarChart data={data} />;
    }
  };

  const chartIcon = {
    kpi: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    bar: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="12" width="4" height="8" rx="1" />
        <rect x="10" y="8" width="4" height="12" rx="1" />
        <rect x="17" y="4" width="4" height="16" rx="1" />
      </svg>
    ),
    line: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v18h18" />
        <path d="M7 16l4-8 4 4 4-6" />
      </svg>
    ),
    pie: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
        <path d="M22 12A10 10 0 0 0 12 2v10z" />
      </svg>
    ),
    scatter: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="7" cy="15" r="2" />
        <circle cx="12" cy="9" r="2" />
        <circle cx="17" cy="17" r="2" />
        <circle cx="19" cy="7" r="2" />
      </svg>
    ),
  };

  return (
    <div className="chart-card p-6 fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
      {/* Card Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[var(--color-accent)]">{chartIcon[type] || chartIcon.bar}</span>
            <h3 className="text-sm font-semibold text-[var(--color-text-primary)] truncate">
              {title}
            </h3>
          </div>
          {description && (
            <p className="text-xs text-[var(--color-text-muted)] line-clamp-1">
              {description}
            </p>
          )}
        </div>
        {onRegenerate && (
          <button
            onClick={() => onRegenerate(index)}
            className="ml-2 p-1.5 rounded-lg hover:bg-[var(--color-canvas)] text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-all cursor-pointer"
            title="Regenerate"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
          </button>
        )}
      </div>

      {/* Chart Body */}
      <div className="w-full">
        {renderChart()}
      </div>
    </div>
  );
}
