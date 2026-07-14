import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for trying Nexus with a small team.",
    featured: false,
    cta: "Start for Free",
    href: "/register",
    features: [
      "1 workspace",
      "Unlimited projects & tasks",
      "TipTap documents",
      "File uploads",
      "Activity feed",
    ],
  },
  {
    name: "Pro",
    price: "$9",
    period: "/mo",
    description: "For growing teams that need AI and scale.",
    featured: true,
    cta: "Upgrade to Pro",
    href: "/register",
    features: [
      "Everything in Free",
      "AI writing assistants",
      "Priority support",
      "Advanced search",
      "Command palette power-ups",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "Security, SSO, and dedicated onboarding.",
    featured: false,
    cta: "Contact Sales",
    href: "#waitlist",
    features: [
      "Everything in Pro",
      "SSO & audit logs",
      "Custom roles",
      "Dedicated success manager",
      "SLA guaranteed uptime",
    ],
  },
] as const;

export function PricingSection() {
  return (
    <section id="pricing" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-[family-name:var(--font-landing-display)] text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Simple pricing
          </h2>
          <p className="mt-3 text-zinc-400">
            Start free. Scale when your team is ready — no surprise seats
            games.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              className={cn(
                "relative flex flex-col rounded-2xl border p-6 backdrop-blur-md transition duration-300 hover:-translate-y-1",
                plan.featured
                  ? "border-emerald-500/40 bg-emerald-500/10 shadow-[0_0_60px_-28px_rgba(16,185,129,0.75)]"
                  : "border-white/10 bg-white/[0.03] hover:border-white/20"
              )}
            >
              {plan.featured ? (
                <span className="absolute -top-3 left-6 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-semibold text-black">
                  Most popular
                </span>
              ) : null}
              <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
              <p className="mt-1 text-sm text-zinc-400">{plan.description}</p>
              <p className="mt-6 flex items-baseline gap-1">
                <span className="font-[family-name:var(--font-landing-display)] text-4xl font-semibold text-white">
                  {plan.price}
                </span>
                {plan.period ? (
                  <span className="text-sm text-zinc-500">{plan.period}</span>
                ) : null}
              </p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-sm text-zinc-300"
                  >
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={cn(
                  "mt-8 inline-flex h-11 items-center justify-center rounded-xl text-sm font-semibold transition",
                  plan.featured
                    ? "bg-emerald-500 text-black hover:bg-emerald-400"
                    : "border border-white/15 bg-white/5 text-white hover:bg-white/10"
                )}
              >
                {plan.cta}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
