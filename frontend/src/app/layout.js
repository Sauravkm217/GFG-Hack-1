import "./globals.css";

export const metadata = {
  title: "QueryBoard — Conversational AI Dashboard Builder",
  description:
    "Ask business questions in plain English and instantly generate interactive BI dashboards. No SQL, no configuration — just conversation.",
  keywords: ["BI", "dashboard", "AI", "analytics", "business intelligence"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
