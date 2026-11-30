"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createSupabaseServerClient,
  getCurrentUser,
} from "@/lib/supabase-server";

export type MState = { error?: string; success?: string } | null;

async function notify(
  userId: string,
  title: string,
  body: string,
  link: string,
) {
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("notifications")
    .insert({ user_id: userId, title, body, link });
}

const profileSchema = z.object({
  headline: z
    .string()
    .trim()
    .min(5, "Add a short professional headline")
    .max(120),
  expertise: z.string().trim().min(2, "List your areas of expertise"),
  background: z
    .string()
    .trim()
    .min(20, "Tell learners a bit about your background (min 20 characters)")
    .max(2000),
  years_experience: z.coerce.number().min(0).max(50),
  company: z.string().trim().max(120).optional(),
  availability: z.string().trim().max(200).optional(),
});

export async function saveMentorProfile(
  _prev: MState,
  formData: FormData,
): Promise<MState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in." };
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const d = parsed.data;

  const supabase = await createSupabaseServerClient();
  const expertise = d.expertise
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const { error } = await supabase.from("mentor_profiles").upsert(
    {
      user_id: user.id,
      headline: d.headline,
      expertise,
      background: d.background,
      years_experience: d.years_experience,
      company: d.company || null,
      availability: d.availability || "",
    },
    { onConflict: "user_id" },
  );
  if (error) return { error: error.message };
  revalidatePath("/mentorship");
  return { success: "Mentor profile saved." };
}

export async function sendMentorshipRequest(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const mentorId = String(formData.get("mentor_id") ?? "");
  const message = String(formData.get("message") ?? "")
    .trim()
    .slice(0, 1000);
  if (!mentorId) return;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("mentorship_requests")
    .insert({ learner_id: user.id, mentor_id: mentorId, message });
  if (error) redirect(`/mentorship?error=${encodeURIComponent(error.message)}`);
  const { data: mp } = await supabase
    .from("mentor_profiles")
    .select("user_id")
    .eq("id", mentorId)
    .single();
  if (mp)
    await notify(
      mp.user_id,
      "New mentorship request",
      "A learner would like your mentorship.",
      "/mentorship",
    );
  revalidatePath("/mentorship");
}

export async function respondToRequest(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const requestId = String(formData.get("request_id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (!requestId || !["approved", "rejected"].includes(decision)) return;
  const supabase = await createSupabaseServerClient();

  // Authorisation: only the mentor who owns this request may respond
  const { data: req } = await supabase
    .from("mentorship_requests")
    .select("id, learner_id, mentor_id, mentor_profiles(user_id)")
    .eq("id", requestId)
    .single();
  if (
    !req ||
    !req.mentor_profiles ||
    (req.mentor_profiles as unknown as { user_id: string }).user_id !== user.id
  ) {
    redirect("/mentorship?error=not-authorised");
  }
  await supabase
    .from("mentorship_requests")
    .update({ status: decision })
    .eq("id", requestId);
  if (decision === "approved") {
    await notify(
      req!.learner_id,
      "Mentorship approved 🎉",
      "Your mentorship request was approved — schedule your first session!",
      "/mentorship",
    );
  }
  revalidatePath("/mentorship");
}

const sessionSchema = z.object({
  request_id: z.string().uuid(),
  title: z.string().trim().min(3).max(120),
  scheduled_at: z.string().min(10, "Pick a date and time"),
  meeting_url: z
    .string()
    .trim()
    .url("Enter a valid meeting URL (or leave blank)")
    .optional()
    .or(z.literal("")),
});

export async function scheduleSession(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const parsed = sessionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(
      `/mentorship?error=${encodeURIComponent(parsed.error.errors[0].message)}`,
    );
  const supabase = await createSupabaseServerClient();
  const { data: req } = await supabase
    .from("mentorship_requests")
    .select("id, learner_id, mentor_id, mentor_profiles(user_id)")
    .eq("id", parsed.data.request_id)
    .single();
  if (
    !req ||
    (req.mentor_profiles as unknown as { user_id: string })?.user_id !== user.id
  )
    redirect("/mentorship?error=not-authorised");
  const { error } = await supabase.from("mentorship_sessions").insert({
    request_id: req!.id,
    learner_id: req!.learner_id,
    mentor_id: req!.mentor_id,
    title: parsed.data.title,
    scheduled_at: parsed.data.scheduled_at,
    meeting_url: parsed.data.meeting_url || null,
  });
  if (error) redirect(`/mentorship?error=${encodeURIComponent(error.message)}`);
  await notify(
    req!.learner_id,
    "Session scheduled",
    `A mentorship session "${parsed.data.title}" has been scheduled.`,
    "/mentorship",
  );
  revalidatePath("/mentorship");
}

export async function saveSessionNotes(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const sessionId = String(formData.get("session_id") ?? "");
  const notes = String(formData.get("notes") ?? "").slice(0, 4000);
  const visibility =
    String(formData.get("notes_visibility") ?? "shared") === "private"
      ? "private"
      : "shared";
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("mentorship_sessions")
    .update({ notes, notes_visibility: visibility, status: "completed" })
    .eq("id", sessionId);
  revalidatePath("/mentorship");
}

export async function addGoal(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const requestId = String(formData.get("request_id") ?? "");
  const title = String(formData.get("title") ?? "")
    .trim()
    .slice(0, 200);
  if (!requestId || !title) return;
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("mentorship_goals")
    .insert({ request_id: requestId, title });
  revalidatePath("/mentorship");
}

export async function toggleGoal(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const goalId = String(formData.get("goal_id") ?? "");
  const isDone = String(formData.get("is_done")) === "true";
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("mentorship_goals")
    .update({ is_done: !isDone })
    .eq("id", goalId);
  revalidatePath("/mentorship");
}
