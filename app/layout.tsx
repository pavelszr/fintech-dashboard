import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { ThemeScript } from "@/components/layout/ThemeScript";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FinDash — Fintech Analytics Dashboard",
  description:
    "A full-stack fintech analytics dashboard built with Next.js, Prisma, SQLite and Recharts. Customers, accounts, transactions and loan portfolio analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans`}>
        <div className="app-bg flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
              {children}
            </main>
            <footer className="border-t border-border px-6 py-4 text-xs text-content-subtle">
              FinDash · synthetic demo data · built by Pavel Salazar ·{" "}
              <a
                href="https://github.com/pavelszr/fintech-analytics-warehouse"
                className="underline decoration-dotted underline-offset-2 hover:text-content-muted"
                target="_blank"
                rel="noreferrer"
              >
                companion analytics-warehouse repo
              </a>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
