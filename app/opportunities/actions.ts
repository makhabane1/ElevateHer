"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createSupabaseServerClient,
  getCurrentUser,
} from "@/lib/supabase-server";

export async function toggleSaveOpportunity(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const opportunityId = String(formData.get("opportunity_id") ?? "");
  if (!opportunityId) return;
  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("saved_opportunities")
    .select("id")
    .eq("user_id", user.id)
    .eq("opportunity_id", opportunityId)
    .maybeSingle();
  if (existing)
    await supabase.from("saved_opportunities").delete().eq("id", existing.id);
  else
    await supabase
      .from("saved_opportunities")
      .insert({ user_id: user.id, opportunity_id: opportunityId });
  revalidatePath("/opportunities");
}

export async function trackFromOpportunity(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const opportunityId = String(formData.get("opportunity_id") ?? "");
  if (!opportunityId) return;
  const supabase = await createSupabaseServerClient();
  const { data: opp } = await supabase
    .from("opportunities")
    .select("title, organisation")
    .eq("id", opportunityId)
    .single();
  if (!opp) return;
  const { error } = await supabase.from("job_applications").insert({
    user_id: user.id,
    opportunity_id: opportunityId,
    title: opp.title,
    organisation: opp.organisation,
    status: "applied",
    applied_at: new Date().toISOString(),
  });
  if (error)
    redirect(`/opportunities?error=${encodeURIComponent(error.message)}`);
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
  redirect("/career-centre");
}
