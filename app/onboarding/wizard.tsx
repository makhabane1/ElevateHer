"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { completeOnboarding, type FormState } from "./actions";
import { SubmitButton, FormMessage } from "@/components/form-controls";
import { ArrowRight, ArrowLeft, Check } from "lucide-react";

const INTEREST_OPTIONS = [
  "Software Development",
  "Data Science",
  "Artificial Intelligence",
  "Cybersecurity",
  "UI/UX Design",
  "Cloud Computing",
  "Product Management",
  "Digital Business",
];
const STATUS_OPTIONS = [
  "Still at school",
  "University student",
  "Graduate",
  "Working in another field",
  "Working in tech",
  "Self-taught",
  "Returning after a break",
  "Entrepreneur",
];
const LEVEL_OPTIONS = [
  "Complete beginner",
  "Some basics",
  "Intermediate",
  "Advanced",
];
const STYLE_OPTIONS = [
  "Video tutorials",
  "Reading & documentation",
  "Hands-on projects",
  "Interactive challenges",
  "Learning with a group",
];

export function OnboardingWizard({
  fullName,
  pathways,
  initial,
}: {
  fullName: string;
  pathways: { id: string; title: string; tagline: string; category: string }[];
  initial: {
    education_status?: string;
    experience_level?: string;
    learning_style?: string;
    career_goals?: string;
    weekly_hours?: number;
    interests?: string[];
    skills?: string[];
    pathway_id?: string;
  } | null;
}) {
  const router = useRouter();
  const [state, action] = useActionState<FormState, FormData>(
    async (prev, fd) => {
      const res = await completeOnboarding(prev, fd);
      if (res?.success === "done") router.push("/dashboard");
      return res?.success === "done" ? null : res;
    },
    null,
  );
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<string[]>(
    initial?.interests ?? [],
  );

  const toggleInterest = (v: string) =>
    setInterests((cur) =>
      cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v],
    );

  const steps = ["About you", "Interests", "Your pathway", "Goals"];

  return (
    <form action={action} className="mt-8">
      <div className="mb-6 flex items-center gap-2" aria-hidden="true">
        {steps.map((s, i) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-brand" : "bg-brand-light"}`}
          />
        ))}
      </div>
      <p className="mb-4 text-sm text-body">
        Step {step + 1} of {steps.length} — {steps[step]}
      </p>

      <div className="rounded-2xl border border-line bg-brand-light p-8 shadow-soft">
        <FormMessage error={state?.error} />

        <input type="hidden" name="interests" value={interests.join(",")} />

        {/* All steps stay mounted (hidden with CSS) so every field's value is
            included in the final submit — unmounting earlier steps would drop
            their inputs from the FormData and fail server validation. */}

        {/* Step 1 — About you */}
        <div className={step === 0 ? "space-y-5" : "hidden"}>
          <div>
            <label
              htmlFor="full_name"
              className="mb-1.5 block text-sm font-medium text-plum"
            >
              Your name
            </label>
            <input
              id="full_name"
              name="full_name"
              defaultValue={fullName}
              required
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="country"
                className="mb-1.5 block text-sm font-medium text-plum"
              >
                Country <span className="text-body/70">(optional)</span>
              </label>
              <input
                id="country"
                name="country"
                defaultValue={initial?.education_status ? undefined : ""}
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm"
                placeholder="South Africa"
              />
            </div>
            <div>
              <label
                htmlFor="location"
                className="mb-1.5 block text-sm font-medium text-plum"
              >
                City <span className="text-body/70">(optional)</span>
              </label>
              <input
                id="location"
                name="location"
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm"
                placeholder="Johannesburg"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="education_status"
              className="mb-1.5 block text-sm font-medium text-plum"
            >
              Where are you right now?
            </label>
            <select
              id="education_status"
              name="education_status"
              defaultValue={initial?.education_status ?? ""}
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm"
            >
              <option value="">Select…</option>
              {STATUS_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="experience_level"
              className="mb-1.5 block text-sm font-medium text-plum"
            >
              Technology experience level
            </label>
            <select
              id="experience_level"
              name="experience_level"
              defaultValue={initial?.experience_level ?? ""}
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm"
            >
              <option value="">Select…</option>
              {LEVEL_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Step 2 — Interests */}
        <div className={step === 1 ? "space-y-5" : "hidden"}>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-plum">
              Which areas interest you?{" "}
              <span className="text-body/70">(choose any)</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((o) => (
                <button
                  type="button"
                  key={o}
                  onClick={() => toggleInterest(o)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors ${interests.includes(o) ? "border-brand bg-brand text-white" : "border-line bg-white text-body hover:border-brand"}`}
                  aria-pressed={interests.includes(o)}
                >
                  {interests.includes(o) && <Check className="h-3.5 w-3.5" />}{" "}
                  {o}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label
              htmlFor="skills"
              className="mb-1.5 block text-sm font-medium text-plum"
            >
              Existing skills{" "}
              <span className="text-body/70">
                (comma-separated, optional)
              </span>
            </label>
            <input
              id="skills"
              name="skills"
              defaultValue={(initial?.skills ?? []).join(", ")}
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm"
              placeholder="HTML, Excel, customer service"
            />
          </div>
          <div>
            <label
              htmlFor="learning_style"
              className="mb-1.5 block text-sm font-medium text-plum"
            >
              How do you like to learn?
            </label>
            <select
              id="learning_style"
              name="learning_style"
              defaultValue={initial?.learning_style ?? ""}
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm"
            >
              <option value="">Select…</option>
              {STYLE_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Step 3 — Pathway */}
        <div className={step === 2 ? "" : "hidden"}>
          <p className="mb-3 text-sm font-medium text-plum">
            Choose a career pathway to start with — you can change it any
            time.
          </p>
          <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {pathways.map((p) => (
              <label
                key={p.id}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-4 has-[:checked]:border-brand has-[:checked]:bg-brand-light/50"
              >
                <input
                  type="radio"
                  name="pathway_id"
                  value={p.id}
                  defaultChecked={initial?.pathway_id === p.id}
                  className="mt-1 accent-[#7047EB]"
                />
                <span>
                  <span className="block font-semibold text-plum">
                    {p.title}
                  </span>
                  <span className="block text-sm text-body">{p.tagline}</span>
                  <span className="mt-1 inline-block rounded-full bg-pink-baby px-2 py-0.5 text-[11px] font-medium text-pink-rose">
                    {p.category}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Step 4 — Goals */}
        <div className={step === 3 ? "space-y-5" : "hidden"}>
          <div>
            <label
              htmlFor="career_goals"
              className="mb-1.5 block text-sm font-medium text-plum"
            >
              What do you want to achieve in the next 12 months?
            </label>
            <textarea
              id="career_goals"
              name="career_goals"
              rows={4}
              defaultValue={initial?.career_goals ?? ""}
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm"
              placeholder="e.g. Land my first junior developer role…"
            />
          </div>
          <div>
            <label
              htmlFor="weekly_hours"
              className="mb-1.5 block text-sm font-medium text-plum"
            >
              How many hours per week can you commit to learning?
            </label>
            <input
              id="weekly_hours"
              name="weekly_hours"
              type="number"
              min={0}
              max={80}
              defaultValue={initial?.weekly_hours ?? 5}
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-brand-light px-5 py-2.5 text-sm font-medium text-body hover:bg-brand-light disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        {step < steps.length - 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white shadow-soft hover:bg-brand-deep"
          >
            Continue <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <SubmitButton>Finish onboarding</SubmitButton>
        )}
      </div>
    </form>
  );
}
