import { SiteLayout } from "@/components/site-layout";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { Badge, Card, SectionHeading } from "@/components/ui";
import { Button } from "@/components/button";
import { BookOpen } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Learning Academy — ElevateHer" };
export const revalidate = 3600;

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

export default async function LearningPublicPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("courses")
    .select("slug, title, description, category, level, estimated_hours")
    .eq("is_published", true)
    .order("title");
  if (category) query = query.eq("category", category);
  if (q) query = query.ilike("title", `%${q}%`);
  const { data: courses } = await query;

  return (
    <SiteLayout>
      <section className="bg-soft-gradient px-4 py-16 text-center">
        <div className="mx-auto max-w-3xl">
          <Badge tone="brand">
            <BookOpen className="h-3.5 w-3.5" /> Learning Academy
          </Badge>
          <h1 className="mt-5 text-4xl font-bold">
            Learn the skills employers want
          </h1>
          <p className="mt-4 text-body">
            Structured courses with written materials, coding challenges and
            quizzes across nine technology categories — beginner to advanced.
            Enrol inside the platform to track your progress and earn
            certificates.
          </p>
          <div className="mt-6">
            <Button href="/join">Browse inside the Academy</Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-8 flex flex-wrap gap-2">
          <Link
            href="/learning-public"
            className={`rounded-full border px-4 py-1.5 text-sm ${!category ? "border-brand bg-brand text-white" : "border-line bg-white text-body hover:border-brand"}`}
          >
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              href={`/learning-public?category=${encodeURIComponent(c)}`}
              className={`rounded-full border px-4 py-1.5 text-sm ${category === c ? "border-brand bg-brand text-white" : "border-line bg-white text-body hover:border-brand"}`}
            >
              {c}
            </Link>
          ))}
        </div>
        <SectionHeading
          title={category ? `${category} courses` : "All courses"}
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(courses ?? []).map((c) => (
            <Link key={c.slug} href={`/learning-public/${c.slug}`}>
              <Card className="h-full transition-shadow hover:shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-pink-baby px-3 py-1 text-xs font-medium text-pink-rose">
                    {c.category}
                  </span>
                  <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-medium capitalize text-brand-deep">
                    {c.level}
                  </span>
                </div>
                <h3 className="mt-3 font-semibold text-plum">{c.title}</h3>
                <p className="mt-1.5 line-clamp-3 text-sm text-body">
                  {c.description}
                </p>
                {c.estimated_hours && (
                  <p className="mt-3 text-xs text-body/80">
                    ≈ {c.estimated_hours} hours
                  </p>
                )}
              </Card>
            </Link>
          ))}
          {(courses ?? []).length === 0 && (
            <p className="text-body">
              No courses published in this category yet.
            </p>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
