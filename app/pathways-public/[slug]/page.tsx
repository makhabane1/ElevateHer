import { SiteLayout } from "@/components/site-layout";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import { Badge, Card, SectionHeading } from "@/components/ui";
import { Button } from "@/components/button";
import {
  CheckCircle2,
  Wrench,
  Rocket,
  BriefcaseBusiness,
  TrendingUp,
  Map,
} from "lucide-react";

type Params = { params: Promise<{ slug: string }> };

type JsonArr = string[];

export default async function PathwayDetailPage({ params }: Params) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: p } = await supabase
    .from("career_pathways")
    .select("*")
    .eq("slug", slug)
    .single();
  if (!p) notFound();

  const road = p.roadmap as { phase: string; focus: string; items: string[] }[];
  const roles = p.job_roles as JsonArr;
  const tools = p.tools as JsonArr;
  const projects = p.suggested_projects as JsonArr;
  const skills = p.required_skills as JsonArr;
  const resp = p.responsibilities as JsonArr;
  const progression = p.progression as JsonArr;

  return (
    <SiteLayout>
      <section className="bg-soft-gradient px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <Badge tone="pink">{p.category}</Badge>
          <h1 className="mt-4 text-4xl font-bold">{p.title}</h1>
          <p className="mt-3 text-lg text-body">{p.description}</p>
          <div className="mt-6">
            <Button href="/join">Start this pathway</Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-10 px-4 py-14">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h2 className="flex items-center gap-2 font-semibold text-plum">
              <CheckCircle2 className="h-4 w-4 text-brand" /> Responsibilities
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-body">
              {resp.map((r) => (
                <li key={r} className="flex gap-2">
                  <span className="text-pink-rose">•</span>
                  {r}
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="flex items-center gap-2 font-semibold text-plum">
              <CheckCircle2 className="h-4 w-4 text-brand" /> Required skills
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {skills.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-brand-light px-3 py-1 text-xs font-medium text-brand-deep"
                >
                  {s}
                </span>
              ))}
            </div>
          </Card>
        </div>

        <Card>
          <h2 className="flex items-center gap-2 font-semibold text-plum">
            <Map className="h-4 w-4 text-brand" /> Learning roadmap
          </h2>
          <div className="mt-5 space-y-6">
            {road.map((r) => (
              <div
                key={r.phase}
                className="relative border-l-2 border-pink-blush pl-5"
              >
                <span
                  className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-brand"
                  aria-hidden="true"
                />
                <h3 className="font-semibold text-plum">{r.phase}</h3>
                <p className="text-xs uppercase tracking-wide text-body/70">
                  {r.focus}
                </p>
                <ul className="mt-2 space-y-1 text-sm text-body">
                  {r.items.map((i) => (
                    <li key={i}>• {i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h2 className="flex items-center gap-2 font-semibold text-plum">
              <Rocket className="h-4 w-4 text-pink-rose" /> Suggested projects
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-body">
              {projects.map((x) => (
                <li key={x}>• {x}</li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="flex items-center gap-2 font-semibold text-plum">
              <Wrench className="h-4 w-4 text-brand" /> Tools & technologies
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {tools.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-line px-3 py-1 text-xs text-body"
                >
                  {t}
                </span>
              ))}
            </div>
            <h3 className="mt-6 font-semibold text-plum text-sm">
              Career progression
            </h3>
            <p className="mt-2 text-sm text-body">{progression.join(" → ")}</p>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <h2 className="flex items-center gap-2 font-semibold text-plum text-sm">
              <BriefcaseBusiness className="h-4 w-4 text-brand" /> Job role
              examples
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm text-body">
              {roles.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="font-semibold text-plum text-sm">Qualifications</h2>
            <p className="mt-2 text-sm text-body">{p.qualifications}</p>
          </Card>
          <Card>
            <h2 className="flex items-center gap-2 font-semibold text-plum text-sm">
              <TrendingUp className="h-4 w-4 text-pink-rose" /> Salary insights
            </h2>
            <p className="mt-2 text-sm text-body">{p.salary_info}</p>
          </Card>
        </div>

        <Card>
          <h2 className="font-semibold text-plum">Industry insights</h2>
          <p className="mt-2 text-sm text-body">{p.industry_insights}</p>
        </Card>
      </section>
    </SiteLayout>
  );
}
