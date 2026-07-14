"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type CSSProperties,
} from "react";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import {
  hasCompletedProductTour,
  markProductTourComplete,
  PRODUCT_TOUR_STEPS,
  ProductTourStep,
  requestProductTour,
  resetProductTour,
  START_PRODUCT_TOUR_EVENT,
} from "@/lib/product-tour";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAD = 8;
const AUTO_START_DELAY_MS = 700;

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function queryTourTarget(target: string): HTMLElement | null {
  const nodes = document.querySelectorAll<HTMLElement>(
    `[data-tour="${target}"]`
  );
  for (const el of nodes) {
    const r = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    if (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      (r.width >= 2 || r.height >= 2)
    ) {
      return el;
    }
  }
  return null;
}

function resolveStep(
  step: ProductTourStep
): { step: ProductTourStep; rect: SpotlightRect | null } {
  if (!step.target) {
    return { step, rect: null };
  }
  const el = queryTourTarget(step.target);
  if (!el) {
    return { step, rect: null };
  }
  const r = el.getBoundingClientRect();
  return {
    step,
    rect: {
      top: r.top - PAD,
      left: r.left - PAD,
      width: r.width + PAD * 2,
      height: r.height + PAD * 2,
    },
  };
}

const TOOLTIP_W = 320;
const TOOLTIP_H = 200;
const EDGE = 16;

function clampTooltip(
  top: number,
  left: number
): { top: number; left: number } {
  const maxTop = Math.max(EDGE, window.innerHeight - TOOLTIP_H - EDGE);
  const maxLeft = Math.max(EDGE, window.innerWidth - TOOLTIP_W - EDGE);
  return {
    top: Math.min(Math.max(EDGE, top), maxTop),
    left: Math.min(Math.max(EDGE, left), maxLeft),
  };
}

function tooltipStyle(
  rect: SpotlightRect | null,
  placement: ProductTourStep["placement"]
): CSSProperties {
  if (!rect || placement === "center") {
    return {
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
    };
  }

  const gap = 14;
  let top = rect.top;
  let left = rect.left;

  if (placement === "bottom") {
    top = rect.top + rect.height + gap;
    left = rect.left + rect.width / 2 - TOOLTIP_W / 2;
  } else if (placement === "top") {
    top = rect.top - gap - TOOLTIP_H;
    left = rect.left + rect.width / 2 - TOOLTIP_W / 2;
  } else if (placement === "left") {
    // Prefer above the target when near the bottom edge (e.g. chat FAB).
    if (rect.top + TOOLTIP_H + EDGE > window.innerHeight) {
      top = rect.top - gap - TOOLTIP_H;
      left = rect.left + rect.width / 2 - TOOLTIP_W / 2;
    } else {
      top = rect.top + rect.height / 2 - TOOLTIP_H / 2;
      left = rect.left - gap - TOOLTIP_W;
    }
  } else {
    // right
    top = rect.top + rect.height / 2 - TOOLTIP_H / 2;
    left = rect.left + rect.width + gap;
  }

  const clamped = clampTooltip(top, left);
  return { top: clamped.top, left: clamped.left };
}

export function ProductTour() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [visibleSteps, setVisibleSteps] = useState(PRODUCT_TOUR_STEPS);

  const inWorkspace =
    Boolean(pathname?.includes("/workspace/")) &&
    !pathname?.includes("/onboarding");

  const measure = useCallback(
    (steps: ProductTourStep[], stepIndex: number) => {
      const step = steps[stepIndex];
      if (!step) {
        setRect(null);
        return;
      }
      const resolved = resolveStep(step);
      setRect(resolved.rect);
    },
    []
  );

  const buildVisibleSteps = useCallback(() => {
    return PRODUCT_TOUR_STEPS.filter((step) => {
      if (!step.target) return true;
      return Boolean(queryTourTarget(step.target));
    });
  }, []);

  const startTour = useCallback(
    (force = false) => {
      if (!user?._id || !inWorkspace) return;
      if (!force && hasCompletedProductTour(user._id)) return;

      const steps = buildVisibleSteps();
      if (steps.length === 0) return;

      setVisibleSteps(steps);
      setIndex(0);
      setOpen(true);
      requestAnimationFrame(() => measure(steps, 0));
    },
    [user?._id, inWorkspace, buildVisibleSteps, measure]
  );

  const finishTour = useCallback(() => {
    if (user?._id) {
      markProductTourComplete(user._id);
    }
    setOpen(false);
    setIndex(0);
  }, [user?._id]);

  useEffect(() => {
    if (!user?._id || !inWorkspace) return;
    if (hasCompletedProductTour(user._id)) return;

    const timer = window.setTimeout(() => startTour(false), AUTO_START_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [user?._id, inWorkspace, startTour]);

  useEffect(() => {
    const onStart = () => {
      if (!user?._id) return;
      resetProductTour(user._id);
      startTour(true);
    };
    window.addEventListener(START_PRODUCT_TOUR_EVENT, onStart);
    return () => window.removeEventListener(START_PRODUCT_TOUR_EVENT, onStart);
  }, [user?._id, startTour]);

  useLayoutEffect(() => {
    if (!open) return;
    measure(visibleSteps, index);

    const onResize = () => measure(visibleSteps, index);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
    };
  }, [open, index, visibleSteps, measure]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        finishTour();
      } else if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index, visibleSteps, finishTour]);

  const goNext = () => {
    if (index >= visibleSteps.length - 1) {
      finishTour();
      return;
    }
    setIndex((i) => i + 1);
  };

  const goBack = () => {
    setIndex((i) => Math.max(0, i - 1));
  };

  if (!open) return null;

  const step = visibleSteps[index];
  if (!step) return null;

  const isLast = index === visibleSteps.length - 1;
  const isFirst = index === 0;
  const placement = step.placement ?? (rect ? "bottom" : "center");

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-tour-title"
    >
      {/* Dim + spotlight hole via box-shadow */}
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-xl transition-all duration-300 ease-out ring-2 ring-emerald-400/80"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.62)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-black/65" />
      )}

      {/* Click-catcher outside card (doesn't close on target clicks intentionally) */}
      <div className="absolute inset-0" onClick={finishTour} aria-hidden />

      <div
        className={cn(
          "absolute z-10 w-[min(100%-2rem,20rem)] rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-2xl transition-all duration-300"
        )}
        style={tooltipStyle(rect, placement)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Step {index + 1} of {visibleSteps.length}
          </p>
          <button
            type="button"
            className="text-xs text-muted-foreground hover:text-foreground"
            onClick={finishTour}
          >
            Skip
          </button>
        </div>

        <h2
          id="product-tour-title"
          className="text-base font-semibold tracking-tight"
        >
          {step.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {step.body}
        </p>

        <div className="mt-4 flex items-center gap-2">
          <div className="flex flex-1 items-center gap-1">
            {visibleSteps.map((s, i) => (
              <span
                key={s.id}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index
                    ? "w-4 bg-emerald-500"
                    : i < index
                      ? "w-1.5 bg-emerald-500/50"
                      : "w-1.5 bg-muted-foreground/30"
                )}
              />
            ))}
          </div>
          {!isFirst ? (
            <Button type="button" variant="ghost" size="sm" onClick={goBack}>
              Back
            </Button>
          ) : null}
          <Button type="button" size="sm" onClick={goNext}>
            {isLast ? "Got it" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Re-export for menus / help links */
export { requestProductTour };

export default ProductTour;
