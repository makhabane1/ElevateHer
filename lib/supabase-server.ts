import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import type { UserRole } from "./types";

export function getEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return { url, anon, configured: Boolean(url && anon) };
}

/** Server-side Supabase client using cookies (respects RLS). */
export async function createSupabaseServerClient() {
  const { url, anon } = getEnv();
  const cookieStore = await cookies();
  return createServerClient(url!, anon!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (
        cookiesToSet: { name: string; value: string; options?: object }[],
      ) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Component — middleware refreshes sessions.
        }
      },
    },
  });
}

/** Service-role client for privileged admin operations. Never exposed to the browser. */
export function createSupabaseAdminClient() {
  const { url } = getEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export async function getCurrentProfile() {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  return data as {
    id: string;
    role: UserRole;
    full_name: string;
    avatar_url: string | null;
    country: string | null;
    location: string | null;
    onboarding_completed: boolean;
    email: string;
  } | null;
}

/** Route guard: redirect if not signed in / wrong role. Use in server components. */
export async function requireRole(role: UserRole | UserRole[]) {
  const profile = await getCurrentProfile();
  if (!profile) {
    const { redirect } = await import("next/navigation");
    redirect("/signin");
  }
  const roles = Array.isArray(role) ? role : [role];
  if (!roles.includes(profile!.role)) {
    const { redirect } = await import("next/navigation");
    redirect("/dashboard");
  }
  return profile!;
}
