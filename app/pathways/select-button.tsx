"use client";

import { useFormStatus } from "react-dom";
import { selectPathway } from "./actions";

function Submit({ selected }: { selected: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${selected ? "bg-brand text-white" : "bg-brand-light text-brand-deep hover:bg-brand hover:text-white"}`}
    >
      {pending ? "Saving…" : selected ? "Selected ✓" : "Select pathway"}
    </button>
  );
}

export function SelectPathwayButton({
  pathwayId,
  selected,
}: {
  pathwayId: string;
  selected: boolean;
}) {
  return (
    <form action={selectPathway}>
      <input type="hidden" name="pathway_id" value={pathwayId} />
      <Submit selected={selected} />
    </form>
  );
}
