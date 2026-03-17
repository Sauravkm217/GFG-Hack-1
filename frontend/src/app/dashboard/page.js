"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ChatSidebar from "@/components/ChatSidebar";
import Dashboard from "@/components/Dashboard";
import SkeletonLoader from "@/components/SkeletonLoader";
import UploadModal from "@/components/UploadModal";

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") || "";

  const [messages, setMessages] = useState([]);
  const [charts, setCharts] = useState([]);
  const [summary, setSummary] = useState("");
  const [sql, setSql] = useState("");
  const [rawData, setRawData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [datasetName, setDatasetName] = useState("QueryBoard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const sendQuery = useCallback(
    async (question) => {
      if (!question.trim()) return;

      setIsLoading(true);
      setError(null);

      const newMessages = [
        ...messages,
        { role: "user", content: question },
      ];
      setMessages(newMessages);

      try {
        const res = await fetch("/api/query", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            conversation_history: newMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        const data = await res.json();

        if (data.error) {
          setError(data.error);
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: data.error, isError: true },
          ]);
        } else {
          setCharts(data.charts || []);
          setSummary(data.summary || "");
          setSql(data.sql || "");
          setRawData(data.raw_data || []);
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: data.summary || "Dashboard generated successfully.",
              charts: data.charts,
            },
          ]);
        }
      } catch (err) {
        const errMsg = "Failed to connect to the server. Please try again.";
        setError(errMsg);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: errMsg, isError: true },
        ]);
      }

      setIsLoading(false);
    },
    [messages]
  );

  // Handle initial query from URL
  useEffect(() => {
    if (initialQuery && messages.length === 0) {
      sendQuery(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch tables info for dataset name
  useEffect(() => {
    fetch("/api/tables")
      .then((r) => r.json())
      .then((data) => {
        if (data.tables && data.tables.length > 0) {
          setDatasetName(data.tables[0].name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));
        }
      })
      .catch(() => {});
  }, [charts]);

  const handleExport = () => {
    if (rawData.length === 0) return;
    const headers = Object.keys(rawData[0]);
    const csv = [
      headers.join(","),
      ...rawData.map((row) => headers.map((h) => JSON.stringify(row[h] ?? "")).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "queryboard-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      alert("Dashboard link copied to clipboard!");
    });
  };

  return (
    <div className="h-screen flex flex-col bg-[var(--color-canvas)]">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)] bg-white flex-shrink-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-[var(--color-canvas)] transition-colors lg:hidden cursor-pointer"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <button onClick={() => router.push("/")} className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3v18h18" />
                <path d="M7 16l4-8 4 4 4-6" />
              </svg>
            </div>
            <span className="text-lg font-bold text-[var(--color-text-primary)] tracking-tight">QueryBoard</span>
          </button>
          <span className="hidden md:inline-block text-xs font-medium px-2.5 py-1 rounded-md bg-[var(--color-canvas)] text-[var(--color-text-muted)] border border-[var(--color-border)]">
            {datasetName}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)] transition-colors cursor-pointer"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Upload
          </button>
          <button
            onClick={handleExport}
            disabled={rawData.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] transition-colors cursor-pointer"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            Share
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <ChatSidebar
          messages={messages}
          onSend={sendQuery}
          isLoading={isLoading}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Dashboard Canvas */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {isLoading ? (
            <SkeletonLoader />
          ) : error && charts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-error)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">
                Couldn&apos;t generate dashboard
              </h3>
              <p className="text-sm text-[var(--color-text-secondary)] max-w-md">
                {error}
              </p>
            </div>
          ) : charts.length > 0 ? (
            <Dashboard
              charts={charts}
              summary={summary}
              sql={sql}
              rawData={rawData}
              onRegenerate={(idx) => {
                const chart = charts[idx];
                sendQuery(`Regenerate the chart: ${chart.title}`);
              }}
            />
          ) : (
            /* Empty State */
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-20 h-20 rounded-2xl bg-[var(--color-accent-light)] flex items-center justify-center mb-6">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v18h18" />
                  <path d="M7 16l4-8 4 4 4-6" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">
                Ask your first question
              </h3>
              <p className="text-sm text-[var(--color-text-secondary)] max-w-md mb-6">
                Type a business question in the sidebar to generate an interactive dashboard.
                Upload a CSV first if you haven&apos;t already.
              </p>
              <button
                onClick={() => setShowUpload(true)}
                className="px-5 py-2.5 bg-[var(--color-accent)] text-white font-medium text-sm rounded-xl hover:bg-[var(--color-accent-hover)] transition-colors cursor-pointer"
              >
                Upload your data
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onUploadSuccess={() => {
            setShowUpload(false);
          }}
        />
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center"><SkeletonLoader /></div>}>
      <DashboardContent />
    </Suspense>
  );
}
