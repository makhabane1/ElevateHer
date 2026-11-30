import { SiteLayout } from "@/components/site-layout";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { Badge, Card, SectionHeading } from "@/components/ui";
import { Button } from "@/components/button";
import { BriefcaseBusiness } from "lucide-react";
import { format } from "date-fns";

export const metadata = { title: "Opportunities — ElevateHer" };
export const revalidate = 1800;

export default async function OpportunitiesPublicPage() {
  const supabase = await createSupabaseServerClient();
  const { data: opportunities } = await supabase
    .from("opportunities")
    .select(
      "id, title, organisation, opportunity_type, location, work_mode, closing_date, published_at, description",
    )
    .eq("is_published", true)
    .order("published_at", { ascending: false })
    .limit(12);

  return (
    <SiteLayout>
      <section className="bg-soft-gradient px-4 py-16 text-center">
        <div className="mx-auto max-w-3xl">
          <Badge tone="brand">
            <BriefcaseBusiness className="h-3.5 w-3.5" /> Opportunities Hub
          </Badge>
          <h1 className="mt-5 text-4xl font-bold">
            Real opportunities, verified
          </h1>
          <p className="mt-4 text-body">
            Internships, learnerships, graduate programmes, scholarships and
            jobs — entered by authorised administrators only. Never fabricated,
            always sourced.
          </p>
          <div className="mt-6">
            <Button href="/join">Browse & track applications</Button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-16">
        <SectionHeading title="Latest listings" />
        <div className="space-y-4">
          {(opportunities ?? []).map((o) => (
            <Card
              key={o.id}
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-semibold text-plum">{o.title}</h3>
                <p className="text-sm text-body">
                  {o.organisation} · {o.opportunity_type} · {o.work_mode}
                  {o.location ? ` · ${o.location}` : ""}
                </p>
                <p className="mt-1 text-xs text-body/80">
                  Published {format(new Date(o.published_at), "d MMM yyyy")}
                  {o.closing_date
                    ? ` · Closes ${format(new Date(o.closing_date), "d MMM yyyy")}`
                    : ""}
                </p>
              </div>
              <Button href="/join" variant="outline" size="sm">
                View inside platform
              </Button>
            </Card>
          ))}
          {(opportunities ?? []).length === 0 && (
            <p className="rounded-2xl border border-dashed border-line bg-white/60 p-10 text-center text-sm text-body">
              No published opportunities yet — check back soon.
            </p>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
