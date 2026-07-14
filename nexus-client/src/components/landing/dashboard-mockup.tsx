"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/shared/brand-logo";

const COLUMNS = [
  {
    title: "To Do",
    tint: "bg-zinc-500",
    cards: ["Ship landing polish", "Invite design lead"],
  },
  {
    title: "In Progress",
    tint: "bg-amber-400",
    cards: ["TipTap AI toolbar", "Command palette shortcuts"],
  },
  {
    title: "Done",
    tint: "bg-emerald-400",
    cards: ["Workspace dashboard", "Notification bell"],
  },
] as const;

export function DashboardMockup({ className }: { className?: string }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % 3);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80 shadow-[0_0_80px_-20px_rgba(16,185,129,0.45)] backdrop-blur-xl",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="size-2.5 rounded-full bg-red-500/90" />
        <span className="size-2.5 rounded-full bg-amber-400/90" />
        <span className="size-2.5 rounded-full bg-emerald-400/90" />
        <span className="ml-3 text-xs text-zinc-500">
          nexus.app / dashboard
        </span>
      </div>

      <div className="grid gap-0 md:grid-cols-[200px_1fr]">
        <aside className="hidden border-r border-white/10 p-4 md:block">
          <div className="mb-4">
            <BrandLogo
              size="sm"
              showWordmark
              wordmarkClassName="font-[family-name:var(--font-landing-display)] text-sm font-semibold text-white"
            />
          </div>
          {["Dashboard", "Projects", "Documents", "Files"].map((item, i) => (
            <button
              key={item}
              type="button"
              onClick={() => setActive(i % 3)}
              className={cn(
                "mb-1 w-full rounded-lg px-3 py-2 text-left text-xs transition-colors",
                active === i % 3
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "text-zinc-500 hover:bg-white/5 hover:text-zinc-300",
              )}
            >
              {item}
            </button>
          ))}
        </aside>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs text-zinc-500">Workspace</p>
              <h3 className="text-sm font-semibold text-white sm:text-base">
                Acme Product
              </h3>
            </div>
            <div className="flex gap-2">
              {[
                { label: "24", sub: "Tasks" },
                { label: "8", sub: "Done" },
                { label: "3", sub: "Due" },
              ].map((stat) => (
                <div
                  key={stat.sub}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-center"
                >
                  <p className="text-sm font-semibold text-white">
                    {stat.label}
                  </p>
                  <p className="text-[10px] text-zinc-500">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {COLUMNS.map((col, colIndex) => (
              <div
                key={col.title}
                className={cn(
                  "rounded-xl border border-white/10 bg-black/40 p-3 transition-all duration-500",
                  active === colIndex &&
                    "border-emerald-500/40 bg-emerald-500/5 shadow-[0_0_24px_-12px_rgba(16,185,129,0.8)]",
                )}
              >
                <div className="mb-3 flex items-center gap-2">
                  <span className={cn("size-1.5 rounded-full", col.tint)} />
                  <span className="text-xs font-medium text-zinc-300">
                    {col.title}
                  </span>
                </div>
                <div className="space-y-2">
                  {col.cards.map((card) => (
                    <div
                      key={card}
                      className="rounded-lg border border-white/10 bg-zinc-900/80 px-3 py-2.5 text-xs text-zinc-300"
                    >
                      {card}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
