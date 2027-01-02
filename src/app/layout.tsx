import type { Metadata } from "next";
import { Ancizar_Serif, Fraunces, Geist, Outfit } from "next/font/google";
import { Suspense } from "react";
import { OfflineSupport } from "@/components/offline-support";
import { SiteHeader } from "@/components/site-header";
import "@/lib/fontawesome";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit-family",
  subsets: ["latin"],
});

const ancizarSerif = Ancizar_Serif({
  variable: "--font-ancizar-serif",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Recipe Box",
    template: "%s · Recipe Box",
  },
  description: "Our favorite recipes, written down so we can cook them again.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${fraunces.variable} ${outfit.variable} ${ancizarSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col print:block print:min-h-0">
        <Suspense fallback={<div className="h-16 bg-white print:hidden" />}>
          <SiteHeader />
        </Suspense>
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12 print:block print:max-w-none print:p-0">
          {children}
        </main>
        <footer className="border-t print:hidden">
          <p className="mx-auto w-full max-w-5xl px-4 py-6 text-sm text-muted-foreground sm:px-6">
            Recipe Box · Our home kitchen recipes.
          </p>
        </footer>
        <Suspense>
          <OfflineSupport />
        </Suspense>
      </body>
    </html>
  );
}
