"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Plus, X } from "lucide-react";

function Btn() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-brand px-4 py-2 text-sm text-white hover:bg-brand-deep disabled:opacity-60"
    >
      {pending ? "Saving…" : "Add project"}
    </button>
  );
}

export function ProjectForm() {
  const [open, setOpen] = useState(false);
  const input = "w-full rounded-xl border border-line px-3 py-2 text-sm";
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl bg-pink-blush px-4 py-2 text-sm font-medium text-plum hover:bg-pink-rose hover:text-white"
      >
        <Plus className="h-4 w-4" /> Add project
      </button>
    );
  }
  return (
    <form
      action="/portfolio/project"
      method="post"
      className="space-y-2 rounded-xl border border-line bg-white p-5"
    >
      <input
        name="title"
        required
        maxLength={140}
        placeholder="Project title"
        className={input}
      />
      <textarea
        name="description"
        rows={4}
        required
        minLength={10}
        maxLength={4000}
        placeholder="What does it do? What did you learn? What problem does it solve?"
        className={input}
      />
      <input
        name="technologies"
        maxLength={300}
        placeholder="Technologies (comma-separated)"
        className={input}
      />
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          name="github_url"
          type="url"
          placeholder="GitHub URL (optional)"
          className={input}
        />
        <input
          name="live_url"
          type="url"
          placeholder="Live demo URL (optional)"
          className={input}
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-body">
        <input
          type="checkbox"
          name="is_public"
          defaultChecked
          className="accent-[#7047EB]"
        />{" "}
        Visible on my public portfolio
      </label>
      <div className="flex gap-2">
        <Btn />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-xl border border-line px-4 py-2 text-sm text-body"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
