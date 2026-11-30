import { SiteLayout } from "@/components/site-layout";
import { SectionHeading, Card } from "@/components/ui";
import { Button } from "@/components/button";

export const metadata = { title: "FAQ — ElevateHer" };

const faqs = [
  {
    q: "Is ElevateHer free?",
    a: "Yes — joining, courses, pathways, community and mentorship are free for learners. We focus on removing barriers to women entering tech.",
  },
  {
    q: "I've never written code. Is this for me?",
    a: "Absolutely. Our beginner courses and pathways assume zero experience, and onboarding personalises a starting point that matches your level.",
  },
  {
    q: "Do I need a degree?",
    a: "No. Many roles in tech value demonstrated skills and a portfolio over formal qualifications. Pathway pages explain what matters for each career.",
  },
  {
    q: "How does mentorship work?",
    a: "Browse approved mentors, send a request explaining what you're looking for, and if approved you can schedule sessions, set goals and track them together.",
  },
  {
    q: "Are the opportunities on the platform real?",
    a: "Yes. Opportunities are entered by authorised administrators or verified integrations. We never display fabricated listings.",
  },
  {
    q: "How do I become a mentor?",
    a: "Choose 'Mentor' when you join. Your application is reviewed by our team before your profile appears in the mentor directory.",
  },
  {
    q: "Is my data private?",
    a: "Yes. Your documents, notes, applications and drafts are protected at the database level (row-level security) and are visible only to you.",
  },
];

export default function FaqPage() {
  return (
    <SiteLayout>
      <section className="mx-auto max-w-4xl px-4 py-16">
        <SectionHeading
          eyebrow="Support"
          title="Frequently asked questions"
          description="Everything you need to know about ElevateHer."
        />
        <div className="space-y-4">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group rounded-2xl border border-line bg-white p-5 open:shadow-card"
            >
              <summary className="cursor-pointer list-none font-semibold text-plum marker:hidden">
                <span className="flex items-center justify-between gap-3">
                  {f.q}
                  <span
                    className="text-brand transition-transform group-open:rotate-45"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-sm text-body">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-12 rounded-2xl bg-soft-gradient p-8 text-center">
          <h3 className="text-xl font-bold">Still have questions?</h3>
          <p className="mt-2 text-sm text-body">
            We&apos;d love to hear from you.
          </p>
          <div className="mt-4">
            <Button href="/contact" variant="secondary">
              Contact us
            </Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
