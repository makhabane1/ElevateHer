import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState, SectionHeading } from "@/components/ui";
import { Button } from "@/components/button";
import {
  FolderKanban,
  Github,
  ExternalLink,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Award,
} from "lucide-react";
import { format } from "date-fns";
import { ProjectForm } from "./forms";

export const metadata = { title: "Portfolio — ElevateHer" };

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const { error: pageError } = await searchParams;
  const supabase = await createSupabaseServerClient();

  const [{ data: projects }, { data: certificates }] = await Promise.all([
    supabase
      .from("portfolio_projects")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("certificates")
      .select("id, issued_at, course:courses(title, slug)")
      .eq("user_id", profile.id),
  ]);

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
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Portfolio Studio</h1>
            <p className="mt-1 text-sm text-body">
              Build evidence of your skills. Control what&apos;s public.
            </p>
          </div>
          <Button href={`/u/${profile.id}`} variant="secondary" size="sm">
            <ExternalLink className="h-4 w-4" /> View my public portfolio
          </Button>
        </div>

        {/* Certificates */}
        <Card>
          <h3 className="flex items-center gap-2 font-semibold text-plum">
            <Award className="h-4 w-4 text-pink-rose" /> Certificates
          </h3>
          {(certificates ?? []).length === 0 ? (
            <p className="mt-2 text-sm text-body">
              Complete a course to earn your first certificate — it will appear
              here automatically.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-3">
              {(certificates ?? []).map((c) => {
                const course = Array.isArray(c.course) ? c.course[0] : c.course;
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-pink-blush bg-pink-baby/40 px-4 py-3"
                  >
                    <p className="text-sm font-semibold text-plum">
                      {course?.title}
                    </p>
                    <p className="text-xs text-body/80">
                      Issued {format(new Date(c.issued_at), "d MMM yyyy")}
                      {(c as typeof c & { serial?: string }).serial
                        ? ` · ${(c as typeof c & { serial?: string }).serial}`
                        : null}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Projects */}
        <section>
          <SectionHeading title="Projects" />
          <ProjectForm />
          {(projects ?? []).length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={<FolderKanban className="h-8 w-8" />}
                title="No projects yet"
                description="Add your first project — even a course challenge counts. Start small and iterate."
              />
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {(projects ?? []).map((p) => (
                <Card key={p.id}>
                  <div className="flex items-start justify-between gap-2">
                    <Badge tone={p.is_public ? "success" : "neutral"}>
                      {p.is_public ? "Public" : "Private"}
                    </Badge>
                    <div className="flex gap-1">
                      <form action="/portfolio/toggle" method="post">
                        <input type="hidden" name="id" value={p.id} />
                        <input
                          type="hidden"
                          name="is_public"
                          value={String(p.is_public)}
                        />
                        <button
                          className="rounded-lg p-2 text-body hover:bg-brand-light hover:text-brand"
                          aria-label={
                            p.is_public ? "Make private" : "Make public"
                          }
                        >
                          {p.is_public ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </button>
                      </form>
                      <form action="/portfolio/delete" method="post">
                        <input type="hidden" name="id" value={p.id} />
                        <button
                          className="rounded-lg p-2 text-body/60 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${p.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </form>
                    </div>
                  </div>
                  <h3 className="mt-3 font-semibold text-plum">{p.title}</h3>
                  <p className="mt-1.5 text-sm text-body line-clamp-3">
                    {p.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(p.technologies as string[]).map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-brand-light px-2.5 py-0.5 text-[11px] font-medium text-brand-deep"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-3 text-xs">
                    {p.github_url && (
                      <a
                        href={p.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-brand hover:underline"
                      >
                        <Github className="h-3.5 w-3.5" /> Code
                      </a>
                    )}
                    {p.live_url && (
                      <a
                        href={p.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-brand hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Live
                      </a>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
