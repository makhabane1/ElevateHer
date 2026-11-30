import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, SectionHeading, EmptyState } from "@/components/ui";
import {
  FileText,
  MessageSquareText,
  ListChecks,
  ClipboardList,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { DocumentForm, ApplicationForm } from "./forms";
import { InterviewPracticeRecorder } from "./interview-practice";

export const metadata = { title: "Career Centre — ElevateHer" };

const INTERVIEW_QUESTIONS = [
  {
    q: "Tell me about yourself.",
    tip: "Structure: present role/ studies → relevant experience → why this role.",
  },
  {
    q: "Why do you want to work in tech?",
    tip: "Be honest and specific — connect your story to real projects or experiences.",
  },
  {
    q: "Describe a technical challenge you solved.",
    tip: "Use STAR: Situation, Task, Action, Result.",
  },
  {
    q: "What are your strengths and areas of growth?",
    tip: "Pair each strength with evidence; frame growth areas as active learning.",
  },
  {
    q: "How do you explain a career gap?",
    tip: "Keep it brief, factual and forward-looking. Gaps for caregiving or study are normal.",
  },
  {
    q: "Where do you see yourself in 3 years?",
    tip: "Show ambition aligned with the role, not just a title.",
  },
];

const CV_CHECKLIST = [
  "Contact details & professional email at the top",
  "A 2-3 line professional summary tailored to the role",
  "Skills section with technologies matching the job ad",
  "Experience with quantified achievements (numbers!)",
  "Education & relevant certifications",
  "Projects with links (GitHub, live demos)",
  "Under 2 pages, consistent formatting",
  "Exported as PDF with a clear file name",
];

const LINKEDIN_CHECKLIST = [
  "Professional profile photo",
  "Headline that states your direction, not just your job title",
  "About section telling your story in first person",
  "Skills listed and endorsed",
  "Projects and certifications added",
  "Custom URL (linkedin.com/in/yourname)",
  "Activity: post or comment weekly",
  "Open-to-work settings configured to your preference",
];

const STATUS_TONES: Record<
  string,
  "brand" | "pink" | "success" | "warn" | "neutral"
> = {
  saved: "neutral",
  applied: "brand",
  interviewing: "warn",
  offer: "success",
  rejected: "pink",
  closed: "neutral",
};

export default async function CareerCentrePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const { error: pageError } = await searchParams;
  const supabase = await createSupabaseServerClient();

  const [{ data: docs }, { data: apps }, { data: answers }] = await Promise.all(
    [
      supabase
        .from("cv_documents")
        .select("*")
        .eq("user_id", profile.id)
        .order("updated_at", { ascending: false }),
      supabase
        .from("job_applications")
        .select("*")
        .eq("user_id", profile.id)
        .order("updated_at", { ascending: false }),
      supabase
        .from("interview_answers")
        .select("question, answer")
        .eq("user_id", profile.id),
    ],
  );
  const answerMap = new Map((answers ?? []).map((a) => [a.question, a.answer]));

  const cvs = (docs ?? []).filter((d) => d.kind === "cv");
  const letters = (docs ?? []).filter((d) => d.kind === "cover_letter");

  return (
    <AppLayout>
      <div className="space-y-8">
        {pageError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {pageError}
          </p>
        )}
        <div>
          <h1 className="text-2xl font-bold">Career Centre</h1>
          <p className="mt-1 text-sm text-body">
            Everything you need to become employment-ready. Your documents are
            private to you.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Documents */}
          <Card>
            <SectionHeading title="CV & cover letters" />
            <DocumentForm docs={[...cvs, ...letters]} />
            <div className="mt-6 space-y-4">
              {[
                { label: "CVs", items: cvs },
                { label: "Cover letters", items: letters },
              ].map((grp) => (
                <div key={grp.label}>
                  <h4 className="text-sm font-semibold text-plum">
                    {grp.label}
                  </h4>
                  {grp.items.length === 0 ? (
                    <p className="mt-1 text-xs text-body/70">None yet.</p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {grp.items.map((d) => (
                        <li
                          key={d.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-line px-4 py-2.5"
                        >
                          <div>
                            <p className="text-sm font-medium text-plum">
                              {d.title}
                            </p>
                            <p className="text-xs text-body/70">
                              Updated{" "}
                              {format(new Date(d.updated_at), "d MMM yyyy")}
                            </p>
                          </div>
                          <form
                            action="/career-centre/doc-delete"
                            method="post"
                          >
                            <input type="hidden" name="id" value={d.id} />
                            <button
                              className="text-body/60 hover:text-rose-600"
                              aria-label={`Delete ${d.title}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </form>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Checklists */}
          <div className="space-y-6">
            <Card>
              <h3 className="flex items-center gap-2 font-semibold text-plum">
                <ListChecks className="h-4 w-4 text-brand" /> CV readiness
                checklist
              </h3>
              <ul className="mt-3 space-y-1.5 text-sm text-body">
                {CV_CHECKLIST.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="text-brand">☐</span>
                    {c}
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="flex items-center gap-2 font-semibold text-plum">
                <ListChecks className="h-4 w-4 text-pink-rose" /> LinkedIn
                profile checklist
              </h3>
              <ul className="mt-3 space-y-1.5 text-sm text-body">
                {LINKEDIN_CHECKLIST.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="text-pink-rose">☐</span>
                    {c}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>

        {/* Interview prep */}
        <Card>
          <SectionHeading
            title="Interview preparation"
            description="Draft answers, practise on camera or audio, and review your delivery."
          />
          <div className="grid gap-4 md:grid-cols-2">
            {INTERVIEW_QUESTIONS.map((iq) => (
              <div
                key={iq.q}
                className="space-y-4 rounded-xl border border-line p-4"
              >
                <form
                  action="/career-centre/interview"
                  method="post"
                >
                  <input type="hidden" name="question" value={iq.q} />
                  <p className="text-sm font-semibold text-plum">{iq.q}</p>
                  <p className="mt-1 text-xs text-body/80">{iq.tip}</p>
                  <textarea
                    name="answer"
                    rows={3}
                    defaultValue={answerMap.get(iq.q) ?? ""}
                    placeholder="Your answer…"
                    className="mt-2 w-full rounded-xl border border-line px-3 py-2 text-sm"
                  />
                  <button className="mt-2 rounded-xl bg-brand-light px-4 py-2 text-xs font-medium text-brand-deep hover:bg-brand hover:text-white">
                    Save answer
                  </button>
                </form>
                <InterviewPracticeRecorder />
              </div>
            ))}
          </div>
        </Card>

        {/* Application tracker */}
        <Card>
          <SectionHeading
            title="Job application tracker"
            description="Track every application in one private place."
          />
          <ApplicationForm />
          {(apps ?? []).length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="h-8 w-8" />}
              title="No applications tracked yet"
              description="Add your first application above, or track one directly from the Opportunities Hub."
            />
          ) : (
            <div className="mt-6 space-y-2">
              {(apps ?? []).map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-plum">{a.title}</p>
                    <p className="text-xs text-body">
                      {a.organisation}
                      {a.notes ? ` · ${a.notes}` : ""}
                    </p>
                  </div>
                  <Badge tone={STATUS_TONES[a.status] ?? "neutral"}>
                    {a.status}
                  </Badge>
                  <form
                    action="/career-centre/app-status"
                    method="post"
                    className="flex items-center gap-2"
                  >
                    <input type="hidden" name="id" value={a.id} />
                    <select
                      name="status"
                      defaultValue={a.status}
                      className="rounded-lg border border-line px-2 py-1.5 text-xs"
                      aria-label="Change status"
                    >
                      {Object.keys(STATUS_TONES).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button className="rounded-lg bg-brand-light px-3 py-1.5 text-xs font-medium text-brand-deep">
                      Update
                    </button>
                  </form>
                  <form action="/career-centre/app-remove" method="post">
                    <input type="hidden" name="id" value={a.id} />
                    <button
                      className="text-body/60 hover:text-rose-600"
                      aria-label={`Remove ${a.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
