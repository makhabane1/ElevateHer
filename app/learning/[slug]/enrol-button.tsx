"use client";

import { useFormStatus } from "react-dom";
import { enrolInCourse } from "@/app/learning/actions";

function EnrolSubmit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-brand px-8 py-3 text-sm font-medium text-white shadow-soft hover:bg-brand-deep disabled:opacity-60"
    >
      {pending ? "Enrolling…" : "Enrol in this course"}
    </button>
  );
}

export function EnrolButton({
  courseId,
  slug,
}: {
  courseId: string;
  slug: string;
}) {
  return (
    <form action={enrolInCourse}>
      <input type="hidden" name="course_id" value={courseId} />
      <input type="hidden" name="slug" value={slug} />
      <EnrolSubmit />
    </form>
  );
}
