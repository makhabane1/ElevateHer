import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState, SectionHeading } from "@/components/ui";
import { SelectPathwayButton } from "./select-button";
import { Compass, CheckCircle2 } from "lucide-react";

export const metadata = { title: "Career Pathways — ElevateHer" };

type RoadmapPhase = { phase: string; focus: string; items: string[] };

export default async function PathwaysPage() {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const supabase = await createSupabaseServerClient();
  const [{ data: pathways }, { data: prefs }] = await Promise.all([
    supabase.from("career_pathways").select("*").order("title"),
    supabase
      .from("learner_preferences")
      .select("pathway_id")
      .eq("user_id", profile.id)
      .maybeSingle(),
  ]);
  const selected = prefs?.pathway_id ?? null;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Career Pathways</h1>
          <p className="mt-1 text-sm text-body">
            Choose a primary pathway and follow its structured roadmap.
          </p>
        </div>

        {selected &&
          (() => {
            const p = (pathways ?? []).find((x) => x.id === selected);
            if (!p) return null;
            const road = p.roadmap as RoadmapPhase[];
            return (
              <Card className="border-brand/30 bg-brand-light/40">
                <Badge tone="brand">
                  <Compass className="h-3.5 w-3.5" /> Your current pathway
                </Badge>
                <h2 className="mt-2 text-xl font-bold">{p.title}</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {road.map((r) => (
                    <div key={r.phase} className="rounded-xl bg-white p-4">
                      <p className="text-sm font-semibold text-plum">
                        {r.phase}
                      </p>
                      <ul className="mt-2 space-y-1 text-xs text-body">
                        {r.items.map((i) => (
                          <li key={i} className="flex gap-1.5">
                            <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-brand" />
                            {i}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })()}

        <section>
          <SectionHeading title="All pathways" />
          {(pathways ?? []).length === 0 ? (
            <EmptyState
              icon={<Compass className="h-8 w-8" />}
              title="No pathways yet"
              description="Pathways will appear here once administrators publish them."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(pathways ?? []).map((p) => (
                <Card
                  key={p.id}
                  className={`flex flex-col ${selected === p.id ? "border-brand ring-1 ring-brand/40" : ""}`}
                >
                  <Badge tone="pink">{p.category}</Badge>
                  <h3 className="mt-3 font-semibold text-plum">{p.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-body">{p.tagline}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <SelectPathwayButton
                      pathwayId={p.id}
                      selected={selected === p.id}
                    />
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
