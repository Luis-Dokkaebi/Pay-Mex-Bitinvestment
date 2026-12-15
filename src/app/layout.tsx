import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers";
import { AppShell } from "@/components/app-shell";

export const metadata: Metadata = {
  title: { default: "Pay-Mex-Bitinvestment", template: "%s · Pay-Mex-Bitinvestment" },
  description: "PAY MEX × BITINVESTMENT × KIILONOVA — infraestructura de inteligencia cuantitativa, comercio internacional, riesgo, tesorería y software dinámico. DEMO / SIMULATED.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#071228", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="font-sans antialiased">
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
