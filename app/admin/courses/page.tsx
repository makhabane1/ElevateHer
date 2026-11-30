import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState } from "@/components/ui";
import { createCourse, toggleCoursePublished, addModule, addLesson } from "../actions";

export const metadata = { title: "Admin · Courses — ElevateHer" };

export default async function AdminCoursesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireRole("admin");
  const { error: pageError } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: courses } = await supabase.from("courses").select("*").order("created_at", { ascending: false });
  const { data: modules } = await supabase.from("course_modules").select("*, lessons(count)").order("position");

  return (
    <AppLayout>
      <div className="space-y-8">
        {pageError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{pageError}</p>}
        <div>
          <h1 className="text-2xl font-bold">Courses</h1>
          <p className="mt-1 text-sm text-body">Create courses, add modules and lessons, then publish when ready.</p>
        </div>

        {/* Create course */}
        <Card>
          <h3 className="font-semibold text-plum">Create a course</h3>
          <form action="/admin/courses/create" method="post" className="mt-3 grid gap-2 sm:grid-cols-2">
            <input name="title" required placeholder="Course title" className="rounded-xl border border-line px-3 py-2 text-sm" />
            <select name="category" className="rounded-xl border border-line px-3 py-2 text-sm" aria-label="Category">
              {["Software Development", "Data Science and Analytics", "Artificial Intelligence", "Cybersecurity", "UI/UX Design", "Cloud Computing", "Digital Business", "Product Management", "IT Fundamentals"].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select name="level" className="rounded-xl border border-line px-3 py-2 text-sm" aria-label="Level">
              <option value="beginner">beginner</option>
              <option value="intermediate">intermediate</option>
              <option value="advanced">advanced</option>
            </select>
            <input name="estimated_hours" type="number" min={0} placeholder="Estimated hours" className="rounded-xl border border-line px-3 py-2 text-sm" />
            <textarea name="description" required rows={3} placeholder="Course description (min 20 characters)" className="rounded-xl border border-line px-3 py-2 text-sm sm:col-span-2" />
            <button className="rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white sm:col-span-2 sm:w-40">Create course</button>
          </form>
        </Card>

        {/* List */}
        {(courses ?? []).length === 0 ? (
          <EmptyState title="No courses yet" description="Create your first course above." />
        ) : (
          <div className="space-y-4">
            {(courses ?? []).map((c) => {
              const cModules = (modules ?? []).filter((m) => m.course_id === c.id);
              return (
                <Card key={c.id}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-plum">{c.title}</h3>
                        <Badge tone={c.is_published ? "success" : "warn"}>{c.is_published ? "Published" : "Draft"}</Badge>
                      </div>
                      <p className="text-xs text-body">{c.category} · {c.level}</p>
                    </div>
                    <form action="/admin/courses/toggle" method="post">
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="is_published" value={String(c.is_published)} />
                      <button className="rounded-xl border border-line px-4 py-2 text-sm font-medium text-body hover:bg-brand-light">{c.is_published ? "Unpublish" : "Publish"}</button>
                    </form>
                  </div>

                  {/* Modules */}
                  <div className="mt-4 space-y-3 border-t border-line pt-4">
                    {cModules.map((m) => (
                      <div key={m.id} className="rounded-xl bg-warm p-3">
                        <p className="text-sm font-medium text-plum">{m.title} <span className="text-xs text-body/70">({(m.lessons as { count: number }[] | null)?.[0]?.count ?? 0} lessons)</span></p>
                        <form action="/admin/courses/lesson" method="post" className="mt-2 grid gap-2 sm:grid-cols-[1fr_140px]">
                          <input type="hidden" name="module_id" value={m.id} />
                          <input type="hidden" name="course_id" value={c.id} />
                          <input name="title" required placeholder="Lesson title" className="rounded-lg border border-line px-3 py-1.5 text-xs" />
                          <input name="video_url" type="url" placeholder="Video URL (optional)" className="rounded-lg border border-line px-3 py-1.5 text-xs" />
                          <textarea name="content" required rows={2} placeholder="Lesson content (markdown-ish, min 10 chars)" className="rounded-lg border border-line px-3 py-1.5 text-xs sm:col-span-2" />
                          <button className="rounded-lg bg-brand-light px-3 py-1.5 text-xs font-medium text-brand-deep sm:col-span-2 sm:w-36">Add lesson</button>
                        </form>
                      </div>
                    ))}
                    <form action="/admin/courses/module" method="post" className="flex gap-2">
                      <input type="hidden" name="course_id" value={c.id} />
                      <input name="title" required placeholder="New module title" className="flex-1 rounded-lg border border-line px-3 py-1.5 text-xs" />
                      <button className="rounded-lg bg-pink-blush px-3 py-1.5 text-xs font-medium text-plum">Add module</button>
                    </form>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
