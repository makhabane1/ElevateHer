"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createSupabaseServerClient,
  getCurrentUser,
} from "@/lib/supabase-server";

const docSchema = z.object({
  kind: z.enum(["cv", "cover_letter"]),
  title: z.string().trim().min(2, "Give this document a title").max(120),
  content: z.string().trim().max(20000),
  id: z.string().uuid().optional().or(z.literal("")),
});

export async function saveDocument(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const parsed = docSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(
      `/career-centre?error=${encodeURIComponent(parsed.error.errors[0].message)}`,
    );
  const supabase = await createSupabaseServerClient();
  const { id, kind, title, content } = parsed.data;
  const { error } = id
    ? await supabase
        .from("cv_documents")
        .update({ title, content, updated_at: new Date().toISOString() })
        .eq("id", id)
        .eq("user_id", user.id)
    : await supabase
        .from("cv_documents")
        .insert({ user_id: user.id, kind, title, content });
  if (error)
    redirect(`/career-centre?error=${encodeURIComponent(error.message)}`);
  const { data: ach } = await supabase
    .from("achievements")
    .select("id")
    .eq("slug", "cv-ready")
    .single();
  if (ach && kind === "cv")
    await supabase
      .from("user_achievements")
      .upsert(
        { user_id: user.id, achievement_id: ach.id },
        { onConflict: "user_id,achievement_id", ignoreDuplicates: true },
      );
  revalidatePath("/career-centre");
  redirect("/career-centre");
}

export async function deleteDocument(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const id = String(formData.get("id") ?? "");
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("cv_documents")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  revalidatePath("/career-centre");
}

export async function saveInterviewAnswer(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const question = String(formData.get("question") ?? "").slice(0, 500);
  const answer = String(formData.get("answer") ?? "").slice(0, 5000);
  if (!question) return;
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("interview_answers")
    .upsert(
      { user_id: user.id, question, answer },
      { onConflict: "user_id,question" },
    );
  revalidatePath("/career-centre");
}

export async function trackApplication(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "saved");
  if (id) {
    await supabase
      .from("job_applications")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id);
  } else {
    const title = String(formData.get("title") ?? "")
      .trim()
      .slice(0, 160);
    const organisation = String(formData.get("organisation") ?? "")
      .trim()
      .slice(0, 160);
    const opportunityId = String(formData.get("opportunity_id") ?? "") || null;
    if (!title || !organisation)
      redirect("/career-centre?error=Title+and+organisation+are+required");
    const { error } = await supabase.from("job_applications").insert({
      user_id: user.id,
      title,
      organisation,
      opportunity_id: opportunityId,
      status,
      applied_at: status === "applied" ? new Date().toISOString() : null,
    });
    if (error)
      redirect(`/career-centre?error=${encodeURIComponent(error.message)}`);
    const { data: ach } = await supabase
      .from("achievements")
      .select("id")
      .eq("slug", "first-opportunity")
      .single();
    if (ach)
      await supabase
        .from("user_achievements")
        .upsert(
          { user_id: user.id, achievement_id: ach.id },
          { onConflict: "user_id,achievement_id", ignoreDuplicates: true },
        );
  }
  revalidatePath("/career-centre");
  redirect("/career-centre");
}

export async function removeApplication(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const id = String(formData.get("id") ?? "");
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("job_applications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  revalidatePath("/career-centre");
}
