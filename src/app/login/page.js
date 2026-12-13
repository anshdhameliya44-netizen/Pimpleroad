"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const STORE_SAMPLES = [
  {
    id: "templates",
    label: "Templates & Sheets",
    slug: "agency-finance-os",
    price: "₹299",
    title: "Automated Freelance & Agency Spreadsheet Pack",
    delivery: "Notion + Excel Template Vault",
    accent: "from-emerald-500 to-teal-500",
  },
  {
    id: "courses",
    label: "Courses & Workshops",
    slug: "nextjs-workshop",
    price: "₹599",
    title: "Full-Stack SaaS Weekend Workshop + Source Code",
    delivery: "Private Video & Code Link",
    accent: "from-teal-500 to-emerald-600",
  },
  {
    id: "presets",
    label: "Design & Presets",
    slug: "cinema-luts-pack",
    price: "₹199",
    title: "25 Moody Film LUTs + Lightroom Mobile Presets",
    delivery: "Private ZIP Archive (42 MB)",
    accent: "from-emerald-600 to-lime-500",
  },
];

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: "", color: "bg-zinc-800", width: "w-0" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score, label: "Weak", color: "bg-amber-500", width: "w-1/4" };
  if (score === 2) return { score, label: "Fair", color: "bg-teal-500", width: "w-2/4" };
  if (score === 3) return { score, label: "Good", color: "bg-emerald-500", width: "w-3/4" };
  return { score, label: "Strong", color: "bg-emerald-400", width: "w-full" };
}

