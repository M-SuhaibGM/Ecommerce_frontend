import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-[#2f493e] text-[#f8f6f0]">
      <div className="page-wrap grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        <div>
          <Link href="/" className="font-display text-3xl tracking-[-0.06em]">
            forma
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-[#c2c9c0]">
            Thoughtful objects for everyday living. Made with care, chosen to
            stay.
          </p>
        </div>
        <div>
          <p className="mb-4 text-[10px] font-semibold tracking-[0.2em] text-[#aeb9af]">
            EXPLORE
          </p>
          <div className="flex flex-col gap-3 text-sm text-[#e2e5df]">
            <Link href="/products" className="w-fit hover:text-white">
              Shop all
            </Link>
            <Link href="/orders" className="w-fit hover:text-white">
              Your orders
            </Link>
            <Link href="/cart" className="w-fit hover:text-white">
              Your bag
            </Link>
          </div>
        </div>
        <div>
          <p className="mb-4 text-[10px] font-semibold tracking-[0.2em] text-[#aeb9af]">
            A NOTE FROM FORMA
          </p>
          <p className="max-w-xs text-sm leading-6 text-[#e2e5df]">
            Less, but better. We make room for the things that make a house
            feel like yours.
          </p>
          <Link
            href="/#our-approach"
            className="mt-4 inline-flex items-center gap-2 text-xs text-[#c2c9c0] hover:text-white"
          >
            Our approach <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="page-wrap flex flex-col justify-between gap-2 py-4 text-[11px] text-[#aeb9af] sm:flex-row">
          <span>© {new Date().getFullYear()} Forma Objects</span>
          <span>Made for a slower, softer everyday.</span>
        </div>
      </div>
    </footer>
  );
}
