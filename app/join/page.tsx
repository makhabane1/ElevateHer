import Link from "next/link";
import { signUp } from "@/app/auth/actions";
import { SubmitButton, FormMessage } from "@/components/form-controls";
import { Sparkles, Users, ShieldCheck } from "lucide-react";

export default async function JoinPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <div className="min-h-screen bg-soft-gradient px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-gradient text-white font-display font-bold text-lg">
              E
            </span>
            <span className="font-display text-xl font-bold text-plum">
              Elevate<span className="text-pink-rose">Her</span>
            </span>
          </Link>
          <h1 className="mt-6 text-3xl font-bold">Join ElevateHer</h1>
          <p className="mt-2 text-body">
            Her ambition deserves a platform. Start your technology journey
            today — free.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="space-y-4">
            {[
              {
                icon: Sparkles,
                title: "Personalised learning",
                text: "Courses, challenges and roadmaps matched to your goals and availability.",
              },
              {
                icon: Users,
                title: "Real mentorship",
                text: "Get matched with experienced women in tech for 1-on-1 guidance.",
              },
              {
                icon: ShieldCheck,
                title: "Private & safe",
                text: "Your documents, applications and notes are yours alone — protected by the database.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="flex gap-4 rounded-2xl border border-line bg-white/70 p-5"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-light text-brand">
                  <f.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-plum">{f.title}</h3>
                  <p className="text-sm text-body">{f.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-line bg-white p-8 shadow-soft">
            <form action={signUp} className="space-y-4">
              <FormMessage error={error ?? undefined} />
              <div>
                <label
                  htmlFor="full_name"
                  className="block text-sm font-medium text-plum mb-1.5"
                >
                  Full name
                </label>
                <input
                  id="full_name"
                  name="full_name"
                  required
                  autoComplete="name"
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  placeholder="Naledi Mokoena"
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-plum mb-1.5"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-plum mb-1.5"
                >
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  placeholder="At least 8 characters"
                />
                <p className="mt-1 text-xs text-body/80">
                  Minimum 8 characters. Passwords are stored securely by
                  Supabase — never in plaintext.
                </p>
              </div>
              <fieldset>
                <legend className="mb-1.5 block text-sm font-medium text-plum">
                  I am joining as a…
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-light">
                    <input
                      type="radio"
                      name="role"
                      value="learner"
                      defaultChecked
                      className="accent-[#7047EB]"
                    />{" "}
                    Learner
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand-light">
                    <input
                      type="radio"
                      name="role"
                      value="mentor"
                      className="accent-[#7047EB]"
                    />{" "}
                    Mentor
                  </label>
                </div>
                <p className="mt-1.5 text-xs text-body/80">
                  Mentor accounts are reviewed by our team before appearing in
                  the directory.
                </p>
              </fieldset>
              <SubmitButton className="w-full">Create my account</SubmitButton>
            </form>
            <p className="mt-6 text-center text-sm text-body">
              Already have an account?{" "}
              <Link
                href="/signin"
                className="font-medium text-brand hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
