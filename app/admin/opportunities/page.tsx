import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState } from "@/components/ui";
import { format } from "date-fns";

export const metadata = { title: "Admin · Opportunities — ElevateHer" };

export default async function AdminOpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; synced?: string; sync_error?: string }>;
}) {
  await requireRole("admin");
  const { error: pageError, synced, sync_error: syncError } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: opportunities } = await supabase
    .from("opportunities")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <AppLayout>
      <div className="space-y-8">
        {pageError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {pageError}
          </p>
        )}
        {synced !== undefined && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            Synced {synced} current listings from Adzuna.
          </p>
        )}
        {syncError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            Opportunity sync failed: {syncError}
          </p>
        )}
        <div>
          <h1 className="text-2xl font-bold">Opportunities</h1>
          <p className="mt-1 text-sm text-body">
            Review sourced listings and publish verified opportunities.
          </p>
        </div>

        <Card className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-plum">Import pathway jobs</h3>
            <p className="text-sm text-body">
              Fetch current South African listings from Adzuna.
            </p>
          </div>
          <form action="/admin/opportunities/sync" method="post">
            <button className="rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-deep">
              Sync now
            </button>
          </form>
        </Card>

        <Card>
          <h3 className="font-semibold text-plum">Publish a new opportunity</h3>
          <form
            action="/admin/opportunities/create"
            method="post"
            className="mt-3 grid gap-2 sm:grid-cols-2"
          >
            <input
              name="title"
              required
              placeholder="Title"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <input
              name="organisation"
              required
              placeholder="Organisation"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <select
              name="opportunity_type"
              className="rounded-xl border border-line px-3 py-2 text-sm"
              aria-label="Type"
            >
              {[
                "Tech Job",
                "Internship",
                "Learnership",
                "Graduate Programme",
                "Scholarship",
                "Bursary",
                "Remote Job",
                "Entry-level Job",
                "Mentorship Programme",
                "Hackathon",
                "Tech Event",
                "Women-in-Tech Initiative",
              ].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              name="work_mode"
              className="rounded-xl border border-line px-3 py-2 text-sm"
              aria-label="Work mode"
            >
              <option value="remote">remote</option>
              <option value="hybrid">hybrid</option>
              <option value="on-site">on-site</option>
            </select>
            <input
              name="location"
              placeholder="Location"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <input
              name="country"
              placeholder="Country"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <input
              name="experience_level"
              placeholder="Experience level"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <input
              name="technology_category"
              placeholder="Technology category"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <input
              name="closing_date"
              type="date"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <input
              name="application_url"
              type="url"
              required
              placeholder="Application URL"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <input
              name="source"
              placeholder="Source (e.g. company careers page)"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <textarea
              name="description"
              required
              rows={3}
              placeholder="Description (min 20 chars)"
              className="rounded-xl border border-line px-3 py-2 text-sm sm:col-span-2"
            />
            <textarea
              name="requirements"
              rows={2}
              placeholder="Requirements (optional)"
              className="rounded-xl border border-line px-3 py-2 text-sm sm:col-span-2"
            />
            <button className="rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white sm:col-span-2 sm:w-48">
              Publish opportunity
            </button>
          </form>
        </Card>

        {(opportunities ?? []).length === 0 ? (
          <EmptyState
            title="No opportunities yet"
            description="Publish the first listing above."
          />
        ) : (
          <div className="space-y-2">
            {(opportunities ?? []).map((o) => (
              <Card
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-plum">{o.title}</p>
                    <Badge tone={o.is_published ? "success" : "warn"}>
                      {o.is_published ? "Published" : "Unpublished"}
                    </Badge>
                  </div>
                  <p className="text-xs text-body">
                    {o.organisation} · {o.opportunity_type} · {o.work_mode}
                    {o.closing_date
                      ? ` · closes ${format(new Date(o.closing_date), "d MMM yyyy")}`
                      : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action="/admin/opportunities/toggle" method="post">
                    <input type="hidden" name="id" value={o.id} />
                    <input
                      type="hidden"
                      name="is_published"
                      value={String(o.is_published)}
                    />
                    <button className="rounded-xl border border-line px-3 py-1.5 text-xs font-medium text-body hover:bg-brand-light">
                      {o.is_published ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                  <form action="/admin/opportunities/delete" method="post">
                    <input type="hidden" name="id" value={o.id} />
                    <button className="rounded-xl border border-line px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50">
                      Delete
                    </button>
                  </form>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
