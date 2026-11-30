"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createSupabaseServerClient,
  getCurrentUser,
} from "@/lib/supabase-server";

const postSchema = z.object({
  title: z.string().trim().max(120).optional().or(z.literal("")),
  content: z
    .string()
    .trim()
    .min(10, "Posts need at least 10 characters")
    .max(4000),
  group_id: z.string().uuid().optional().or(z.literal("")),
  category: z.string().trim().max(60).optional().or(z.literal("")),
});

export async function createPost(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const parsed = postSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(
      `/community?error=${encodeURIComponent(parsed.error.errors[0].message)}`,
    );
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("community_posts").insert({
    author_id: user.id,
    title: parsed.data.title || null,
    content: parsed.data.content,
    group_id: parsed.data.group_id || null,
    category: parsed.data.category || null,
  });
  if (error) redirect(`/community?error=${encodeURIComponent(error.message)}`);
  await supabase.from("learning_activity").insert({
    user_id: user.id,
    kind: "community",
    detail: "Posted in the community",
  });
  const { data: ach } = await supabase
    .from("achievements")
    .select("id")
    .eq("slug", "community-voice")
    .single();
  if (ach)
    await supabase
      .from("user_achievements")
      .upsert(
        { user_id: user.id, achievement_id: ach.id },
        { onConflict: "user_id,achievement_id", ignoreDuplicates: true },
      );
  revalidatePath("/community");
  redirect("/community");
}

export async function editPost(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const postId = String(formData.get("post_id") ?? "");
  const content = String(formData.get("content") ?? "")
    .trim()
    .slice(0, 4000);
  if (!postId || content.length < 10)
    redirect("/community?error=Post+too+short");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("community_posts")
    .update({ content, updated_at: new Date().toISOString() })
    .eq("id", postId)
    .eq("author_id", user.id);
  if (error) redirect(`/community?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/community");
}

export async function deletePost(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const postId = String(formData.get("post_id") ?? "");
  const supabase = await createSupabaseServerClient();
  await supabase
    .from("community_posts")
    .delete()
    .eq("id", postId)
    .eq("author_id", user.id);
  revalidatePath("/community");
}

export async function addComment(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const postId = String(formData.get("post_id") ?? "");
  const content = String(formData.get("content") ?? "")
    .trim()
    .slice(0, 2000);
  const parentId = String(formData.get("parent_id") ?? "") || null;
  if (!postId || content.length < 2) return;
  const supabase = await createSupabaseServerClient();
  await supabase.from("community_comments").insert({
    post_id: postId,
    author_id: user.id,
    content,
    parent_id: parentId,
  });
  await supabase.from("learning_activity").insert({
    user_id: user.id,
    kind: "community",
    detail: "Commented in the community",
  });
  const { data: ach } = await supabase
    .from("achievements")
    .select("id")
    .eq("slug", "helpful-comment")
    .single();
  if (ach)
    await supabase
      .from("user_achievements")
      .upsert(
        { user_id: user.id, achievement_id: ach.id },
        { onConflict: "user_id,achievement_id", ignoreDuplicates: true },
      );
  revalidatePath("/community");
}

export async function reactToPost(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const postId = String(formData.get("post_id") ?? "");
  const kind = String(formData.get("kind") ?? "heart");
  if (!postId) return;
  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("post_reactions")
    .select("id")
    .eq("post_id", postId)
    .eq("user_id", user.id)
    .eq("kind", kind)
    .maybeSingle();
  if (existing)
    await supabase.from("post_reactions").delete().eq("id", existing.id);
  else
    await supabase
      .from("post_reactions")
      .insert({ post_id: postId, user_id: user.id, kind });
  revalidatePath("/community");
}

export async function reportContent(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const postId = String(formData.get("post_id") ?? "") || null;
  const commentId = String(formData.get("comment_id") ?? "") || null;
  const reason = String(formData.get("reason") ?? "")
    .trim()
    .slice(0, 500);
  if (!reason) redirect("/community?error=Please+provide+a+reason");
  const supabase = await createSupabaseServerClient();
  await supabase.from("content_reports").insert({
    reporter_id: user.id,
    post_id: postId,
    comment_id: commentId,
    reason,
  });
  redirect("/community?success=Report+submitted+for+moderation");
}

export async function joinGroup(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const groupId = String(formData.get("group_id") ?? "");
  if (!groupId) return;
  const supabase = await createSupabaseServerClient();
  const { data: existing } = await supabase
    .from("community_memberships")
    .select("id")
    .eq("group_id", groupId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (existing)
    await supabase.from("community_memberships").delete().eq("id", existing.id);
  else
    await supabase
      .from("community_memberships")
      .insert({ group_id: groupId, user_id: user.id });
  revalidatePath("/community");
}
