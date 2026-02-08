import "./globals.css";
import type { Metadata } from "next";
import { Providers } from "@/components/Providers";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import Link from "next/link";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "AI Session Manager",
  description: "Next.js + TS small production-quality demo",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="
        min-h-screen
        bg-neutral-50 text-neutral-900
        dark:bg-neutral-950 dark:text-neutral-100
      ">
        <Providers>
          <header className="border-b">
            <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
              <Link href="/sessions" className="font-semibold">
                AI Session Manager
              </Link>
              <div className="flex gap-2 items-center">
                <Link href="/monitoring" className="text-sm hover:underline">
                  Monitoring
                </Link>
                <DarkModeToggle />
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-3xl px-4 py-6">
            <PageTransition>{children}</PageTransition>
          </main>
        </Providers>
      </body>
    </html>
  );
}
