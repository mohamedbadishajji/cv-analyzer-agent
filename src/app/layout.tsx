import type { Metadata } from "next";
import { cookies } from "next/headers";
import { IBM_Plex_Serif, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { LivingBackground } from "@/components/layout/LivingBackground";
import { PageTransition } from "@/components/layout/PageTransition";
import "./globals.css";

const plexSerif = IBM_Plex_Serif({
  variable: "--font-plex-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "CV Analyzer",
  description: "Analyse et améliore ton CV grâce à l'IA",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const savedLanguage = cookieStore.get("language")?.value;
  const initialLanguage = savedLanguage === "en" ? "en" : "fr";

  return (
    <html
      className={`${plexSerif.variable} ${plexSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col relative">
        <LanguageProvider initialLanguage={initialLanguage}>
          <LivingBackground />
          <PageTransition>{children}</PageTransition>
        </LanguageProvider>
      </body>
    </html>
  );
}