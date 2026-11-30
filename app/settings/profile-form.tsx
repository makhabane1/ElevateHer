"use client";

import { useActionState } from "react";
import { updateProfile, type FormState } from "@/app/onboarding/actions";
import { SubmitButton, FormMessage } from "@/components/form-controls";

export function ProfileForm({
  initial,
}: {
  initial: {
    full_name: string;
    headline: string | null;
    country: string | null;
    location: string | null;
    bio: string | null;
  };
}) {
  const [state, action] = useActionState<FormState, FormData>(
    updateProfile,
    null,
  );
  const input =
    "w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none";
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state?.error} success={state?.success} />
      <div>
        <label
          htmlFor="full_name"
          className="mb-1.5 block text-sm font-medium text-plum"
        >
          Full name
        </label>
        <input
          id="full_name"
          name="full_name"
          defaultValue={initial.full_name}
          required
          className={input}
        />
      </div>
      <div>
        <label
          htmlFor="headline"
          className="mb-1.5 block text-sm font-medium text-plum"
        >
          Headline
        </label>
        <input
          id="headline"
          name="headline"
          defaultValue={initial.headline ?? ""}
          placeholder="Aspiring frontend developer"
          className={input}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="country"
            className="mb-1.5 block text-sm font-medium text-plum"
          >
            Country
          </label>
          <input
            id="country"
            name="country"
            defaultValue={initial.country ?? ""}
            className={input}
          />
        </div>
        <div>
          <label
            htmlFor="location"
            className="mb-1.5 block text-sm font-medium text-plum"
          >
            City
          </label>
          <input
            id="location"
            name="location"
            defaultValue={initial.location ?? ""}
            className={input}
          />
        </div>
      </div>
      <div>
        <label
          htmlFor="bio"
          className="mb-1.5 block text-sm font-medium text-plum"
        >
          Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          maxLength={1000}
          defaultValue={initial.bio ?? ""}
          className={input}
        />
      </div>
      <SubmitButton>Save profile</SubmitButton>
    </form>
  );
}
