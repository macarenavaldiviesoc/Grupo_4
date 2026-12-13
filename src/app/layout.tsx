import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Tipografía del Figma final. next/font la descarga al compilar y la sirve
// desde la propia app (sin pedirla a Google en cada visita).
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Despachos / Imprevistos",
  description:
    "Gestión de imprevistos en despachos en curso (Equipo 4).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
