import Image from "next/image";
import Link from "next/link";
import { SECTIONS } from "@/lib/sections";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/95 backdrop-blur supports-[backdrop-filter]:bg-navy-900/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3" aria-label="PAY MEX BTC · inicio">
          <Image
            src="/brand/paymex-wordmark-white.png"
            alt="PAYMEX BTC"
            width={1416}
            height={214}
            priority
            className="h-6 w-auto sm:h-7"
          />
          <span className="hidden rounded-md bg-sky-brand/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-sky-brand sm:inline">
            GIL · prototipo
          </span>
        </Link>
        <Link
          href="/pitch"
          className="rounded-full bg-sky-brand px-4 py-1.5 text-xs font-bold text-navy-950 transition hover:bg-sky-300"
        >
          Pitch 10 slides
        </Link>
      </div>
      <nav aria-label="Secciones" className="scrollbar-none overflow-x-auto border-t border-white/5">
        <ul className="mx-auto flex max-w-6xl gap-1 px-3 py-2 sm:px-5">
          {SECTIONS.map((s, i) => (
            <li key={s.id} className="shrink-0">
              <a
                href={`#${s.id}`}
                className="block rounded-full px-3 py-1 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:text-white focus-visible:outline-none"
              >
                <span className="mr-1 tabular-nums text-sky-brand/70">{String(i + 1).padStart(2, "0")}</span>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
