import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cairo, Quicksand } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import AppShell from "@/components/AppShell";

// Charter fonts: Cairo for titles and all Arabic, Quicksand for Latin button labels.
const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "700", "900"], variable: "--font-cairo", display: "swap" });
const quicksand = Quicksand({ subsets: ["latin"], weight: ["700"], variable: "--font-quicksand", display: "swap" });

export const metadata: Metadata = {
  title: "Ticket de merci · وصل الشكر (prototype)",
  description:
    "Prototype de hackathon : un merci pour les donateurs de l'opération 1 dinar. Ce n'est pas le site officiel de SOS Villages d'Enfants Tunisie.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#00AEEF",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" dir="ltr" className={`${cairo.variable} ${quicksand.variable}`}>
      <body>
        <LangProvider>
          <AppShell>{children}</AppShell>
        </LangProvider>
      </body>
    </html>
  );
}