export default function LoginPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [sampleIdx, setSampleIdx] = useState(0);

  const activeSample = STORE_SAMPLES[sampleIdx];
  const strength = getPasswordStrength(password);

  useEffect(() => {
    let mounted = true;
    async function checkSession() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (mounted && user) {
          router.replace("/dashboard");
          return;
        }
      } finally {
        if (mounted) setCheckingSession(false);
      }
    }
    checkSession();
    return () => {
      mounted = false;
    };
  }, [router, supabase]);

  function switchMode(next) {
    setMode(next);
    setError("");
    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "forgot") {
        const redirectTo =
          typeof window !== "undefined"
            ? `${window.location.origin}/login`
            : undefined;
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          cleanEmail,
          redirectTo ? { redirectTo } : undefined
        );
        if (resetError) setError(resetError.message);
        else setMessage("Reset instructions sent to your email.");
        return;
      }

      if (mode === "signup") {
        if (password.length < 6) {
          setError("Password must be at least 6 characters.");
          return;
        }
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: fullName.trim() || undefined },
          },
        });
        if (signUpError) {
          setError(signUpError.message);
        } else if (data?.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setMessage(
            "Account created. Check your email to confirm, or disable 'Confirm email' in Supabase Auth for instant login."
          );
        }
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (signInError) {
        setError(signInError.message);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070808] text-zinc-100 flex flex-col relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(16, 185, 129, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 185, 129, 0.14) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
          }}
        />
        <div className="animate-liquid-a absolute -top-28 -left-24 h-[460px] w-[460px] rounded-[42%_58%_62%_38%/45%_39%_61%_55%] bg-gradient-to-br from-emerald-500/35 via-teal-500/25 to-lime-400/20 blur-3xl" />
        <div className="animate-liquid-b absolute top-1/3 -right-28 h-[500px] w-[500px] rounded-[58%_42%_37%_63%/52%_60%_40%_48%] bg-gradient-to-tl from-emerald-400/25 via-cyan-500/20 to-emerald-600/25 blur-3xl" />
        <div className="animate-liquid-c absolute -bottom-32 left-1/3 h-[380px] w-[480px] rounded-full bg-gradient-to-r from-emerald-500/25 via-teal-500/20 to-lime-500/20 blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#000000]/75 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.9)]" />
            <span className="text-lg font-black tracking-tight text-white">
              PIMPLEROAD
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm font-medium text-zinc-400 hover:text-white">
              Home
            </Link>
            <button
              type="button"
              onClick={() => switchMode(mode === "signup" ? "login" : "signup")}
              className="text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 px-4 py-2 rounded-xl transition cursor-pointer"
            >
              {mode === "signup" ? "Log In" : "Start Selling Free"}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/80 backdrop-blur-md border border-emerald-500/35">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Built for Digital Creators
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.08]">
                Your digital storefront.
                <br />
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 bg-clip-text text-transparent">
                  Live in 60 seconds.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl">
                Sell templates and spreadsheets, online courses and workshops,
                eBooks and guides, printable planners, and design presets from
                one studio.
              </p>
            </div>

            <div className="rounded-3xl border border-white/15 bg-zinc-900/55 backdrop-blur-2xl p-4 sm:p-5 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-zinc-800">
                <div className="flex flex-wrap items-center gap-1.5">
                  {STORE_SAMPLES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSampleIdx(idx)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                        sampleIdx === idx
                          ? "bg-emerald-500 text-zinc-950 font-bold"
                          : "bg-zinc-950/70 text-zinc-400 border border-zinc-800"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-black text-emerald-400">
                  {activeSample.price}
                </span>
              </div>

              <div className="rounded-2xl bg-[#09090b] border border-zinc-800 text-white p-5 relative overflow-hidden">
                <div
                  className={`absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gradient-to-br ${activeSample.accent} opacity-25 blur-2xl`}
                />
                <div className="relative z-10 text-[11px] font-mono text-emerald-400 mb-3">
                  /buy/{activeSample.slug}
                </div>
                <div className="relative z-10 text-lg sm:text-xl font-bold mb-2">
                  {activeSample.title}
                </div>
                <p className="relative z-10 text-xs text-zinc-400 mb-4">
                  Delivery: {activeSample.delivery}
                </p>
                <span className="relative z-10 inline-block px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 text-xs font-black">
                  I want this!
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative rounded-[2rem] p-[1.5px] bg-gradient-to-b from-white/25 via-emerald-500/25 to-white/10 shadow-[0_32px_90px_-20px_rgba(16,185,129,0.28)]">
              <div className="rounded-[calc(2rem-1.5px)] bg-zinc-950/75 backdrop-blur-2xl p-6 sm:p-9 relative overflow-hidden">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/10 to-transparent" />

                <div className="relative z-10">
                  <div className="mb-6">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                      PIMPLEROAD Creator Studio
                    </span>
                    <h2 className="text-2xl font-black tracking-tight text-white mt-0.5">
                      {mode === "login"
                        ? "Log in to your store"
                        : mode === "signup"
                        ? "Create your free store"
                        : "Reset password"}
                    </h2>
                  </div>

                  {mode !== "forgot" ? (
                    <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-black/50 border border-white/10 mb-6">
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className={`py-2.5 text-sm font-bold rounded-xl transition cursor-pointer ${
                          mode === "login"
                            ? "bg-zinc-800 text-white shadow-sm border border-white/10"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Log In
                      </button>
                      <button
                        type="button"
                        onClick={() => switchMode("signup")}
                        className={`py-2.5 text-sm font-bold rounded-xl transition cursor-pointer ${
                          mode === "signup"
                            ? "bg-zinc-800 text-white shadow-sm border border-white/10"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Sign Up Free
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="text-xs font-bold text-emerald-400 hover:underline mb-6 cursor-pointer"
                    >
                      Back to Log In
                    </button>
                  )}

                  {checkingSession ? (
                    <div className="py-10 text-center text-sm text-zinc-400">
                      Checking session...
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      {mode === "signup" && (
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                            Creator / Store Display Name
                          </label>
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Example: Ansh Studio"
                            className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 transition"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-4 py-3 rounded-xl bg-black/60 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 transition"
                        />
                      </div>

                      {mode !== "forgot" && (
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
                              Password
                            </label>
                            {mode === "login" && (
                              <button
                                type="button"
                                onClick={() => switchMode("forgot")}
                                className="text-xs font-semibold text-emerald-400 hover:underline cursor-pointer"
                              >
                                Forgot password?
                              </button>
                            )}
                          </div>
                          <div className="relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              required
                              minLength={6}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Minimum 6 characters"
                              className="w-full pl-4 pr-16 py-3 rounded-xl bg-black/60 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 transition"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 hover:text-white px-2 py-1 cursor-pointer"
                            >
                              {showPassword ? "Hide" : "Show"}
                            </button>
                          </div>

                          {mode === "signup" && password.length > 0 && (
                            <div className="mt-2 space-y-1">
                              <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.width}`}
                                />
                              </div>
                              <div className="text-[11px] text-zinc-400">
                                Strength:{" "}
                                <strong className="text-white">{strength.label}</strong>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {error && (
                        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
                          {error}
                        </div>
                      )}

                      {message && (
                        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                          {message}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-black text-sm transition shadow-[0_0_25px_rgba(16,185,129,0.25)] cursor-pointer"
                      >
                        {loading
                          ? "Please wait..."
                          : mode === "login"
                          ? "Log In to Dashboard"
                          : mode === "signup"
                          ? "Create Free Store"
                          : "Send Reset Link"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-zinc-800 bg-[#000000]/80 backdrop-blur-md py-6 px-4 text-center text-xs text-zinc-500">
        <span className="font-bold text-white">PIMPLEROAD</span> — Built by{" "}
        <span className="font-semibold text-zinc-200">Ansh Dhameliya</span>
      </footer>
    </div>
  );
}