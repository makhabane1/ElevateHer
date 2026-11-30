"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { saveMentorProfile, type MState } from "./actions";
import { FormMessage } from "@/components/form-controls";
import { Plus, X, StickyNote } from "lucide-react";

function Btn({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "…" : children}
    </button>
  );
}

export function MentorProfileForm({
  initial,
}: {
  initial: {
    headline: string;
    expertise: string[];
    background: string;
    years_experience: number | null;
    company: string | null;
    availability: string;
  } | null;
}) {
  const [state, action] = useActionState<MState, FormData>(
    saveMentorProfile,
    null,
  );
  const [tags, setTags] = useState<string[]>(initial?.expertise ?? []);
  const [value, setValue] = useState("");

  const input =
    "w-full rounded-xl border border-line px-4 py-2.5 text-sm focus:border-brand focus:outline-none";
  return (
    <form action={action} className="space-y-4">
      <FormMessage error={state?.error} success={state?.success} />
      <input type="hidden" name="expertise" value={tags.join(",")} />
      <div>
        <label className="mb-1.5 block text-sm font-medium text-plum">
          Headline
        </label>
        <input
          name="headline"
          defaultValue={initial?.headline}
          required
          placeholder="Senior Backend Engineer at Acme"
          className={input}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-plum">
          Areas of expertise
        </label>
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-white p-2">
          {tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 rounded-full bg-brand-light px-2.5 py-1 text-xs text-brand-deep"
            >
              {t}
              <button
                type="button"
                onClick={() => setTags((x) => x.filter((y) => y !== t))}
                aria-label={`Remove ${t}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && value.trim()) {
                e.preventDefault();
                setTags((x) => [...x, value.trim()]);
                setValue("");
              }
            }}
            placeholder="Type and press Enter…"
            className="flex-1 bg-transparent px-2 py-1 text-sm outline-none"
            aria-label="Add expertise"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-plum">
            Years of experience
          </label>
          <input
            name="years_experience"
            type="number"
            min={0}
            max={50}
            defaultValue={initial?.years_experience ?? 3}
            required
            className={input}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-plum">
            Company <span className="text-body/70">(optional)</span>
          </label>
          <input
            name="company"
            defaultValue={initial?.company ?? ""}
            className={input}
          />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-plum">
          Professional background
        </label>
        <textarea
          name="background"
          rows={4}
          defaultValue={initial?.background}
          required
          className={input}
          placeholder="Your career story, what you can help with…"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-plum">
          Availability
        </label>
        <input
          name="availability"
          defaultValue={initial?.availability ?? ""}
          className={input}
          placeholder="Weekday evenings, 2 slots per week"
        />
      </div>
      <Btn className="rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-deep disabled:opacity-60">
        Save mentor profile
      </Btn>
    </form>
  );
}

export function RequestForm({ mentorId }: { mentorId: string }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-xl bg-brand-light px-4 py-2 text-sm font-medium text-brand-deep hover:bg-brand hover:text-white"
      >
        Request mentorship
      </button>
    );
  }
  return (
    <form action="/mentorship/request" method="post" className="space-y-2">
      <input type="hidden" name="mentor_id" value={mentorId} />
      <textarea
        name="message"
        rows={3}
        required
        maxLength={1000}
        placeholder="Introduce yourself and what you'd like help with…"
        className="w-full rounded-xl border border-line px-3 py-2 text-sm"
      />
      <div className="flex gap-2">
        <Btn className="rounded-xl bg-brand px-4 py-2 text-sm text-white hover:bg-brand-deep disabled:opacity-60">
          Send request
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

export function ScheduleForm({ requestId }: { requestId: string }) {
  const [open, setOpen] = useState(false);
  const input = "w-full rounded-xl border border-line px-3 py-2 text-sm";
  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-xl border border-line px-4 py-2 text-sm font-medium text-brand hover:bg-brand-light"
      >
        Schedule a session
      </button>
    );
  return (
    <form action="/mentorship/schedule" method="post" className="space-y-2">
      <input type="hidden" name="request_id" value={requestId} />
      <input
        name="title"
        required
        placeholder="Session title (e.g. Career roadmap review)"
        className={input}
      />
      <input
        name="scheduled_at"
        type="datetime-local"
        required
        className={input}
      />
      <input
        name="meeting_url"
        type="url"
        placeholder="Meeting link (optional)"
        className={input}
      />
      <div className="flex gap-2">
        <Btn className="rounded-xl bg-brand px-4 py-2 text-sm text-white disabled:opacity-60">
          Schedule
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

export function NotesForm({
  session,
}: {
  session: {
    id: string;
    notes: string | null;
    notes_visibility: string;
    status: string;
  };
}) {
  const [open, setOpen] = useState(false);
  const [visibility, setVisibility] = useState(
    session.notes_visibility === "private" ? "private" : "shared",
  );
  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-medium text-brand hover:bg-brand-light"
      >
        <StickyNote className="h-3.5 w-3.5" />{" "}
        {session.notes ? "Edit notes" : "Add notes"}
      </button>
    );
  return (
    <form action="/mentorship/notes" method="post" className="w-full space-y-2">
      <input type="hidden" name="session_id" value={session.id} />
      <textarea
        name="notes"
        rows={3}
        defaultValue={session.notes ?? ""}
        placeholder="Session notes…"
        className="w-full rounded-xl border border-line px-3 py-2 text-sm"
      />
      <div className="flex flex-wrap items-center gap-2">
        <select
          name="notes_visibility"
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
          className="rounded-xl border border-line px-3 py-2 text-xs"
          aria-label="Notes visibility"
        >
          <option value="shared">Visible to both mentor and learner</option>
          <option value="private">Private (mentor only)</option>
        </select>
        <Btn className="rounded-xl bg-brand px-4 py-2 text-xs text-white disabled:opacity-60">
          Save & mark completed
        </Btn>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-body hover:underline"
        >
          Close
        </button>
      </div>
      {visibility === "private" && (
        <p className="text-[11px] text-amber-700">
          Private notes are only readable by mentors and admins.
        </p>
      )}
    </form>
  );
}

export function GoalForm({ requestId }: { requestId: string }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
      >
        <Plus className="h-3 w-3" /> Add goal
      </button>
    );
  return (
    <form action="/mentorship/goal" method="post" className="mt-3 flex gap-2">
      <input type="hidden" name="request_id" value={requestId} />
      <input
        name="title"
        required
        maxLength={200}
        placeholder="e.g. Build portfolio project"
        className="flex-1 rounded-xl border border-line px-3 py-2 text-sm"
      />
      <Btn className="rounded-xl bg-brand px-3 py-2 text-xs text-white disabled:opacity-60">
        Add
      </Btn>
    </form>
  );
}
