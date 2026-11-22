import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#030705",
};

export const metadata: Metadata = {
  title: "ICT Ezy // Technical Assessment & LMS Platform",
  description:
    "ICT Ezy — Next-generation A/L ICT & Technical LMS with AI Screenshot-to-Paper extraction, MCQ & Essay assessments, and live Telemetry Leaderboard.",
  icons: {
    icon: "/images/ezy-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="antialiased selection:bg-[#00ff88]/30 selection:text-[#86ffbf]"
      >
        {children}
      </body>
    </html>
  );
}
