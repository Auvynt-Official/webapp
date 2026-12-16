import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuvyntProvider } from "@/components/auvynt/auvynt-provider";
import { SiteHeader } from "@/components/auvynt/site-header";
import { SiteFooter } from "@/components/auvynt/site-footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Auvynt | Discover. Connect. Experience.",
  description:
    "From unforgettable events to immersive watch parties, digital gifting, and special moments — Auvynt brings the best of your world together in one place.",
};

const FOUC_THEME_SCRIPT = `
try {
  var saved = localStorage.getItem("color-scheme");
  var meta = document.querySelector('meta[name="color-scheme"]');
  if (meta && (saved === "light" || saved === "dark")) {
    meta.setAttribute("content", saved);
  }
} catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: FOUC_THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh flex flex-col bg-background text-foreground selection:bg-[#63dc38]/30 selection:text-foreground">
        <a
          href="#main-content"
          className="visually-hidden fixed top-3 left-3 z-50 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground"
        >
          Skip to main content
        </a>
        <AuvyntProvider>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
        </AuvyntProvider>
      </body>
    </html>
  );
}
