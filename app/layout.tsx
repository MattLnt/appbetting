import type { Metadata } from "next";
import { Barlow_Condensed } from "next/font/google";
import "./globals.css";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "CDM 2026 — Pronos",
  description:
    "Calendrier interactif de la Coupe du Monde 2026 : scores, classements en direct et tableau final automatique. Horaires en heure locale des stades.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={barlow.className}>{children}</body>
    </html>
  );
}