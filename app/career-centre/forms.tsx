"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Plus } from "lucide-react";

function Btn({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "Saving…" : children}
    </button>
  );
}

export function DocumentForm({
  docs,
}: {
  docs: { id: string; kind: string; title: string }[];
}) {
  const [open, setOpen] = useState(false);
  const input = "w-full rounded-xl border border-line px-3 py-2 text-sm";
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-deep"
      >
        <Plus className="h-4 w-4" /> New document
      </button>
    );
  }
  return (
    <form
      action="/career-centre/doc"
      method="post"
      className="mt-4 space-y-2 rounded-xl border border-line p-4"
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <select name="kind" className={input} aria-label="Document type">
          <option value="cv">CV</option>
          <option value="cover_letter">Cover letter</option>
        </select>
        <input
          name="title"
          required
          maxLength={120}
          placeholder="Title (e.g. Frontend CV 2026)"
          className={input}
        />
      </div>
      <textarea
        name="content"
        rows={8}
        placeholder="Write or paste your document content…"
        className={input}
      />
      <div className="flex gap-2">
        <Btn className="rounded-xl bg-brand px-4 py-2 text-sm text-white disabled:opacity-60">
          Save
        </Btn>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-xl border border-line px-4 py-2 text-sm text-body"
        >
          Cancel
        </button>
      </div>
      <p className="text-[11px] text-body/70">
        Documents already in your library appear below — edit by creating a new
        version or delete and rewrite.
      </p>
      <input
        type="hidden"
        name="existing"
        value={docs.map((d) => d.id).join(",")}
      />
    </form>
  );
}

export function ApplicationForm() {
  const [open, setOpen] = useState(false);
  const input = "w-full rounded-xl border border-line px-3 py-2 text-sm";
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-pink-blush px-4 py-2 text-sm font-medium text-plum hover:bg-pink-rose hover:text-white"
      >
        <Plus className="h-4 w-4" /> Track an application
      </button>
    );
  }
  return (
    <form
      action="/career-centre/app"
      method="post"
      className="mt-4 grid gap-2 rounded-xl border border-line p-4 sm:grid-cols-2"
    >
      <input
        name="title"
        required
        maxLength={160}
        placeholder="Role title"
        className={input}
      />
      <input
        name="organisation"
        required
        maxLength={160}
        placeholder="Organisation"
        className={input}
      />
      <select
        name="status"
        defaultValue="saved"
        className={input}
        aria-label="Status"
      >
        {[
          "saved",
          "applied",
          "interviewing",
          "offer",
          "rejected",
          "closed",
        ].map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <input
        name="notes"
        maxLength={300}
        placeholder="Notes (optional)"
        className={input}
      />
      <div className="flex gap-2 sm:col-span-2">
        <Btn className="rounded-xl bg-brand px-4 py-2 text-sm text-white disabled:opacity-60">
          Add
        </Btn>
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
