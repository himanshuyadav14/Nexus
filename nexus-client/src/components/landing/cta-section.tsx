"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Loader2 } from "lucide-react";

export function CtaSection() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error("Enter a valid email address");
      return;
    }

    setPending(true);
    await new Promise((resolve) => setTimeout(resolve, 650));
    setPending(false);
    setEmail("");
    toast.success("You're on the list", {
      description: "We'll reach out when Pro seats open up.",
    });
  };

  return (
    <section id="waitlist" className="scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-[radial-gradient(ellipse_at_top,hsla(142,70%,45%,0.18),transparent_55%),linear-gradient(180deg,rgba(24,24,27,0.9),rgba(0,0,0,0.95))] px-6 py-12 text-center shadow-[0_0_80px_-30px_rgba(16,185,129,0.55)] sm:px-12 sm:py-16">
          <h2 className="font-[family-name:var(--font-landing-display)] text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Join the waitlist
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-zinc-400">
            Be first in line for Pro AI features and early product drops.
            Drop your email — no spam, just signal.
          </p>

          <form
            onSubmit={onSubmit}
            className="mx-auto mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="waitlist-email" className="sr-only">
              Email address
            </label>
            <input
              id="waitlist-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="h-12 flex-1 rounded-xl border border-white/15 bg-black/50 px-4 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-70"
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  Notify me
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
