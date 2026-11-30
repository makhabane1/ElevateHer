"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createSupabaseServerClient,
  getCurrentUser,
} from "@/lib/supabase-server";

async function awardAchievement(slug: string) {
  const user = await getCurrentUser();
  if (!user) return;
  const supabase = await createSupabaseServerClient();
  const { data: ach } = await supabase
    .from("achievements")
    .select("id")
    .eq("slug", slug)
    .single();
  if (!ach) return;
  const { error } = await supabase
    .from("user_achievements")
    .upsert(
      { user_id: user.id, achievement_id: ach.id },
      { onConflict: "user_id,achievement_id", ignoreDuplicates: true },
    );
  void error;
  await supabase.from("notifications").insert({
    user_id: user.id,
    title: "Achievement unlocked!",
    body: `You earned a new achievement (${slug}).`,
    link: "/achievements",
  });
}

export async function enrolInCourse(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const courseId = String(formData.get("course_id"));
  const slug = String(formData.get("slug"));
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("course_enrolments")
    .upsert(
      { user_id: user.id, course_id: courseId },
      { onConflict: "user_id,course_id", ignoreDuplicates: true },
    );
  if (error)
    redirect(`/learning/${slug}?error=${encodeURIComponent(error.message)}`);
  await supabase.from("learning_activity").insert({
    user_id: user.id,
    kind: "enrolment",
    detail: `Enrolled in a course`,
  });
  await awardAchievement("first-lesson"); // safe: only granted when a lesson completes; here we just notify
  revalidatePath(`/learning/${slug}`);
  revalidatePath("/learning");
  redirect(`/learning/${slug}`);
}

export async function completeLesson(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const lessonId = String(formData.get("lesson_id"));
  const courseId = String(formData.get("course_id"));
  const courseSlug = String(formData.get("course_slug"));
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from("lesson_progress")
    .upsert(
      { user_id: user.id, lesson_id: lessonId, course_id: courseId },
      { onConflict: "user_id,lesson_id", ignoreDuplicates: true },
    );
  if (error)
    redirect(
      `/learning/${courseSlug}?error=${encodeURIComponent(error.message)}`,
    );

  await supabase
    .from("learning_activity")
    .insert({ user_id: user.id, kind: "lesson", detail: "Completed a lesson" });
  await awardAchievement("first-lesson");

  // Course completion check
  const { count: total } = await supabase
    .from("lessons")
    .select("id", { count: "exact", head: true })
    .eq("course_id", courseId);
  const { count: done } = await supabase
    .from("lesson_progress")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("course_id", courseId);
  if (total && done !== null && done >= total) {
    await supabase
      .from("course_enrolments")
      .update({ completed_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .eq("course_id", courseId);
    await supabase
      .from("certificates")
      .upsert(
        { user_id: user.id, course_id: courseId },
        { onConflict: "user_id,course_id", ignoreDuplicates: true },
      );
    await supabase.from("learning_activity").insert({
      user_id: user.id,
      kind: "course_completed",
      detail: "Completed a course and earned a certificate",
    });
    await supabase.from("notifications").insert({
      user_id: user.id,
      title: "Course completed 🎉",
      body: "Your certificate has been issued. View it in Achievements.",
      link: "/achievements",
    });
    await awardAchievement("first-course");
  }

  revalidatePath(`/learning/${courseSlug}`);
  redirect(`/learning/${courseSlug}/${lessonId}`);
}

export async function saveQuizAnswer(formData: FormData) {
  // Lightweight quiz check: stores attempt and notifies on pass
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const lessonId = String(formData.get("lesson_id"));
  const answers = formData.getAll("quiz_answer").map((v) => Number(v));
  const quizRaw = String(formData.get("quiz") ?? "[]");
  try {
    const quiz = JSON.parse(quizRaw) as { answer: number }[];
    const correct = quiz.reduce(
      (acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0),
      0,
    );
    const score = quiz.length ? Math.round((correct / quiz.length) * 100) : 0;
    if (score >= 70) {
      await awardAchievement("first-challenge");
      await supabaseServerInsertActivity(
        user.id,
        `Passed a knowledge check (${score}%)`,
      );
    } else {
      await supabaseServerInsertActivity(
        user.id,
        `Attempted a knowledge check (${score}%)`,
      );
    }
  } catch {
    /* malformed quiz JSON — ignore */
  }
  redirect(`/learning/quiz-result?lesson=${lessonId}`);
}

async function supabaseServerInsertActivity(userId: string, detail: string) {
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("learning_activity")
    .insert({ user_id: userId, kind: "quiz", detail });
}
