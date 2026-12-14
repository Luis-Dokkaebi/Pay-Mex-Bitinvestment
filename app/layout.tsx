import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { InfoButton } from "@/components/InfoButton";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Pay-Mex-Bitinvestment · PAY MEX GIL",
  description:
    "PAY MEX + KIILONOVA + BITINVESTMENT: infraestructura que conecta capital, comercio internacional e inteligencia cuantitativa. Prototipo para discusión exploratoria.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0b1f3a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="min-h-screen font-sans">
        {children}
        <InfoButton />
      </body>
    </html>
  );
}
