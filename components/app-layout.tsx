import { DashboardShell } from "@/components/dashboard-shell";
import { getCurrentProfile } from "@/lib/supabase-server";

export async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  let unread = 0;
  if (profile) {
    const { createSupabaseServerClient } =
      await import("@/lib/supabase-server");
    const supabase = await createSupabaseServerClient();
    const { count } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id)
      .eq("is_read", false);
    unread = count ?? 0;
  }
  return (
    <DashboardShell
      role={profile?.role ?? "learner"}
      name={profile?.full_name ?? ""}
      avatarUrl={profile?.avatar_url ?? null}
      unread={unread}
    >
      {children}
    </DashboardShell>
  );
}
