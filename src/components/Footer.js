import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-zinc-800 bg-[#000000] py-8 px-4">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
        <div>
          <span className="font-bold text-white">PIMPLEROAD</span> — Built by{" "}
          <span className="font-semibold text-zinc-200">Ansh Dhameliya</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <Link href="/discover" className="hover:text-emerald-400 transition">
            Discover
          </Link>
          <Link href="/features" className="hover:text-emerald-400 transition">
            Features
          </Link>
          <Link href="/pricing" className="hover:text-emerald-400 transition">
            Pricing
          </Link>
          <Link href="/blog" className="hover:text-emerald-400 transition">
            Blog
          </Link>
          <Link href="/about" className="hover:text-emerald-400 transition">
            About
          </Link>
          <Link href="/my-orders" className="hover:text-emerald-400 transition">
            My Orders
          </Link>
          <Link href="/dashboard" className="hover:text-emerald-400 transition">
            Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}