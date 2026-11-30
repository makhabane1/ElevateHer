import { createSupabaseServerClient } from "@/lib/supabase-server";
import { SiteLayout } from "@/components/site-layout";
import { Card, Badge } from "@/components/ui";
import { Github, ExternalLink, Award } from "lucide-react";
import { format } from "date-fns";
import { notFound } from "next/navigation";

export const revalidate = 300;

export default async function PublicPortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const [{ data: profile }, { data: projects }, { data: certificates }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, headline, bio, country, avatar_url, role")
        .eq("id", id)
        .single(),
      supabase
        .from("portfolio_projects")
        .select("*")
        .eq("user_id", id)
        .eq("is_public", true)
        .order("created_at", { ascending: false }),
      supabase
        .from("certificates")
        .select("id, issued_at, serial, course:courses(title)")
        .eq("user_id", id),
    ]);
  if (!profile) notFound();

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="bg-soft-gradient px-4 py-14">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-6">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatar_url}
              alt={`Portrait of ${profile.full_name}`}
              className="h-20 w-20 rounded-2xl object-cover shadow-soft"
            />
          ) : (
            <span className="grid h-20 w-20 place-items-center rounded-2xl bg-brand-gradient text-2xl font-bold text-white shadow-soft">
              {(profile.full_name ?? "H").charAt(0)}
            </span>
          )}
          <div>
            <Badge tone="pink">
              {profile.role === "mentor" ? "Mentor" : "Learner"}
            </Badge>
            <h1 className="mt-1 text-3xl font-bold">{profile.full_name}</h1>
            {profile.headline && (
              <p className="mt-1 text-body">{profile.headline}</p>
            )}
            {profile.country && (
              <p className="text-xs text-body/70">{profile.country}</p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-8 px-4 py-12">
        {profile.bio && (
          <Card>
            <h2 className="font-semibold text-plum">About</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-body">
              {profile.bio}
            </p>
          </Card>
        )}

        <div>
          <h2 className="mb-4 text-xl font-bold">Projects</h2>
          {(projects ?? []).length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-white/60 p-10 text-center text-sm text-body">
              No public projects yet.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {(projects ?? []).map((p) => (
                <Card key={p.id} className="flex flex-col">
                  <h3 className="font-semibold text-plum">{p.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-body">
                    {p.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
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
                        <ExternalLink className="h-3.5 w-3.5" /> Live demo
                      </a>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {(certificates ?? []).length > 0 && (
          <div>
            <h2 className="mb-4 text-xl font-bold">Certificates</h2>
            <div className="flex flex-wrap gap-3">
              {(certificates ?? []).map((c) => {
                const course = Array.isArray(c.course) ? c.course[0] : c.course;
                return (
                  <div
                    key={c.id}
                    className="inline-flex items-center gap-2 rounded-xl border border-pink-blush bg-pink-baby/40 px-4 py-3"
                  >
                    <Award className="h-4 w-4 text-pink-rose" />
                    <div>
                      <p className="text-sm font-semibold text-plum">
                        {course?.title}
                      </p>
                      <p className="text-[11px] text-body/70">
                        {format(new Date(c.issued_at), "MMM yyyy")} · {c.serial}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
