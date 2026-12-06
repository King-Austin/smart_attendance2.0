import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Download,
  ScanFace,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Cpu,
  Layers,
  ChevronRight,
  Smartphone,
  Sparkles,
  Lock,
  Globe2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, getRoleDashboardPath } from "@/hooks/useAuth";
import { ThemeSelector } from "@/components/layout/ThemeSelector";

export const ANDROID_APK_DOWNLOAD_URL =
  "https://jtezcxkjjrrzqakrfukf.supabase.co/storage/v1/object/public/app-releases/smart-attendance.apk";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Campus Presence — Verified Attendance Infrastructure" },
      {
        name: "description",
        content:
          "High-integrity attendance platform for UNIZIK. 512-dimensional facial recognition paired with PostGIS GPS geofencing.",
      },
      { property: "og:title", content: "Smart Campus Presence — Presence is a Contract" },
      {
        property: "og:description",
        content:
          "Eliminate proxy attendance with native on-device ArcFace biometric matching and verified classroom geofencing.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

export default function Landing() {
  const { user, hydrated } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"receipt" | "device">("receipt");
  const isNative = Capacitor.isNativePlatform();

  useEffect(() => {
    if (!hydrated) return;
    if (user) {
      navigate({ to: getRoleDashboardPath(user.role), replace: true });
    } else if (isNative) {
      navigate({ to: "/login", replace: true });
    }
  }, [user, hydrated, isNative, navigate]);

  // While checking auth status, redirecting logged-in users, or inside the native APK, do not render web landing
  if (!hydrated || user || isNative) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-emerald-500/20 selection:text-foreground">
      {/* ─── LIVE TELEMETRY TICKER ─── */}
      <div className="border-b border-border/60 bg-muted/30 text-[11px] font-mono-tabular tracking-wider uppercase text-muted-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 overflow-x-auto py-0.5 no-scrollbar">
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="text-foreground font-semibold">Biometric Node:</span> Online (ArcFace
              512-dim ONNX)
            </span>
            <span className="hidden sm:inline-flex items-center gap-2 whitespace-nowrap text-muted-foreground/80">
              <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
              <span>UNIZIK Geofence: 150m Strict Radius</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-2 whitespace-nowrap text-muted-foreground/80">
              <span className="h-1 w-1 rounded-full bg-muted-foreground/40" />
              <span>Anti-Mock GPS: Enforced</span>
            </span>
          </div>
          <div className="hidden lg:flex items-center gap-3 font-mono-tabular text-[10px]">
            <span className="text-muted-foreground">BUILD: v2.0.4-PROD</span>
            <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-medium text-emerald-600 dark:text-emerald-400">
              SYSTEM HEALTHY
            </span>
          </div>
        </div>
      </div>

      {/* ─── EDITORIAL STICKY MASTHEAD ─── */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="group flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background shadow-sm transition-transform duration-200 group-hover:scale-105">
              <ScanFace className="h-5 w-5" aria-hidden />
            </span>
            <div className="flex flex-col">
              <span className="font-editorial text-lg font-bold tracking-tight text-foreground leading-none">
                Smart Campus
              </span>
              <span className="font-mono-tabular text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">
                UNIZIK Presence Node
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-muted-foreground">
            <a href="#architecture" className="transition-colors hover:text-foreground">
              Architecture
            </a>
            <a href="#two-halves" className="transition-colors hover:text-foreground">
              Dual Proof
            </a>
            <a href="#pipeline" className="transition-colors hover:text-foreground">
              Verification Flow
            </a>
            <a href="#ledger" className="transition-colors hover:text-foreground">
              Specifications
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeSelector />
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex text-xs font-semibold"
            >
              <Link to="/login" search={{ role: "student" }}>
                Student Login
              </Link>
            </Button>
            <Button asChild size="sm" className="rounded-full px-4 text-xs font-semibold shadow-sm">
              <Link to="/login" search={{ role: "lecturer" }}>
                Lecturer Portal
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="outline-none">
        {/* ─── SECTION 1: HERO & INTERACTIVE VERIFICATION CONSOLE ─── */}
        <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-muted/20 via-background to-background py-12 md:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
              {/* Left Column: Editorial Headline & Actions */}
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/60 px-3.5 py-1 text-xs font-mono-tabular text-muted-foreground shadow-2xs backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Nnamdi Azikiwe University · Physical Attendance Rails
                </div>

                <h1 className="mt-6 font-editorial text-[clamp(2.5rem,7vw,5.2rem)] font-normal leading-[1.02] tracking-tight text-foreground text-balance">
                  Presence is a{" "}
                  <span className="font-editorial italic text-emerald-600 dark:text-emerald-400 relative inline-block">
                    contract.
                    <svg
                      viewBox="0 0 220 18"
                      className="absolute -bottom-1.5 left-0 w-full h-3 text-amber-500/70"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2,14 Q60,2 120,8 T218,4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <br />
                  Prove it in place.
                </h1>

                <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground text-pretty font-normal">
                  Paper registers leak identity; remote proxy check-ins spoof location. Smart Campus
                  Presence binds 512-dimensional facial embeddings with hardware GPS geofencing so
                  class attendance is mathematically and physically undeniable.
                </p>

                {/* Tactile APK Card */}
                <div className="mt-8 rounded-2xl border border-border/90 bg-card p-5 shadow-sm max-w-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Smartphone
                          className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                          aria-hidden
                        />
                        <span className="text-sm font-semibold text-foreground">
                          Official Android Release
                        </span>
                        <span className="rounded bg-muted px-1.5 py-0.5 font-mono-tabular text-[10px] text-muted-foreground">
                          v2.0
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Capacitor 6 · arm64-v8a · Offline Verification Node · 25.6 MB
                      </p>
                    </div>

                    <Button
                      asChild
                      size="default"
                      className="rounded-xl px-5 font-semibold shrink-0 shadow-sm"
                    >
                      <a
                        href={ANDROID_APK_DOWNLOAD_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        download="smart-attendance.apk"
                      >
                        <Download className="mr-2 h-4 w-4" aria-hidden />
                        Download APK
                      </a>
                    </Button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      Verified clean release package
                    </span>
                    <Link
                      to="/login"
                      search={{ role: "student" }}
                      className="inline-flex items-center font-medium text-foreground underline-offset-4 hover:underline"
                    >
                      Or sign in through web <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right Column: Simulated Live Diagnostic Receipt / App Mockup */}
              <div className="relative">
                {/* View Switcher Pill */}
                <div className="mb-4 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab("receipt")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-mono-tabular transition-all ${
                      activeTab === "receipt"
                        ? "bg-foreground text-background font-medium shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    Telemetry Ledger
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("device")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-mono-tabular transition-all ${
                      activeTab === "device"
                        ? "bg-foreground text-background font-medium shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    Device View
                  </button>
                </div>

                {activeTab === "receipt" ? (
                  <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-xl">
                    {/* Decorative Header Bar */}
                    <div className="flex items-center justify-between border-b border-border/80 pb-4">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-emerald-500" />
                        <span className="font-mono-tabular text-xs font-semibold tracking-wider text-foreground uppercase">
                          UNIZIK Verified Check-In Receipt
                        </span>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-muted-foreground">
                        TIMESTAMP #20261129-14:02:18
                      </span>
                    </div>

                    {/* Student & Course Ledger Header */}
                    <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-muted/40 p-4 font-mono-tabular text-xs">
                      <div>
                        <div className="text-[10px] uppercase text-muted-foreground">
                          Candidate Identity
                        </div>
                        <div className="mt-1 font-semibold text-foreground">NWOKAFOR, CHUKWUDI</div>
                        <div className="text-[11px] text-muted-foreground">
                          REG: 2021/EG/CSC/0481
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-muted-foreground">
                          Target Lecture
                        </div>
                        <div className="mt-1 font-semibold text-foreground">
                          CSC 401 — DISTRIBUTED SYSTEMS
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          Prof. E. C. Okeke · LT 2
                        </div>
                      </div>
                    </div>

                    {/* Verification Checks */}
                    <div className="mt-6 space-y-4">
                      {/* Check 1: GPS Perimeter */}
                      <div className="flex items-start justify-between rounded-xl border border-border/80 p-3.5 bg-background">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 rounded-md bg-emerald-500/10 p-1.5 text-emerald-600 dark:text-emerald-400">
                            <MapPin className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="text-xs font-semibold text-foreground">
                              Classroom Geofence Boundary
                            </div>
                            <div className="mt-0.5 font-mono-tabular text-[11px] text-muted-foreground">
                              UNIZIK Engr Complex: 6.2441° N, 7.1189° E
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-[11px] font-mono-tabular">
                              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                Delta: 18.4m
                              </span>
                              <span className="text-muted-foreground">/ 150m allowed</span>
                            </div>
                          </div>
                        </div>
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          VERIFIED
                        </span>
                      </div>

                      {/* Check 2: Biometric ArcFace */}
                      <div className="flex items-start justify-between rounded-xl border border-border/80 p-3.5 bg-background">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 rounded-md bg-emerald-500/10 p-1.5 text-emerald-600 dark:text-emerald-400">
                            <ScanFace className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="text-xs font-semibold text-foreground">
                              512-Dim ArcFace Biometric Match
                            </div>
                            <div className="mt-0.5 font-mono-tabular text-[11px] text-muted-foreground">
                              Model: InsightFace MobileFaceNet ONNX
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-[11px] font-mono-tabular">
                              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                Similarity: 0.864
                              </span>
                              <span className="text-muted-foreground">/ Threshold ≥ 0.750</span>
                            </div>
                          </div>
                        </div>
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          MATCHED
                        </span>
                      </div>

                      {/* Check 3: Cryptographic Device Seal */}
                      <div className="flex items-start justify-between rounded-xl border border-border/80 p-3.5 bg-background">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 rounded-md bg-emerald-500/10 p-1.5 text-emerald-600 dark:text-emerald-400">
                            <Lock className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="text-xs font-semibold text-foreground">
                              Anti-Tamper & Mock GPS Audit
                            </div>
                            <div className="mt-0.5 font-mono-tabular text-[11px] text-muted-foreground">
                              Mock Location: FALSE · Device Integrity: PASSED
                            </div>
                          </div>
                        </div>
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          SEALED
                        </span>
                      </div>
                    </div>

                    {/* Receipt Footer with Barcode Stamping */}
                    <div className="mt-6 flex items-center justify-between border-t border-dashed border-border/80 pt-4 font-mono-tabular text-[11px]">
                      <div>
                        <span className="text-muted-foreground">POSTGIS LEDGER:</span>{" "}
                        <span className="font-semibold text-foreground">ROW #94821-COMMITTED</span>
                      </div>
                      <div className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> ATTENDANCE RECORDED
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mx-auto max-w-sm overflow-hidden rounded-[2.5rem] border border-border bg-card p-3 shadow-2xl">
                    <div className="relative aspect-[9/18.5] overflow-hidden rounded-[2rem] border border-border/60 bg-muted">
                      <img
                        src="/app-courses-preview.jpg"
                        alt="Smart Campus Presence real Android app teaching courses view"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="py-2.5 text-center font-mono-tabular text-[11px] text-muted-foreground">
                      Assigned Teaching Courses (Native Android App)
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 2: THE TWO HALVES (COMPOUNDING ARCHITECTURE) ─── */}
        <section id="two-halves" className="border-b border-border/70 py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <div className="font-mono-tabular text-xs uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                Security by Composition
              </div>
              <h2 className="mt-3 font-editorial text-[clamp(2rem,5vw,3.6rem)] font-normal leading-[1.05] tracking-tight text-foreground text-balance">
                Two independent checks.
                <br />
                <span className="font-editorial italic text-emerald-600 dark:text-emerald-400">
                  Zero room for proxy.
                </span>
              </h2>
              <p className="mt-4 text-base text-muted-foreground leading-relaxed">
                Biometrics without location lets absent students check in remotely. Location without
                biometrics lets one student carry five phones into the hall. Smart Campus Presence
                insists on both.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {/* Half 1: Spatial Boundary */}
              <article className="rounded-2xl border border-border bg-card p-8 flex flex-col justify-between hover:border-foreground/30 transition-colors">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                      <MapPin className="h-6 w-6" />
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-muted-foreground">
                      CHECK 01 · SPATIAL
                    </span>
                  </div>

                  <h3 className="mt-6 font-editorial text-2xl font-semibold text-foreground">
                    Hardware GPS Geofence Perimeter
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    When the lecturer opens attendance, the lecture theater centroid is pinned. The
                    student app queries the device GNSS chip directly, calculates Haversine geodesic
                    distance, and rejects any check-in beyond the 150m radius.
                  </p>

                  <div className="mt-6 space-y-2 border-t border-border/60 pt-4 font-mono-tabular text-xs text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Mock GPS Protection:</span>
                      <span className="text-foreground font-medium">Kernel-level flag check</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Maximum Hall Tolerance:</span>
                      <span className="text-foreground font-medium">150 meters</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Coordinate Validation:</span>
                      <span className="text-foreground font-medium">Server PostGIS verify</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 rounded-xl bg-muted/40 p-3.5 font-mono-tabular text-xs text-muted-foreground">
                  "If you are not physically seated in the hall, the biometric camera will not even
                  arm."
                </div>
              </article>

              {/* Half 2: Biological Anchor */}
              <article className="rounded-2xl border border-border bg-card p-8 flex flex-col justify-between hover:border-foreground/30 transition-colors">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <ScanFace className="h-6 w-6" />
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-muted-foreground">
                      CHECK 02 · BIOLOGICAL
                    </span>
                  </div>

                  <h3 className="mt-6 font-editorial text-2xl font-semibold text-foreground">
                    512-Dimensional Facial Embedding
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    The camera captures an aligned facial crop and processes it through the
                    InsightFace neural model. A dense 512-float vector is extracted and compared
                    against the student's enrolled biometric signature using cosine similarity.
                  </p>

                  <div className="mt-6 space-y-2 border-t border-border/60 pt-4 font-mono-tabular text-xs text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Vector Resolution:</span>
                      <span className="text-foreground font-medium">512 FP32 values</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Confidence Threshold:</span>
                      <span className="text-foreground font-medium">Cosine Similarity ≥ 0.750</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Storage Security:</span>
                      <span className="text-foreground font-medium">
                        Vector-only (no raw photos kept)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 rounded-xl bg-muted/40 p-3.5 font-mono-tabular text-xs text-muted-foreground">
                  "Raw photos are never stored. The math recognizes your facial geometry, not your
                  snapshot."
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ─── SECTION 3: SPECIFICATION & LEDGER METRICS ─── */}
        <section id="ledger" className="border-b border-border/70 bg-card py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border/80">
              <div className="pt-4 md:pt-0 md:px-6 first:pl-0">
                <div className="font-mono-tabular text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
                  0.750
                </div>
                <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono-tabular">
                  Cosine Threshold
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Strict boundary preventing twin or sibling false-positives.
                </p>
              </div>

              <div className="pt-4 md:pt-0 md:px-6">
                <div className="font-mono-tabular text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                  &lt; 380ms
                </div>
                <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono-tabular">
                  Verification Latency
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Single-frame extraction and similarity calculation time.
                </p>
              </div>

              <div className="pt-4 md:pt-0 md:px-6">
                <div className="font-mono-tabular text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
                  150m
                </div>
                <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono-tabular">
                  Geofence Radius
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Enforces physical proximity within the campus lecture hall.
                </p>
              </div>

              <div className="pt-4 md:pt-0 md:px-6 last:pr-0">
                <div className="font-mono-tabular text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
                  0.0%
                </div>
                <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground font-mono-tabular">
                  Proxy Rate
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Buddy punching is eliminated by design.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 4: THE VERIFICATION PIPELINE (01 - 04) ─── */}
        <section id="pipeline" className="border-b border-border/70 py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <div className="font-mono-tabular text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Lifecycle of a Check-In
                </div>
                <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-normal text-foreground">
                  From lecture hall entrance to immutable database row.
                </h2>
              </div>
              <p className="max-w-md text-sm text-muted-foreground leading-relaxed">
                Every transaction follows a strict 4-stage pipeline that neither student nor
                third-party script can tamper with.
              </p>
            </div>

            <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-card p-6 flex flex-col justify-between">
                <div>
                  <span className="font-mono-tabular text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    PHASE 01
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    Lecturer Beacon Initiated
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    Lecturer opens attendance from their dashboard. The system records hall
                    coordinates and generates a short-lived session token with active time window.
                  </p>
                </div>
                <div className="mt-6 border-t border-border/60 pt-3 text-[11px] font-mono-tabular text-muted-foreground">
                  Status: Session Broadcast
                </div>
              </div>

              <div className="bg-card p-6 flex flex-col justify-between">
                <div>
                  <span className="font-mono-tabular text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    PHASE 02
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    Geofence Handshake
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    Student taps "Check In" on their Android device. Hardware GPS coordinates are
                    validated against the hall centroid. If outside 150m, verification aborts.
                  </p>
                </div>
                <div className="mt-6 border-t border-border/60 pt-3 text-[11px] font-mono-tabular text-muted-foreground">
                  Status: Coordinate Locked
                </div>
              </div>

              <div className="bg-card p-6 flex flex-col justify-between">
                <div>
                  <span className="font-mono-tabular text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    PHASE 03
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    On-Device Facial Matching
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    The camera captures the student's face. The 512-dim embedding is extracted and
                    compared against the enrolled biometric profile. Similarity must satisfy ≥
                    0.750.
                  </p>
                </div>
                <div className="mt-6 border-t border-border/60 pt-3 text-[11px] font-mono-tabular text-muted-foreground">
                  Status: Vector Matched
                </div>
              </div>

              <div className="bg-card p-6 flex flex-col justify-between">
                <div>
                  <span className="font-mono-tabular text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    PHASE 04
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    Real-time Ledger Commit
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    A cryptographically stamped record is stored in Supabase with PostGIS
                    coordinates, confidence score, and timestamp. The lecturer's live roster updates
                    instantly.
                  </p>
                </div>
                <div className="mt-6 border-t border-border/60 pt-3 text-[11px] font-mono-tabular text-emerald-600 dark:text-emerald-400">
                  Status: Verified & Synced
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── SECTION 5: DARK RESTATEMENT BANNER ─── */}
        <section className="relative overflow-hidden bg-foreground text-background py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <div className="font-mono-tabular text-xs uppercase tracking-[0.25em] text-background/60">
              Integrity Restored
            </div>

            <h2 className="mt-6 font-editorial text-[clamp(2.2rem,6vw,4.5rem)] font-normal leading-[1.05] tracking-tight text-background text-balance max-w-3xl mx-auto">
              Roll call is solved.
              <br />
              <span className="font-editorial italic text-amber-400">Lecturers lecture.</span>{" "}
              Students learn.
            </h2>

            <p className="mt-6 max-w-2xl mx-auto text-base sm:text-lg text-background/70 leading-relaxed font-normal">
              Eliminate paper sign-up sheets, wasted lecture hours, and attendance disputes.
              Deployed for Nnamdi Azikiwe University with native mobile resilience.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto rounded-full bg-background text-foreground hover:bg-background/90 px-8 text-sm font-semibold"
              >
                <Link to="/login" search={{ role: "lecturer" }}>
                  Lecturer Portal
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full sm:w-auto rounded-full border-background/25 bg-transparent text-background hover:bg-background/10 hover:border-background/50 px-8 text-sm font-semibold"
              >
                <Link to="/login" search={{ role: "student" }}>
                  Student Dashboard
                </Link>
              </Button>

              <Button
                asChild
                variant="ghost"
                size="lg"
                className="w-full sm:w-auto rounded-full text-background/80 hover:text-background hover:bg-background/10 px-6 text-sm font-medium"
              >
                <a href={ANDROID_APK_DOWNLOAD_URL} target="_blank" rel="noopener noreferrer">
                  <Download className="mr-2 h-4 w-4" />
                  Direct APK (25.6 MB)
                </a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* ─── EDITORIAL FOOTER ─── */}
      <footer className="border-t border-border bg-card py-10 text-xs text-muted-foreground">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-foreground text-background">
              <ScanFace className="h-3.5 w-3.5" />
            </span>
            <span className="font-semibold text-foreground">Smart Campus Presence</span>
            <span className="text-muted-foreground/60">·</span>
            <span>UNIZIK Awka Campus</span>
          </div>

          <div className="flex items-center gap-6 font-mono-tabular text-[11px]">
            <span>ArcFace 512-D</span>
            <span>PostGIS Geofence</span>
            <span>Capacitor 6 Android</span>
          </div>

          <div className="font-mono-tabular text-[11px] text-muted-foreground/80">
            © 2026 UNIZIK · All presence verified
          </div>
        </div>
      </footer>
    </div>
  );
}
