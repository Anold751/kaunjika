import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#241D18] text-[#F5F1EA] flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-6 pt-28 pb-20 text-center">
        <div className="max-w-lg">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#B7F000]/20 border border-[#B7F000] text-[#B7F000] text-[10px] tracking-[0.25em] uppercase font-bold mb-6">
            404 · Lost in the Archive
          </span>

          <h1 className="font-serif-luxury text-6xl md:text-8xl font-semibold leading-none mb-4">
            4<span className="text-[#B7F000]">0</span>4
          </h1>

          <h2 className="font-serif-luxury text-2xl md:text-3xl mb-3">
            This piece has moved on
          </h2>
          <p className="text-sm text-[#F5F1EA]/70 leading-relaxed mb-8">
            The page you are looking for was sold, archived, or never existed.
            Explore the latest 1-of-1 drops or return home.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/shop"
              className="bg-[#B7F000] text-[#1A2400] px-8 py-4 text-xs tracking-[0.2em] uppercase font-bold"
            >
              Shop 1-of-1 Pieces
            </Link>
            <Link
              href="/"
              className="border border-white/25 text-[#F5F1EA] px-8 py-4 text-xs tracking-[0.2em] uppercase"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}