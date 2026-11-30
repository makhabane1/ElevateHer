"use server";

import { revalidatePath } from "next/cache";
import {
  createSupabaseServerClient,
  getCurrentUser,
} from "@/lib/supabase-server";

export async function selectPathway(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;
  const pathwayId = String(formData.get("pathway_id") ?? "");
  if (!pathwayId) return;
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("learner_preferences")
    .upsert(
      { user_id: user.id, pathway_id: pathwayId },
      { onConflict: "user_id" },
    );
  await supabase.from("learning_activity").insert({
    user_id: user.id,
    kind: "pathway",
    detail: "Selected a career pathway",
  });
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
        { onConflict: "user_id,achievement_id", ignoreDuplicates: true },
      );
  }
  revalidatePath("/pathways");
  revalidatePath("/dashboard");
}
