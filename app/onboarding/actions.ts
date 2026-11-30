"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createSupabaseServerClient,
  getCurrentUser,
} from "@/lib/supabase-server";

export type FormState = { error?: string; success?: string } | null;

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your name"),
  headline: z.string().trim().max(120).optional(),
  country: z.string().trim().max(80).optional(),
  location: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(1000).optional(),
});

export async function updateProfile(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You must be signed in." };
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.errors[0].message };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({ ...parsed.data, headline: parsed.data.headline || null })
    .eq("id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/settings");
  return { success: "Profile updated." };
}

const onboardingSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your name"),
  education_status: z.string().optional(),
  experience_level: z.string().optional(),
  learning_style: z.string().optional(),
  career_goals: z.string().trim().max(600).optional(),
  weekly_hours: z.coerce.number().min(0).max(80).optional(),
  interests: z.string().optional(),
  skills: z.string().optional(),
  pathway_id: z.string().uuid().optional().or(z.literal("")),
  country: z.string().optional(),
  location: z.string().optional(),
});

export async function completeOnboarding(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You must be signed in." };
  const parsed = onboardingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const d = parsed.data;

  const interests = (d.interests ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const skills = (d.skills ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const supabase = await createSupabaseServerClient();
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: d.full_name,
      country: d.country || null,
      location: d.location || null,
      onboarding_completed: true,
    })
    .eq("id", user.id);
  if (profileError) return { error: profileError.message };

  const { error: prefError } = await supabase
    .from("learner_preferences")
    .upsert(
      {
        user_id: user.id,
        education_status: d.education_status || null,
        experience_level: d.experience_level || null,
        learning_style: d.learning_style || null,
        career_goals: d.career_goals || null,
        weekly_hours: d.weekly_hours ?? null,
        interests,
        skills,
        pathway_id: d.pathway_id ? d.pathway_id : null,
      },
      { onConflict: "user_id" },
    );
  if (prefError) return { error: prefError.message };

  await supabase.from("learning_activity").insert({
    user_id: user.id,
    kind: "onboarding",
    detail: "Completed onboarding",
  });
  await supabase
    .from("user_achievements")
    .select("id")
    .eq("user_id", user.id)
    .then(async ({ data: existing }) => {
      if (d.pathway_id && !existing?.length) {
        const { data: ach } = await supabase
          .from("achievements")
          .select("id")
          .eq("slug", "pathway-selected")
          .single();
        if (ach) {
          await supabase
            .from("user_achievements")
            .upsert(
              { user_id: user.id, achievement_id: ach.id },
              { onConflict: "user_id,achievement_id" },
            );
        }
      }
    });

  revalidatePath("/dashboard");
  return { success: "done" };
}

export async function markNotificationsRead() {
  const user = await getCurrentUser();
  if (!user) return;
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);
  revalidatePath("/notifications");
}
