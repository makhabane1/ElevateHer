"use client";

import { useActionState } from "react";
import Link from "next/link";
import { updatePassword, type ActionState } from "@/app/auth/actions";
import { SubmitButton, FormMessage } from "@/components/form-controls";

export default function ResetPage() {
  const [state, action] = useActionState<ActionState, FormData>(
    updatePassword,
    null,
  );
  return (
    <div className="flex min-h-screen items-center justify-center bg-soft-gradient px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 shadow-soft">
        <h1 className="text-2xl font-bold">Choose a new password</h1>
        <p className="mt-1 mb-6 text-sm text-body">
          Enter a new password for your account.
        </p>
        <form action={action} className="space-y-4">
          <FormMessage error={state?.error} success={state?.success} />
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-plum mb-1.5"
            >
              New password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <SubmitButton className="w-full">Update password</SubmitButton>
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
