"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UploadModal from "@/components/UploadModal";

const EXAMPLE_PROMPTS = [
  "Show me monthly sales revenue for Q3 by region",
  "What are the top 5 products by total revenue?",
  "Compare quarterly growth across all departments",
];

const FEATURES = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
    title: "Conversational Queries",
    desc: "Ask in plain English. No SQL, no syntax — just describe what you want to see.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v18h18" />
        <path d="M7 16l4-8 4 4 4-6" />
      </svg>
    ),
    title: "Auto-Generated Charts",
    desc: "AI picks the best chart types — bar, line, pie, KPI cards — based on your data.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
    title: "CSV Upload & Query",
    desc: "Upload a spreadsheet and start asking questions about your data in seconds.",
  },
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    const encoded = encodeURIComponent(query.trim());
    router.push(`/dashboard?q=${encoded}`);
  };

  const handleChipClick = (prompt) => {
    setQuery(prompt);
    setIsLoading(true);
    const encoded = encodeURIComponent(prompt);
    router.push(`/dashboard?q=${encoded}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] bg-white/80 glass sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--color-accent)] flex items-center justify-center shadow-sm">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18" />
              <path d="M7 16l4-8 4 4 4-6" />
            </svg>
          </div>
          <span className="text-xl font-bold text-[var(--color-text-primary)] tracking-tight">
            QueryBoard
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowUpload(true)}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-all duration-200 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Upload CSV
            </span>
          </button>
          <button
            onClick={() => router.push("/dashboard")}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] transition-all duration-200 cursor-pointer shadow-sm"
          >
            Open Dashboard
          </button>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 dot-grid">
        <div className="max-w-3xl w-full text-center slide-up">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-accent-light)] text-[var(--color-accent)] text-xs font-semibold mb-6 tracking-wide">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            POWERED BY GOOGLE GEMINI AI
          </div>

          <h1 className="text-5xl md:text-6xl font-extrabold text-[var(--color-text-primary)] leading-tight tracking-tight mb-4">
            Ask your data{" "}
            <span className="gradient-text">
              anything
            </span>
          </h1>

          <p className="text-lg text-[var(--color-text-secondary)] max-w-xl mx-auto mb-10 leading-relaxed">
            Type a plain-English business question and get an interactive
            dashboard in seconds. No SQL, no configuration — just conversation.
          </p>

          {/* Search Input */}
          <form onSubmit={handleSubmit} className="relative mb-8">
            <div className="relative flex items-center bg-white rounded-2xl border-2 border-[var(--color-border)] focus-within:border-[var(--color-accent)] shadow-lg shadow-black/5 transition-all duration-300 hover:shadow-xl hover:shadow-[var(--color-accent-glow)]">
              <svg
                className="absolute left-5 text-[var(--color-text-muted)]"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask a business question…"
                className="w-full py-5 pl-14 pr-32 text-base rounded-2xl bg-transparent outline-none text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]"
              />
              <button
                type="submit"
                disabled={!query.trim() || isLoading}
                className="absolute right-3 px-6 py-2.5 bg-[var(--color-accent)] text-white text-sm font-semibold rounded-xl hover:bg-[var(--color-accent-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer shadow-sm"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Generating…
                  </span>
                ) : (
                  "Generate"
                )}
              </button>
            </div>
          </form>

          {/* Prompt Chips */}
          <div className="flex flex-wrap justify-center gap-3">
            {EXAMPLE_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleChipClick(prompt)}
                className="px-4 py-2.5 text-sm text-[var(--color-text-secondary)] bg-white border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-accent-light)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-all duration-200 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  {prompt}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-12 mt-20 text-center fade-in" style={{ animationDelay: "0.3s" }}>
          {[
            { val: "< 5s", label: "Avg. response time" },
            { val: "6+", label: "Chart types" },
            { val: "CSV", label: "Upload & query" },
          ].map((s, i) => (
            <div key={i}>
              <div className="text-2xl font-bold text-[var(--color-text-primary)]">{s.val}</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Features Section */}
      <section className="px-6 py-16 bg-white border-t border-[var(--color-border)]">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-xs font-semibold text-[var(--color-accent)] uppercase tracking-widest mb-3">
            How it works
          </p>
          <h2 className="text-center text-2xl md:text-3xl font-bold text-[var(--color-text-primary)] mb-12">
            From question to dashboard in seconds
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((feat, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-accent)] hover:shadow-lg hover:shadow-[var(--color-accent-glow)] transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent)] flex items-center justify-center mb-4 group-hover:bg-[var(--color-accent)] group-hover:text-white transition-all duration-300">
                  {feat.icon}
                </div>
                <h3 className="text-base font-semibold text-[var(--color-text-primary)] mb-2">
                  {feat.title}
                </h3>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-6 bg-white border-t border-[var(--color-border)] text-center">
        <p className="text-xs text-[var(--color-text-muted)]">
          QueryBoard © 2026 — Built with Google Gemini AI, Next.js & Recharts
        </p>
      </footer>

      {/* Upload Modal */}
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </div>
  );
}
