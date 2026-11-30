import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState } from "@/components/ui";
import { format } from "date-fns";
import { reviewMentorApplication } from "../actions";

export const metadata = { title: "Admin · Mentor Applications — ElevateHer" };

export default async function AdminMentorsPage() {
  await requireRole("admin");
  const supabase = await createSupabaseServerClient();
  const { data: applications } = await supabase
    .from("mentor_applications")
    .select("*")
    .order("created_at", { ascending: false });

  const pending = (applications ?? []).filter((a) => a.status === "pending");
  const reviewed = (applications ?? []).filter((a) => a.status !== "pending");

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Mentor Applications</h1>
          <p className="mt-1 text-sm text-body">
            Approving an application makes the applicant a mentor and publishes
            their directory profile.
          </p>
        </div>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-plum">
            Pending ({pending.length})
          </h2>
          {pending.length === 0 ? (
            <EmptyState
              title="No pending applications"
              description="New mentor applications will appear here for review."
            />
          ) : (
            <div className="space-y-3">
              {pending.map((a) => (
                <Card key={a.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-plum">{a.full_name}</p>
                      <p className="text-xs text-body">
                        {a.email} · applied{" "}
                        {format(new Date(a.created_at), "d MMM yyyy")}
                      </p>
                      <p className="mt-2 text-sm text-body">{a.headline}</p>
                      <p className="mt-1 text-sm text-body">
                        {a.background || <em>No background provided.</em>}
                      </p>
                      {(a.expertise as string[]).length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(a.expertise as string[]).map((e) => (
                            <span
                              key={e}
                              className="rounded-full bg-brand-light px-2.5 py-0.5 text-[11px] text-brand-deep"
                            >
                              {e}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <form
                      action="/admin/mentors/review"
                      method="post"
                      className="flex gap-2"
                    >
                      <input type="hidden" name="id" value={a.id} />
                      <button
                        name="decision"
                        value="approved"
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                      >
                        Approve
                      </button>
                      <button
                        name="decision"
                        value="rejected"
                        className="rounded-xl border border-line px-4 py-2 text-sm font-medium text-body hover:bg-pink-baby"
                      >
                        Reject
                      </button>
                    </form>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        {reviewed.length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-semibold text-plum">Reviewed</h2>
            <div className="space-y-2">
              {reviewed.map((a) => (
                <Card key={a.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-plum">
                      {a.full_name}
                    </p>
                    <p className="text-xs text-body">{a.email}</p>
                  </div>
                  <Badge tone={a.status === "approved" ? "success" : "neutral"}>
                    {a.status}
                  </Badge>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
}
