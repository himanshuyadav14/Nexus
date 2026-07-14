import {
  Bot,
  Command,
  FileText,
  FolderKanban,
  Lock,
  Radio,
} from "lucide-react";

const FEATURES = [
  {
    icon: FolderKanban,
    title: "Kanban Tasks",
    description:
      "Drag-and-drop boards with priorities, assignees, and due dates that stay in sync across your workspace.",
  },
  {
    icon: FileText,
    title: "TipTap Docs",
    description:
      "Rich text documents with emoji titles, autosave, markdown export, and an embedded AI writing toolbar.",
  },
  {
    icon: Lock,
    title: "Secure Files",
    description:
      "Upload and share project files with cloud storage, previews, and member-scoped access controls.",
  },
  {
    icon: Radio,
    title: "Workspace Feed",
    description:
      "A living activity stream for creates, updates, and invites — so nothing important slips through.",
  },
  {
    icon: Command,
    title: "Global Command Palette",
    description:
      "Jump anywhere with ⌘K. Search projects, tasks, and docs without breaking your flow.",
  },
  {
    icon: Bot,
    title: "AI Assistant",
    description:
      "Improve, summarize, and continue writing in docs — plus generate sharp task descriptions on demand.",
  },
] as const;

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-[family-name:var(--font-landing-display)] text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Everything your team needs in one place
          </h2>
          <p className="mt-3 text-zinc-400">
            Six capabilities that replace the usual tool sprawl — without the
            clutter.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-emerald-500/30 hover:bg-white/[0.055] hover:shadow-[0_20px_40px_-24px_rgba(16,185,129,0.45)]"
            >
              <div className="mb-4 inline-flex size-10 items-center justify-center rounded-xl border border-white/10 bg-black/40 text-emerald-400 transition group-hover:border-emerald-500/30 group-hover:text-emerald-300">
                <feature.icon className="size-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
