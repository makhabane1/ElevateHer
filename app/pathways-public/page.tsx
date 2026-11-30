import { SiteLayout } from "@/components/site-layout";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { Badge, Card, SectionHeading } from "@/components/ui";
import { Button } from "@/components/button";
import { Compass } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Explore Career Pathways — ElevateHer" };
export const revalidate = 3600;

export default async function PathwaysPublicPage() {
  const supabase = await createSupabaseServerClient();
  const { data: pathways } = await supabase
    .from("career_pathways")
    .select("slug, title, tagline, category, job_roles")
    .order("title");

  return (
    <SiteLayout>
      <section className="bg-soft-gradient px-4 py-16 text-center">
        <div className="mx-auto max-w-3xl">
          <Badge tone="brand">
            <Compass className="h-3.5 w-3.5" /> Career Pathways
          </Badge>
          <h1 className="mt-5 text-4xl font-bold">
            Find your direction in tech
          </h1>
          <p className="mt-4 text-body">
            Ten detailed career roadmaps with responsibilities, required skills,
            suggested projects, tools, progression routes and industry insights.
            Choose yours inside the platform and track your progress against it.
          </p>
          <div className="mt-6">
            <Button href="/join">Choose my pathway</Button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <SectionHeading title="Ten pathways, one destination: your career" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(pathways ?? []).map((p) => (
            <Card key={p.slug} className="flex flex-col">
              <span className="inline-block self-start rounded-full bg-pink-baby px-3 py-1 text-xs font-medium text-pink-rose">
                {p.category}
              </span>
              <h3 className="mt-3 font-semibold text-plum text-lg">
                {p.title}
              </h3>
              <p className="mt-1.5 flex-1 text-sm text-body">{p.tagline}</p>
              <p className="mt-3 text-xs text-body/80">
                Roles: {(p.job_roles as string[])?.slice(0, 2).join(", ")}…
              </p>
              <Link
                href={`/pathways-public/${p.slug}`}
                className="mt-4 text-sm font-medium text-brand hover:underline"
              >
                View roadmap →
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
