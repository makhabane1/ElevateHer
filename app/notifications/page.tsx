import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, EmptyState, Badge } from "@/components/ui";
import { Bell } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export const metadata = { title: "Notifications — ElevateHer" };

export default async function NotificationsPage() {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const supabase = await createSupabaseServerClient();
  const { error: markReadError } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", profile.id)
    .eq("is_read", false);

  if (markReadError) {
    throw new Error(
      `Could not mark notifications as read: ${markReadError.message}`,
    );
  }

  const { data: notifications, error: notificationsError } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (notificationsError) {
    throw new Error(
      `Could not load notifications: ${notificationsError.message}`,
    );
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-4">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="mt-1 text-sm text-body">
            Updates about your mentorship, achievements and learning.
          </p>
        </div>
        {(notifications ?? []).length === 0 ? (
          <EmptyState
            icon={<Bell className="h-8 w-8" />}
            title="You're all caught up"
            description="New notifications will appear here as you use the platform."
          />
        ) : (
          <div className="space-y-2">
            {(notifications ?? []).map((n) => (
              <Card key={n.id} className={n.is_read ? "opacity-75" : ""}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-plum">{n.title}</p>
                    {n.body && (
                      <p className="mt-0.5 text-sm text-body">{n.body}</p>
                    )}
                    <p className="mt-1 text-xs text-body/70">
                      {formatDistanceToNow(new Date(n.created_at), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  {!n.is_read && <Badge tone="pink">New</Badge>}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
