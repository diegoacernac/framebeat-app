import type { Metadata, Viewport } from "next";
import { Anybody, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Footer } from "../components/layout/Footer";
import { NavigationProgress } from "@/components/layout/NavigationProgress";
import { ScrollToTop } from "@/components/layout/ScrollToTop";

// Eje wdth: permite estirar o comprimir los títulos según su largo
const anybody = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "FrameBeat", template: "%s · FrameBeat" },
  description: "Califica películas y álbumes",
  // Al añadirla al inicio del iPhone, el nombre es este y no el de la página
  appleWebApp: { title: "FrameBeat", capable: false },
};

// "cover" hace que env(safe-area-inset-*) funcione en iPhone, así la barra
// inferior respeta la zona del gesto de inicio.
export const viewport: Viewport = {
  viewportFit: "cover",
  // Color de fondo de la app (el mismo --background de globals.css): Safari y
  // Chrome en móvil tiñen su interfaz con él, así sus barras no contrastan
  themeColor: "#64262e",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={cn("h-full dark", "antialiased", geistSans.variable, anybody.variable)}
    >
      <body className="min-h-full flex flex-col">
        <NavigationProgress />
        <ScrollToTop />
        {children}
        <Footer />
      </body>
    </html>
  );
}
