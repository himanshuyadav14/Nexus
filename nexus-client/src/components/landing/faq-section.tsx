"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    question: "How long does onboarding take?",
    answer:
      "Most teams create a workspace, invite members, and open their first project in under five minutes. No credit card required for the Free plan.",
  },
  {
    question: "How do I set up a workspace?",
    answer:
      "After registering, you create a workspace with a name and slug. Invite teammates by email, assign Owner / Admin / Member roles, then create projects for tasks, documents, and files.",
  },
  {
    question: "What can the AI Assistant do?",
    answer:
      "Inside documents you can improve writing, summarize selections, and continue in the same tone. On tasks, AI can draft a clear description from a title. Your content stays scoped to your workspace actions.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Authentication uses JWT cookies, workspace membership enforces authorization, and file uploads go through secured cloud storage. Enterprise plans add SSO and audit-friendly controls.",
  },
  {
    question: "Can I try Pro features before paying?",
    answer:
      "Yes — start on Free, explore boards and docs, then join the waitlist or upgrade when AI assistants and advanced extras matter for your team.",
  },
] as const;

export function FaqSection() {
  return (
    <section id="faqs" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="font-[family-name:var(--font-landing-display)] text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            FAQs
          </h2>
          <p className="mt-3 text-zinc-400">
            Onboarding, workspaces, and AI — answered plainly.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2 backdrop-blur-md sm:px-6">
          <Accordion>
            {FAQS.map((faq, index) => (
              <AccordionItem
                key={faq.question}
                value={`faq-${index}`}
                className="border-white/10"
              >
                <AccordionTrigger className="py-4 text-base text-white hover:no-underline hover:text-emerald-300">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-zinc-400">
                  <p>{faq.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
