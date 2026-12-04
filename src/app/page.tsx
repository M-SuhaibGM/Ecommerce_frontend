import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  Heart,
  Leaf,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import { ProductGrid } from "@/components/product-grid";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { products } from "@/lib/products";

export default function Home() {
  return (
    <>
      <section className="overflow-hidden bg-[#eeede8]">
        <div className="mx-auto grid max-w-[1440px] md:min-h-[min(76vh,700px)] md:grid-cols-[0.92fr_1.08fr]">
          <div className="flex flex-col justify-center px-6 py-14 sm:px-10 md:px-12 lg:px-20 lg:py-20">
            <Badge
              variant="secondary"
              className="w-fit rounded-full border-0 bg-[#e1e5da] px-3 py-1.5 text-[9px] font-semibold tracking-[0.16em] text-[#526750]"
            >
              <Sparkles /> THE EVERYDAY COLLECTION
            </Badge>
            <h1 className="font-display mt-7 max-w-xl text-[clamp(3.2rem,6.7vw,6.25rem)] leading-[0.94] tracking-[-0.065em] text-[#263b31]">
              Make room
              <br />
              for the <span className="text-[#82907d]">good</span>
              <br />
              things.
            </h1>
            <p className="mt-6 max-w-[410px] text-[14px] leading-7 text-[#72776e] md:text-[15px]">
              Thoughtful objects, honest materials, and little details that
              make home feel more like you.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3">
              {["Thoughtfully sourced", "Small-batch makers", "Made for living"].map(
                (promise) => (
                  <span
                    key={promise}
                    className="inline-flex items-center gap-2 text-[10px] text-[#576358]"
                  >
                    <Check
                      size={13}
                      className="rounded-full bg-[#dce4d8] p-0.5 text-[#3f6245]"
                    />
                    {promise}
                  </span>
                ),
              )}
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <Link
                href="/products"
                className={buttonVariants({
                  className:
                    "h-12 rounded-sm bg-[#2f493e] px-7 text-[11px] tracking-[0.08em] hover:bg-[#24392f]",
                })}
              >
                Explore the collection <ArrowRight size={16} />
              </Link>
              <Link
                href="#our-approach"
                className="inline-flex items-center gap-2 text-[11px] text-[#72776e] transition hover:text-[#2f493e]"
              >
                Our approach <ArrowDownRight size={15} />
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-3 border-t border-[#dcdcd3] pt-5">
              <div className="flex size-9 items-center justify-center rounded-full bg-[#e1e5da] text-[#657963]">
                <Leaf size={17} strokeWidth={1.5} />
              </div>
              <p className="text-[10px] leading-5 text-[#777a71]">
                <span className="font-semibold text-[#3d4940]">
                  A slower kind of shopping
                </span>
                <br />
                chosen with care, made to be lived with
              </p>
            </div>
          </div>

          <div className="relative min-h-[390px] overflow-hidden bg-[#d3d5ca] md:min-h-full">
            <Image
              src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1600&q=85"
              alt="Warm, natural living room with thoughtful furniture and light"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 56vw"
              className="object-cover"
            />
            <div className="image-wash absolute inset-0" />
            <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-[#f7f6f2]/90 px-3 py-2 text-[9px] font-medium tracking-[0.12em] text-[#435348] md:left-8 md:top-8">
              <Sparkles size={12} /> CURATED FOR THE EVERYDAY
            </div>
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white md:bottom-9 md:left-9 md:right-9">
              <div>
                <p className="text-[9px] font-medium tracking-[0.22em] text-white/75">
                  THE SLOW LIVING EDIT
                </p>
                <p className="font-display mt-2 text-2xl tracking-[-0.03em] md:text-3xl">
                  A softer kind of home.
                </p>
              </div>
              <Link
                href="/products"
                className="flex size-11 items-center justify-center rounded-full border border-white/60 transition hover:bg-white hover:text-[#34493e]"
                aria-label="Explore the collection"
              >
                <ArrowUpRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#1f211e] text-[#f7f6f2]">
        <div className="page-wrap grid grid-cols-2 divide-x divide-y divide-white/10 md:grid-cols-4 md:divide-y-0">
          {[
            { icon: Leaf, title: "Considered materials", text: "Made to be lived with" },
            { icon: Heart, title: "Small-batch makers", text: "Good things, made well" },
            { icon: PackageCheck, title: "Thoughtful delivery", text: "Easy on the doorstep" },
            { icon: Box, title: "A little less, better", text: "Keep what matters" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3 px-3 py-5 sm:px-5 md:py-7">
              <Icon size={21} strokeWidth={1.4} className="shrink-0 text-[#d3c59f]" />
              <div>
                <p className="text-[11px] font-medium text-[#f7f6f2]">{title}</p>
                <p className="mt-1 text-[10px] text-white/55">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="page-wrap py-16 md:py-24">
        <div className="mb-8 flex items-end justify-between gap-4 md:mb-10">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
              THE LATEST EDIT
            </p>
            <h2 className="font-display mt-3 text-4xl tracking-[-0.05em] text-[#2f3d33] md:text-5xl">
              New arrivals
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-[#777a71]">
              Everyday essentials, chosen for the way they feel, work, and
              settle into your home.
            </p>
          </div>
          <Link
            href="/products"
            className={buttonVariants({
              variant: "outline",
              className:
                "hidden h-10 rounded-full border-[#d9dbd2] bg-transparent px-5 text-[10px] sm:inline-flex",
            })}
          >
            View the collection <ArrowRight size={14} />
          </Link>
        </div>
        <ProductGrid products={products.slice(0, 4)} />
        <Link
          href="/products"
          className="mt-8 inline-flex items-center gap-2 text-xs font-medium text-[#566658] hover:text-[#2f493e] sm:hidden"
        >
          View all pieces <ArrowRight size={15} />
        </Link>
      </section>

      <section id="our-approach" className="bg-[#eae9e2] py-14 md:py-20">
        <div className="page-wrap grid gap-9 md:grid-cols-2 md:items-center md:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#d9d4c9]">
            <Image
              src="/images/considered-materials.svg"
              alt="Natural textures and objects in a calm living space"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="py-2 md:py-10">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
              LESS, BUT BETTER
            </p>
            <h2 className="font-display mt-4 max-w-md text-4xl leading-[1.05] tracking-[-0.05em] text-[#2f3d33] md:text-5xl">
              A home is made in the little things.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-[#72776e]">
              We look for pieces that feel right in your hand, grow more
              beautiful with time, and find their way into the rhythm of your
              days. No rush. No extra noise. Just good things, chosen well.
            </p>
            <Link
              href="/products"
              className="mt-7 inline-flex items-center gap-2 border-b border-[#aab2a7] pb-2 text-xs font-medium text-[#405247] hover:border-[#405247]"
            >
              Find your everyday pieces <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
