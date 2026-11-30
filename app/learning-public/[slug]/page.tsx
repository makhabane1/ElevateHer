import { SiteLayout } from "@/components/site-layout";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import { Badge, Card } from "@/components/ui";
import { Button } from "@/components/button";
import { BookOpen, Clock } from "lucide-react";

export const revalidate = 3600;

export default async function CoursePublicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();
  if (!course) notFound();
  const { data: modules } = await supabase
    .from("course_modules")
    .select("*, lessons(id, title, estimated_minutes)")
    .eq("course_id", course.id)
    .order("position");

  const lessonCount = (modules ?? []).reduce(
    (a, m) => a + (m.lessons?.length ?? 0),
    0,
  );

  return (
    <SiteLayout>
      <section className="bg-soft-gradient px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="pink">{course.category}</Badge>
            <Badge tone="brand" className="capitalize">
              {course.level}
            </Badge>
          </div>
          <h1 className="mt-4 text-3xl font-bold md:text-4xl">
            {course.title}
          </h1>
          <p className="mt-3 max-w-2xl text-body">{course.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-body">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-brand" /> {lessonCount} lessons
              · {(modules ?? []).length} modules
            </span>
            {course.estimated_hours && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-brand" /> ≈{" "}
                {course.estimated_hours} hours
              </span>
            )}
          </div>
          <div className="mt-6">
            <Button href="/join">Enrol to start learning</Button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-4 py-12">
        <h2 className="mb-6 text-xl font-bold">What you&apos;ll learn</h2>
        <div className="space-y-6">
          {(modules ?? []).map((m, i) => (
            <Card key={m.id}>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                Module {i + 1}
              </p>
              <h3 className="mt-1 font-semibold text-plum">{m.title}</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-body">
                {(m.lessons ?? []).map(
                  (l: {
                    id: string;
                    title: string;
                    estimated_minutes: number | null;
                  }) => (
                    <li key={l.id} className="flex justify-between">
                      <span>• {l.title}</span>
                      {l.estimated_minutes && (
                        <span className="text-body/70">
                          {l.estimated_minutes} min
                        </span>
                      )}
                    </li>
                  ),
                )}
              </ul>
            </Card>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
