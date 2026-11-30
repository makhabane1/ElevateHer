import { createSupabaseAdminClient } from "@/lib/supabase-server";

const SOURCE = "Adzuna";
const COUNTRY_CODE = "za";
const RESULTS_PER_PATHWAY = 20;

type Pathway = {
  id: string;
  title: string;
};

type AdzunaJob = Record<string, unknown>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function nestedText(value: unknown, key: string): string | null {
  return isRecord(value) ? text(value[key]) : null;
}

function workMode(title: string, description: string, location: string | null) {
  const content = `${title} ${description} ${location ?? ""}`;
  if (/\bhybrid\b/i.test(content)) return "hybrid";
  if (/\b(remote|work from home|work-from-home)\b/i.test(content))
    return "remote";
  if (/\b(on[ -]?site|in[ -]?office)\b/i.test(content)) return "on-site";
  return "unspecified";
}

function experienceLevel(title: string, description: string): string | null {
  const content = `${title} ${description}`;
  if (/\b(intern|internship)\b/i.test(content)) return "Student";
  if (/\b(entry[ -]?level|graduate|junior|jr\.?)\b/i.test(content))
    return "Entry level";
  if (/\b(mid[ -]?level|intermediate)\b/i.test(content)) return "Mid-level";
  return null;
}

function mapJob(job: AdzunaJob, pathway: Pathway, seenAt: string) {
  const sourceId =
    typeof job.id === "string" || typeof job.id === "number"
      ? String(job.id)
      : null;
  const title = text(job.title);
  const description = text(job.description);
  const rawUrl = text(job.redirect_url);
  const organisation = nestedText(job.company, "display_name");

  if (!sourceId || !title || !description || !rawUrl) return null;

  let applicationUrl: string;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    applicationUrl = url.toString();
  } catch {
    return null;
  }

  const location = nestedText(job.location, "display_name");
  const created = text(job.created);
  const publishedAt =
    created && !Number.isNaN(Date.parse(created))
      ? new Date(created).toISOString()
      : undefined;

  return {
    source: SOURCE,
    source_id: sourceId,
    feed_last_seen_at: seenAt,
    title,
    organisation: organisation ?? "Not specified",
    description,
    opportunity_type: "Tech Job",
    location,
    country: "South Africa",
    work_mode: workMode(title, description, location),
    experience_level: experienceLevel(title, description),
    technology_category: pathway.title,
    application_url: applicationUrl,
    is_published: true,
    ...(publishedAt ? { published_at: publishedAt } : {}),
  };
}

export async function syncAdzunaOpportunities() {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) {
    throw new Error("Configure ADZUNA_APP_ID and ADZUNA_APP_KEY to sync jobs.");
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    throw new Error(
      "Configure SUPABASE_SERVICE_ROLE_KEY to save imported opportunities.",
    );
  }

  const { data: pathways, error: pathwayError } = await supabase
    .from("career_pathways")
    .select("id, title")
    .order("title");
  if (pathwayError) throw new Error("Could not load career pathways.");
  if (!pathways?.length) throw new Error("No career pathways are configured.");

  const seenAt = new Date().toISOString();
  const jobsById = new Map<
    string,
    ReturnType<typeof mapJob> & { technology_category: string }
  >();

  for (const pathway of pathways as Pathway[]) {
    const url = new URL(
      `https://api.adzuna.com/v1/api/jobs/${COUNTRY_CODE}/search/1`,
    );
    url.search = new URLSearchParams({
      app_id: appId,
      app_key: appKey,
      results_per_page: String(RESULTS_PER_PATHWAY),
      what: pathway.title,
      where: "South Africa",
      sort_by: "date",
      "content-type": "application/json",
    }).toString();

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      throw new Error(`Adzuna returned HTTP ${response.status}.`);
    }

    const payload: unknown = await response.json();
    const results =
      isRecord(payload) && Array.isArray(payload.results) ? payload.results : [];
    for (const result of results) {
      if (!isRecord(result)) continue;
      const mapped = mapJob(result, pathway, seenAt);
      if (!mapped) continue;

      const existing = jobsById.get(mapped.source_id);
      if (existing) {
        existing.technology_category = Array.from(
          new Set([...existing.technology_category.split(", "), pathway.title]),
        ).join(", ");
      } else {
        jobsById.set(mapped.source_id, mapped);
      }
    }
  }

  const jobs = Array.from(jobsById.values());
  if (jobs.length) {
    const { error } = await supabase
      .from("opportunities")
      .upsert(jobs, { onConflict: "source,source_id" });
    if (error) throw new Error("Could not save imported opportunities.");
  }

  const staleBefore = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
    .toISOString();
  const { error: staleError } = await supabase
    .from("opportunities")
    .update({ is_published: false })
    .eq("source", SOURCE)
    .eq("is_published", true)
    .not("source_id", "is", null)
    .lt("feed_last_seen_at", staleBefore);
  if (staleError) throw new Error("Could not unpublish stale Adzuna listings.");

  return { pathwaysSearched: pathways.length, listingsSynced: jobs.length };
}
