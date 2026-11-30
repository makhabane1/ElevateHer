import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState } from "@/components/ui";
import { moderatePost, resolveReport } from "../actions";
import { formatDistanceToNow } from "date-fns";

export const metadata = { title: "Admin · Moderation — ElevateHer" };

type AuthorJoin =
  | { full_name: string | null }
  | { full_name: string | null }[]
  | null;
const firstAuthor = (x: AuthorJoin) => (Array.isArray(x) ? x[0] : x);

export default async function AdminCommunityPage() {
  await requireRole("admin");
  const supabase = await createSupabaseServerClient();

  const [{ data: posts }, { data: reports }] = await Promise.all([
    supabase
      .from("community_posts")
      .select("*, author:profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("content_reports")
      .select("*, reporter:profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Community Moderation</h1>
          <p className="mt-1 text-sm text-body">
            Review reports and manage community content.
          </p>
        </div>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-plum">Open reports</h2>
          {(reports ?? []).filter((r) => r.status === "open").length === 0 ? (
            <EmptyState
              title="No open reports"
              description="Content reported by community members will appear here."
            />
          ) : (
            <div className="space-y-2">
              {(reports ?? [])
                .filter((r) => r.status === "open")
                .map((r) => {
                  const reporter = firstAuthor(r.reporter as AuthorJoin);
                  return (
                    <Card
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm text-plum">
                          <strong>Reason:</strong> {r.reason}
                        </p>
                        <p className="text-xs text-body">
                          Reported by {reporter?.full_name ?? "member"} ·{" "}
                          {formatDistanceToNow(new Date(r.created_at), {
                            addSuffix: true,
                          })}
                          {r.post_id ? " · on a post" : ""}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <form action="/admin/community/resolve" method="post">
                          <input type="hidden" name="id" value={r.id} />
                          <input type="hidden" name="status" value="resolved" />
                          <button className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white">
                            Resolve
                          </button>
                        </form>
                        <form action="/admin/community/resolve" method="post">
                          <input type="hidden" name="id" value={r.id} />
                          <input
                            type="hidden"
                            name="status"
                            value="dismissed"
                          />
                          <button className="rounded-xl border border-line px-3 py-1.5 text-xs font-medium text-body">
                            Dismiss
                          </button>
                        </form>
                      </div>
                    </Card>
                  );
                })}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-plum">Recent posts</h2>
          <div className="space-y-2">
            {(posts ?? []).map((p) => {
              const author = firstAuthor(p.author as AuthorJoin);
              return (
                <Card
                  key={p.id}
                  className="flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-plum">
                        {p.title || (p.content as string).slice(0, 60)}
                      </p>
                      <Badge tone={p.is_visible ? "success" : "warn"}>
                        {p.is_visible ? "Visible" : "Hidden"}
                      </Badge>
                    </div>
                    <p className="text-xs text-body">
                      by {author?.full_name ?? "member"} ·{" "}
                      {formatDistanceToNow(new Date(p.created_at), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <form action="/admin/community/moderate" method="post">
                      <input type="hidden" name="id" value={p.id} />
                      <input
                        type="hidden"
                        name="action"
                        value={p.is_visible ? "hide" : "restore"}
                      />
                      <button className="rounded-xl border border-line px-3 py-1.5 text-xs font-medium text-body hover:bg-brand-light">
                        {p.is_visible ? "Hide" : "Restore"}
                      </button>
                    </form>
                    <form action="/admin/community/moderate" method="post">
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="action" value="delete" />
                      <button className="rounded-xl border border-line px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50">
                        Delete
                      </button>
                    </form>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
