"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createSupabaseServerClient,
  getCurrentUser,
} from "@/lib/supabase-server";

const projectSchema = z.object({
  title: z.string().trim().min(2, "Give your project a title").max(140),
  description: z
    .string()
    .trim()
    .min(10, "Describe your project (at least 10 characters)")
    .max(4000),
  technologies: z.string().trim().max(300).optional().or(z.literal("")),
  github_url: z
    .string()
    .trim()
    .url("Enter a valid GitHub URL")
    .optional()
    .or(z.literal("")),
  live_url: z
    .string()
    .trim()
    .url("Enter a valid URL")
    .optional()
    .or(z.literal("")),
  is_public: z.string().optional(),
});

export async function saveProject(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(
      `/portfolio?error=${encodeURIComponent(parsed.error.errors[0].message)}`,
    );
  const d = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("portfolio_projects").insert({
    user_id: user.id,
    title: d.title,
    description: d.description,
    technologies: (d.technologies ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    github_url: d.github_url || null,
    live_url: d.live_url || null,
    is_public: d.is_public === "on",
  });
  if (error) redirect(`/portfolio?error=${encodeURIComponent(error.message)}`);
  await supabase.from("learning_activity").insert({
    user_id: user.id,
    kind: "portfolio",
    detail: "Published a portfolio project",
  });
  const { data: ach } = await supabase
    .from("achievements")
    .select("id")
    .eq("slug", "first-project")
    .single();
  if (ach)
    await supabase
      .from("user_achievements")
      .upsert(
        { user_id: user.id, achievement_id: ach.id },
        { onConflict: "user_id,achievement_id", ignoreDuplicates: true },
      );
  revalidatePath("/portfolio");
  redirect("/portfolio");
}

export async function deleteProject(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const id = String(formData.get("id") ?? "");
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("portfolio_projects")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  revalidatePath("/portfolio");
}

export async function toggleProjectVisibility(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const id = String(formData.get("id") ?? "");
  const isPublic = String(formData.get("is_public")) === "true";
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("portfolio_projects")
    .update({ is_public: !isPublic })
    .eq("id", id)
    .eq("user_id", user.id);
  revalidatePath("/portfolio");
}
