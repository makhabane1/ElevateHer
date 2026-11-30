"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, type ActionState } from "@/app/auth/actions";
import { SubmitButton, FormMessage } from "@/components/form-controls";

export default function ForgotPasswordPage() {
  const [state, action] = useActionState<ActionState, FormData>(
    requestPasswordReset,
    null,
  );
  return (
    <div className="flex min-h-screen items-center justify-center bg-soft-gradient px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 shadow-soft">
        <h1 className="text-2xl font-bold">Reset your password</h1>
        <p className="mt-1 mb-6 text-sm text-body">
          Enter your account email and we&apos;ll send you a reset link.
        </p>
        <form action={action} className="space-y-4">
          <FormMessage error={state?.error} success={state?.success} />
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
          <SubmitButton className="w-full">Send reset link</SubmitButton>
        </form>
        <p className="mt-6 text-center text-sm text-body">
          <Link
            href="/signin"
            className="font-medium text-brand hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
