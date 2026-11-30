import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState } from "@/components/ui";
import {
  BriefcaseBusiness,
  Bookmark,
  Send,
  Globe,
  Building2,
} from "lucide-react";
import { format, isAfter } from "date-fns";
import { toggleSaveOpportunity, trackFromOpportunity } from "./actions";

export const metadata = { title: "Opportunities — ElevateHer" };

const TYPES = [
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
];
const LEVELS = ["Student", "Entry level", "Junior", "Mid-level", "Any"];

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    mode?: string;
    level?: string;
    country?: string;
    q?: string;
    error?: string;
  }>;
}) {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const {
    type,
    mode,
    level,
    country,
    q,
    error: pageError,
  } = await searchParams;
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("opportunities")
    .select("*")
    .eq("is_published", true)
    .order("published_at", { ascending: false });
  if (type) query = query.eq("opportunity_type", type);
  if (mode) query = query.eq("work_mode", mode);
  if (level) query = query.eq("experience_level", level);
  if (country) query = query.ilike("country", `%${country}%`);
  if (q)
    query = query.or(
      `title.ilike.%${q}%,description.ilike.%${q}%,organisation.ilike.%${q}%`,
    );
  const [{ data: opportunities }, { data: saved }] = await Promise.all([
    query,
    supabase
      .from("saved_opportunities")
      .select("opportunity_id")
      .eq("user_id", profile.id),
  ]);
  const savedSet = new Set((saved ?? []).map((s) => s.opportunity_id));

  const buildQuery = (over: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries({
      type,
      mode,
      level,
      country,
      q,
      ...over,
    }))
      if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `/opportunities?${s}` : "/opportunities";
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {pageError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {pageError}
          </p>
        )}
        <div>
          <h1 className="text-2xl font-bold">Opportunities Hub</h1>
          <p className="mt-1 text-sm text-body">
            Sourced job and programme listings, including current South African
            tech roles matched to our career pathways.
          </p>
        </div>

        {/* Filters */}
        <Card>
          <form
            action="/opportunities"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            <select
              name="type"
              defaultValue={type ?? ""}
              className="rounded-xl border border-line px-3 py-2 text-sm"
              aria-label="Opportunity type"
            >
              <option value="">All types</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              name="mode"
              defaultValue={mode ?? ""}
              className="rounded-xl border border-line px-3 py-2 text-sm"
              aria-label="Work mode"
            >
              <option value="">Any work mode</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="on-site">On-site</option>
              <option value="unspecified">Not specified</option>
            </select>
            <select
              name="level"
              defaultValue={level ?? ""}
              className="rounded-xl border border-line px-3 py-2 text-sm"
              aria-label="Experience level"
            >
              <option value="">Any level</option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            <input
              name="country"
              defaultValue={country}
              placeholder="Country…"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search…"
              className="rounded-xl border border-line px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <button className="flex-1 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-deep">
                Filter
              </button>
              <a
                href="/opportunities"
                className="grid place-items-center rounded-xl border border-line px-4 text-sm text-body hover:bg-brand-light"
              >
                Clear
              </a>
            </div>
          </form>
        </Card>

        {/* Listings */}
        <section className="space-y-4">
          {(opportunities ?? []).length === 0 ? (
            <EmptyState
              icon={<BriefcaseBusiness className="h-8 w-8" />}
              title="No opportunities found"
              description="Try different filters, or check back — new listings are published regularly."
            />
          ) : (
            (opportunities ?? []).map((o) => {
              const isSaved = savedSet.has(o.id);
              const expired = o.closing_date
                ? !isAfter(new Date(o.closing_date), new Date())
                : false;
              return (
                <Card key={o.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-plum">{o.title}</h3>
                        <Badge tone="pink">{o.opportunity_type}</Badge>
                        <Badge tone="brand">
                          {o.work_mode === "unspecified"
                            ? "Work mode not specified"
                            : o.work_mode}
                        </Badge>
                        {expired && <Badge tone="warn">Closed</Badge>}
                      </div>
                      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-body">
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5" /> {o.organisation}
                        </span>
                        {o.location && (
                          <span>
                            {o.location}
                            {o.country ? `, ${o.country}` : ""}
                          </span>
                        )}
                        {o.experience_level && (
                          <span>{o.experience_level}</span>
                        )}
                        <span>
                          Published{" "}
                          {format(new Date(o.published_at), "d MMM yyyy")}
                        </span>
                        {o.closing_date && (
                          <span>
                            Closes{" "}
                            {format(new Date(o.closing_date), "d MMM yyyy")}
                          </span>
                        )}
                        <span className="text-body/60">Source: {o.source}</span>
                      </p>
                      <p className="mt-2 text-sm text-body line-clamp-2">
                        {o.description}
                      </p>
                      {o.requirements && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-xs font-medium text-brand">
                            Requirements
                          </summary>
                          <p className="mt-1 whitespace-pre-wrap text-sm text-body">
                            {o.requirements}
                          </p>
                        </details>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <a
                        href={o.application_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-deep"
                      >
                        <Send className="h-4 w-4" /> Apply
                      </a>
                      <form action={toggleSaveOpportunity}>
                        <input
                          type="hidden"
                          name="opportunity_id"
                          value={o.id}
                        />
                        <button
                          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium ${isSaved ? "border-pink-rose bg-pink-baby text-pink-rose" : "border-line text-body hover:bg-brand-light"}`}
                        >
                          <Bookmark
                            className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
                          />{" "}
                          {isSaved ? "Saved" : "Save"}
                        </button>
                      </form>
                      <form action={trackFromOpportunity}>
                        <input
                          type="hidden"
                          name="opportunity_id"
                          value={o.id}
                        />
                        <button className="w-full rounded-xl border border-line px-4 py-2 text-xs font-medium text-body hover:bg-brand-light">
                          Track application
                        </button>
                      </form>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </section>
      </div>
    </AppLayout>
  );
}
