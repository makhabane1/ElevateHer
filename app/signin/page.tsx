import Link from "next/link";
import { signIn } from "@/app/auth/actions";
import { SubmitButton, FormMessage } from "@/components/form-controls";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error: qpError } = await searchParams;
  return (
    <div className="flex min-h-screen items-center justify-center bg-soft-gradient px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-gradient text-white font-display font-bold text-lg">
              E
            </span>
            <span className="font-display text-xl font-bold text-plum">
              Elevate<span className="text-pink-rose">Her</span>
            </span>
          </Link>
          <h1 className="mt-6 text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm text-body">
            Sign in to continue your journey.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-8 shadow-soft">
          <form action={signIn} className="space-y-4">
            <FormMessage
              error={
                qpError === "not-configured"
                  ? "Supabase is not configured yet. Copy .env.example to .env.local, add your Supabase credentials, and restart the dev server."
                  : qpError === "profile"
                    ? "Your account is signed in, but its profile is missing. Please contact support to restore your account profile."
                    : qpError === "invalid"
                      ? "We couldn’t sign you in. Check your email and password, then try again."
                      : undefined
              }
            />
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
                autoComplete="current-password"
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                placeholder="••••••••"
              />
            </div>
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-sm text-brand hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <SubmitButton className="w-full">Sign in</SubmitButton>
          </form>
          <p className="mt-6 text-center text-sm text-body">
            New to ElevateHer?{" "}
            <Link
              href="/join"
              className="font-medium text-brand hover:underline"
            >
              Join ElevateHer
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
