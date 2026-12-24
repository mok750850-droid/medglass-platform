import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { BRAND_NAME, SITE_CONFIG } from "@/config/site";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ProgressProvider } from "@/components/providers/ProgressProvider";
import { AmbientBackground } from "@/components/layout/AmbientBackground";
import { FloatingNavbar } from "@/components/layout/FloatingNavbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND_NAME} — ${SITE_CONFIG.tagline}`,
    template: `%s · ${BRAND_NAME}`,
  },
  description: SITE_CONFIG.description,
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('medglass_theme_v1');
    if (stored === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (stored === 'light') {
      document.documentElement.classList.remove('dark');
    }
    var p = (window.location && window.location.pathname) ? window.location.pathname.toLowerCase() : '/';
    var rt = 'sapphire';
    if (p.indexOf('/module-103/physiology') === 0 || p.indexOf('/subjects/physiology') === 0 || (p.indexOf('/watch/') === 0 && p.indexOf('phys') !== -1)) {
      rt = 'physiology';
    } else if (p.indexOf('/module-103/anatomy') === 0 || p.indexOf('/subjects/anatomy') === 0 || (p.indexOf('/watch/') === 0 && p.indexOf('anat') !== -1)) {
      rt = 'anatomy';
    } else if (p.indexOf('/module-103/biochemistry') === 0 || p.indexOf('/subjects/biochemistry') === 0 || (p.indexOf('/watch/') === 0 && p.indexOf('bioc') !== -1)) {
      rt = 'biochemistry';
    } else if (p.indexOf('/module-103/histology') === 0 || p.indexOf('/subjects/histology') === 0 || (p.indexOf('/watch/') === 0 && p.indexOf('hist') !== -1)) {
      rt = 'histology';
    }
    document.documentElement.dataset.routeTheme = rt;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${plusJakarta.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          <AuthProvider>
            <ProgressProvider>
              <AmbientBackground />
              <FloatingNavbar />
              <main className="relative min-h-[calc(100vh-140px)] pt-24">
                {children}
              </main>
              <Footer />
            </ProgressProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
