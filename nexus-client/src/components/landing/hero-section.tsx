import Link from "next/link";
import { Play } from "lucide-react";
import { DashboardMockup } from "@/components/landing/dashboard-mockup";
import { BrandLogo } from "@/components/shared/brand-logo";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute top-[-10%] left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,hsla(142,70%,45%,0.28),transparent_65%)] blur-2xl" />
        <div className="absolute top-[20%] right-[-10%] h-[320px] w-[420px] rounded-full bg-[radial-gradient(ellipse_at_center,hsla(48,96%,53%,0.12),transparent_70%)] blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(0,0,0,0.85))]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 flex justify-center">
            <BrandLogo
              size="xl"
              showWordmark
              priority
              wordmarkClassName="font-[family-name:var(--font-landing-display)] text-4xl font-semibold tracking-tight text-white sm:text-5xl"
            />
          </div>
          <h1 className="font-[family-name:var(--font-landing-display)] text-3xl font-semibold tracking-tight text-balance sm:text-4xl md:text-5xl">
            <span className="bg-[linear-gradient(105deg,#ffffff_20%,#34d399_55%,#facc15_95%)] bg-clip-text text-transparent">
              One workspace for projects, docs, and decisions.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-zinc-400 sm:text-lg">
            Kanban boards, TipTap docs, secure files, and AI assistance —
            built for teams that move fast without losing context.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-500 px-6 text-sm font-semibold text-black transition hover:bg-emerald-400 hover:shadow-[0_0_32px_-8px_rgba(16,185,129,0.9)]"
            >
              Start for Free
            </Link>
            <a
              href="#mockup"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 text-sm font-medium text-white backdrop-blur-sm transition hover:border-white/25 hover:bg-white/10"
            >
              <Play className="size-3.5 fill-current" />
              Watch Demo
            </a>
          </div>
        </div>

        <div id="mockup" className="mx-auto mt-14 max-w-5xl scroll-mt-24">
          <DashboardMockup className="animate-[landing-rise_0.9s_ease-out_both]" />
        </div>
      </div>
    </section>
  );
}
