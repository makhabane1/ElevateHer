"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createSupabaseServerClient,
  getCurrentUser,
} from "@/lib/supabase-server";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const supabase = await createSupabaseServerClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (!profile || profile.role !== "admin") redirect("/dashboard");
  return { user, supabase };
}

// ---- Mentor applications ----
export async function reviewMentorApplication(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (!id || !["approved", "rejected"].includes(decision)) return;
  const { data: app } = await supabase
    .from("mentor_applications")
    .select("user_id")
    .eq("id", id)
    .single();
  await supabase
    .from("mentor_applications")
    .update({ status: decision, review_notes: `Reviewed by admin` })
    .eq("id", id);
  if (decision === "approved" && app) {
    await supabase
      .from("profiles")
      .update({ role: "mentor" })
      .eq("id", app.user_id);
    await supabase
      .from("mentor_profiles")
      .upsert(
        { user_id: app.user_id, is_approved: true },
        { onConflict: "user_id" },
      );
  }
  if (app) {
    await supabase.from("notifications").insert({
      user_id: app.user_id,
      title:
        decision === "approved"
          ? "Mentor application approved 🎉"
          : "Mentor application update",
      body:
        decision === "approved"
          ? "Your mentor profile is now live in the directory."
          : "Unfortunately your mentor application was not approved this time.",
      link: "/mentorship",
    });
  }
  revalidatePath("/admin/mentors");
}

// ---- Users ----
export async function setUserRole(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "");
  if (!id || !["learner", "mentor", "admin"].includes(role)) return;
  const { error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", id);
  if (error)
    redirect(`/admin/users?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/users");
}

// ---- Courses ----
const courseSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(20).max(4000),
  category: z.string().trim().min(2),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  estimated_hours: z.coerce.number().min(0).max(1000).optional(),
});

export async function createCourse(formData: FormData) {
  const { user, supabase } = await requireAdmin();
  const parsed = courseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(
      `/admin/courses?error=${encodeURIComponent(parsed.error.errors[0].message)}`,
    );
  const slug =
    parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 80) || `course-${Date.now()}`;
  const { error } = await supabase.from("courses").insert({
    ...parsed.data,
    slug: `${slug}-${Date.now().toString(36).slice(-4)}`,
    created_by: user.id,
    is_published: false,
  });
  if (error)
    redirect(`/admin/courses?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/courses");
}

export async function toggleCoursePublished(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const isPublished = String(formData.get("is_published")) === "true";
  await supabase
    .from("courses")
    .update({ is_published: !isPublished })
    .eq("id", id);
  revalidatePath("/admin/courses");
}

export async function addModule(formData: FormData) {
  const { supabase } = await requireAdmin();
  const courseId = String(formData.get("course_id") ?? "");
  const title = String(formData.get("title") ?? "")
    .trim()
    .slice(0, 160);
  if (!courseId || !title) return;
  const { count } = await supabase
    .from("course_modules")
    .select("id", { count: "exact", head: true })
    .eq("course_id", courseId);
  await supabase
    .from("course_modules")
    .insert({ course_id: courseId, title, position: count ?? 0 });
  revalidatePath("/admin/courses");
}

export async function addLesson(formData: FormData) {
  const { supabase } = await requireAdmin();
  const moduleId = String(formData.get("module_id") ?? "");
  const courseId = String(formData.get("course_id") ?? "");
  const title = String(formData.get("title") ?? "")
    .trim()
    .slice(0, 200);
  const content = String(formData.get("content") ?? "")
    .trim()
    .slice(0, 20000);
  const videoUrl = String(formData.get("video_url") ?? "").trim() || null;
  if (!moduleId || !courseId || !title || content.length < 10)
    redirect("/admin/courses?error=Lesson+needs+a+title+and+content");
  const { count } = await supabase
    .from("lessons")
    .select("id", { count: "exact", head: true })
    .eq("module_id", moduleId);
  await supabase.from("lessons").insert({
    module_id: moduleId,
    course_id: courseId,
    title,
    content,
    video_url: videoUrl,
    position: count ?? 0,
  });
  revalidatePath("/admin/courses");
}

// ---- Opportunities ----
const oppSchema = z.object({
  title: z.string().trim().min(3).max(160),
  organisation: z.string().trim().min(2).max(160),
  description: z.string().trim().min(20).max(4000),
  requirements: z.string().trim().max(3000).optional().or(z.literal("")),
  opportunity_type: z.string().trim().min(2),
  location: z.string().trim().max(120).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  work_mode: z.enum(["remote", "hybrid", "on-site"]),
  experience_level: z.string().trim().max(60).optional().or(z.literal("")),
  technology_category: z.string().trim().max(80).optional().or(z.literal("")),
  closing_date: z.string().optional().or(z.literal("")),
  application_url: z.string().trim().url("Application URL must be a valid URL"),
  source: z.string().trim().max(120).optional().or(z.literal("")),
});

export async function createOpportunity(formData: FormData) {
  const { user, supabase } = await requireAdmin();
  const parsed = oppSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(
      `/admin/opportunities?error=${encodeURIComponent(parsed.error.errors[0].message)}`,
    );
  const d = parsed.data;
  const { error } = await supabase.from("opportunities").insert({
    ...d,
    requirements: d.requirements || null,
    location: d.location || null,
    country: d.country || null,
    experience_level: d.experience_level || null,
    technology_category: d.technology_category || null,
    closing_date: d.closing_date || null,
    source: d.source || "Admin",
  });
  if (error)
    redirect(`/admin/opportunities?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/opportunities");
  revalidatePath("/opportunities");
}

export async function toggleOpportunityPublished(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const isPublished = String(formData.get("is_published")) === "true";
  await supabase
    .from("opportunities")
    .update({ is_published: !isPublished })
    .eq("id", id);
  revalidatePath("/admin/opportunities");
}

export async function deleteOpportunity(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  await supabase.from("opportunities").delete().eq("id", id);
  revalidatePath("/admin/opportunities");
}

// ---- Moderation ----
export async function moderatePost(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  if (action === "hide")
    await supabase
      .from("community_posts")
      .update({ is_visible: false })
      .eq("id", id);
  else if (action === "restore")
    await supabase
      .from("community_posts")
      .update({ is_visible: true })
      .eq("id", id);
  else if (action === "delete")
    await supabase.from("community_posts").delete().eq("id", id);
  revalidatePath("/admin/community");
}

export async function resolveReport(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "resolved");
  if (!["resolved", "dismissed"].includes(status)) return;
  await supabase.from("content_reports").update({ status }).eq("id", id);
  revalidatePath("/admin/community");
}
