import Image from "next/image";
import { Header } from "@/components/Header";
import { DataRoom } from "@/components/sections/DataRoom";
import { EbitdaSimulator } from "@/components/sections/EbitdaSimulator";
import { FundAdvantage } from "@/components/sections/FundAdvantage";
import { InvestorEconomics } from "@/components/sections/InvestorEconomics";
import { Kiilonova } from "@/components/sections/Kiilonova";
import { MarketModel } from "@/components/sections/MarketModel";
import { Overview } from "@/components/sections/Overview";
import { Partnership } from "@/components/sections/Partnership";
import { Products } from "@/components/sections/Products";
import { QuantLab } from "@/components/sections/QuantLab";
import { SeriesA } from "@/components/sections/SeriesA";
import { OrquestacionN4 } from "@/components/OrquestacionN4";
import { DualidadN4 } from "@/components/DualidadN4";
import { VentureN4 } from "@/components/VentureN4";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <VentureN4 venture="06" />
        <OrquestacionN4 sitio="Pay Mex Bitinvestment" modulo="Inversión, fondo y Quant Lab" />
        <DualidadN4 sitio="Pay Mex Bitinvestment" modulo="Inversión, fondo y Quant Lab" />
        <Overview />
        <Products />
        <Kiilonova />
        <QuantLab />
        <FundAdvantage />
        <InvestorEconomics />
        <MarketModel />
        <EbitdaSimulator />
        <SeriesA />
        <Partnership />
        <DataRoom />
      </main>
      <footer className="bg-navy-950 text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 pb-24 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Image src="/brand/paymex-wordmark-white.png" alt="PAYMEX BTC" width={1416} height={214} className="h-6 w-auto opacity-80" />
          <p className="max-w-xl text-xs leading-relaxed">
            Prototipo de presentación para discusión exploratoria. No es oferta de valores, asesoría financiera ni
            servicio financiero regulado. Cifras reportadas pendientes de validación; proyecciones y supuestos
            editables, no garantizados.
          </p>
        </div>
      </footer>
    </>
  );
}
