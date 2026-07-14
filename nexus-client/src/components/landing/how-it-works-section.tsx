const STEPS = [
  {
    step: "01",
    title: "Create a workspace",
    description:
      "Spin up a shared home for your team in seconds — invite members and set roles.",
  },
  {
    step: "02",
    title: "Organize the work",
    description:
      "Projects hold tasks, docs, and files together so context never gets lost between tools.",
  },
  {
    step: "03",
    title: "Ship with AI",
    description:
      "Use the command palette and AI helpers to draft faster and keep momentum high.",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-[family-name:var(--font-landing-display)] text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            How it works
          </h2>
          <p className="mt-3 text-zinc-400">
            From empty workspace to operating team — three clear steps.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((item, index) => (
            <div key={item.step} className="relative">
              {index < STEPS.length - 1 ? (
                <div
                  aria-hidden
                  className="pointer-events-none absolute top-8 right-[-12%] hidden h-px w-[24%] bg-gradient-to-r from-emerald-500/50 to-transparent md:block"
                />
              ) : null}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md">
                <p className="font-[family-name:var(--font-landing-display)] text-sm font-semibold text-emerald-400">
                  {item.step}
                </p>
                <h3 className="mt-3 text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
