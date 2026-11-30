import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState, SectionHeading } from "@/components/ui";
import { Button } from "@/components/button";
import { BookOpen, Search } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "My Learning — ElevateHer" };

const CATEGORIES = [
  "Software Development",
  "Data Science and Analytics",
  "Artificial Intelligence",
  "Cybersecurity",
  "UI/UX Design",
  "Cloud Computing",
  "Digital Business",
  "Product Management",
  "IT Fundamentals",
];
const LEVELS = ["beginner", "intermediate", "advanced"];

export default async function LearningPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; level?: string; q?: string }>;
}) {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const { category, level, q } = await searchParams;
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("courses")
    .select("*")
    .eq("is_published", true)
    .order("title");
  if (category) query = query.eq("category", category);
  if (level) query = query.eq("level", level);
  if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  const [{ data: courses }, { data: enrolments }] = await Promise.all([
    query,
    supabase
      .from("course_enrolments")
      .select("course_id, completed_at")
      .eq("user_id", profile.id),
  ]);

  const enrolMap = new Map((enrolments ?? []).map((e) => [e.course_id, e]));
  const enrolled = (courses ?? []).filter((c) => enrolMap.has(c.id));
  const available = (courses ?? []).filter((c) => !enrolMap.has(c.id));

  const qs = (over: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const merged = { category, level, q, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `/learning?${s}` : "/learning";
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Learning Academy</h1>
            <p className="mt-1 text-sm text-body">
              Structured courses with lessons, challenges and quizzes.
            </p>
          </div>
          <form action="/learning" className="flex gap-2">
            <input
              name="q"
              defaultValue={q}
              placeholder="Search courses…"
              aria-label="Search courses"
              className="rounded-xl border border-line bg-white px-4 py-2 text-sm w-56"
            />
            <Button size="sm" type="submit">
              <Search className="h-4 w-4" /> Search
            </Button>
          </form>
        </div>

        {/* Filters */}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Link
              href={qs({ category: undefined })}
              className={`rounded-full border px-3.5 py-1.5 text-xs ${!category ? "border-brand bg-brand text-white" : "border-line bg-white text-body"}`}
            >
              All categories
            </Link>
            {CATEGORIES.map((c) => (
              <Link
                key={c}
                href={qs({ category: c })}
                className={`rounded-full border px-3.5 py-1.5 text-xs ${category === c ? "border-brand bg-brand text-white" : "border-line bg-white text-body"}`}
              >
                {c}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={qs({ level: undefined })}
              className={`rounded-full border px-3.5 py-1.5 text-xs ${!level ? "border-pink-rose bg-pink-rose text-white" : "border-line bg-white text-body"}`}
            >
              All levels
            </Link>
            {LEVELS.map((l) => (
              <Link
                key={l}
                href={qs({ level: l })}
                className={`rounded-full border px-3.5 py-1.5 text-xs capitalize ${level === l ? "border-pink-rose bg-pink-rose text-white" : "border-line bg-white text-body"}`}
              >
                {l}
              </Link>
            ))}
          </div>
        </div>

        {/* My courses */}
        {enrolled.length > 0 && (
          <section>
            <SectionHeading title="My courses" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {enrolled.map((c) => {
                const e = enrolMap.get(c.id)!;
                return (
                  <Card key={c.id}>
                    <div className="flex items-start justify-between gap-2">
                      <Badge tone="pink">{c.category}</Badge>
                      {e.completed_at ? (
                        <Badge tone="success">Completed</Badge>
                      ) : (
                        <Badge tone="brand">In progress</Badge>
                      )}
                    </div>
                    <h3 className="mt-3 font-semibold text-plum">{c.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-body">
                      {c.description}
                    </p>
                    <Button
                      href={`/learning/${c.slug}`}
                      size="sm"
                      className="mt-4"
                    >
                      {e.completed_at ? "Review course" : "Continue"}
                    </Button>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Catalogue */}
        <section>
          <SectionHeading
            title={enrolled.length ? "Discover more" : "Course catalogue"}
          />
          {available.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-8 w-8" />}
              title="No courses found"
              description="Try different filters or check back soon — new courses are added regularly."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {available.map((c) => (
                <Card key={c.id} className="flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Badge tone="pink">{c.category}</Badge>
                    <Badge className="capitalize">{c.level}</Badge>
                  </div>
                  <h3 className="mt-3 font-semibold text-plum">{c.title}</h3>
                  <p className="mt-1.5 line-clamp-3 flex-1 text-sm text-body">
                    {c.description}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Button href={`/learning/${c.slug}`} size="sm">
                      View course
                    </Button>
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
