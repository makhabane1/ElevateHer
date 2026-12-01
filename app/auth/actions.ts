"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createSupabaseServerClient,
  getEnv,
  getCurrentUser,
} from "@/lib/supabase-server";

const signupSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name"),
  email: z.string().trim().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["learner", "mentor"]).default("learner"),
});

const signinSchema = z.object({
  email: z.string().trim().email("Please enter a valid email"),
  password: z.string().min(1, "Please enter your password"),
});

export type ActionState = { error?: string; success?: string } | null;

export async function signUp(formData: FormData): Promise<void> {
  if (!getEnv().configured) {
    redirect(
      "/join?error=" +
        encodeURIComponent(
          "Supabase is not configured. Add your project credentials to .env.local and restart the server.",
        ),
    );
  }
  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    redirect(
      "/join?error=" + encodeURIComponent(parsed.error.errors[0].message),
    );
  const { full_name, email, password, role } = parsed.data;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name, role } },
  });
  if (error) redirect("/join?error=" + encodeURIComponent(error.message));

  if (role === "mentor") {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("mentor_applications").insert({
        user_id: user.id,
        full_name,
        email,
        headline: "Mentor application",
        expertise: [],
        background: "",
      });
    }
    revalidatePath("/admin/mentors");
  }
  redirect("/onboarding");
}

export async function signIn(formData: FormData): Promise<void> {
  if (!getEnv().configured) {
    redirect("/signin?error=not-configured");
  }
  const parsed = signinSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/signin?error=invalid");
  const { email, password } = parsed.data;

  const supabase = await createSupabaseServerClient();
  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error || !authData.user) redirect("/signin?error=invalid");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, onboarding_completed")
    .eq("id", authData.user.id)
    .single();
  if (!profile) redirect("/signin?error=profile");
  if (profile.role === "admin") redirect("/admin");
  if (profile.role === "mentor") redirect("/mentorship");
  redirect(profile.onboarding_completed ? "/dashboard" : "/onboarding");
}

export async function requestPasswordReset(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const schema = z.object({
    email: z.string().trim().email("Please enter a valid email"),
  });
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${getEnv().url?.replace(/[^/]+$/, "") ?? ""}`.length
        ? `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/reset`
        : undefined,
    },
  );
  if (error) return { error: error.message };
  return {
    success:
      "If an account exists for that email, a reset link has been sent. Check your inbox.",
  };
}

export async function updatePassword(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const schema = z.object({
    password: z.string().min(8, "Password must be at least 8 characters"),
  });
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.errors[0].message };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) return { error: error.message };
  return {
    success: "Password updated. You can now sign in with your new password.",
  };
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}
