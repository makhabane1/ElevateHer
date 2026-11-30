import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { notFound, redirect } from "next/navigation";
import { Card, Badge, ProgressBar, EmptyState } from "@/components/ui";
import { EnrolButton } from "./enrol-button";
import { BookOpen, Clock, Download, FileText } from "lucide-react";
import Link from "next/link";

export default async function CoursePlayerPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string; lesson?: string }>;
}) {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const { slug } = await params;
  const { error, lesson: lessonParam } = await searchParams;
  const supabase = await createSupabaseServerClient();

  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();
  if (!course) notFound();

  const [{ data: enrolment }, { data: modules }, { data: progress }] =
    await Promise.all([
      supabase
        .from("course_enrolments")
        .select("id, completed_at")
        .eq("user_id", profile.id)
        .eq("course_id", course.id)
        .maybeSingle(),
      supabase
        .from("course_modules")
        .select("*, lessons(*)")
        .eq("course_id", course.id)
        .order("position"),
      supabase
        .from("lesson_progress")
        .select("lesson_id")
        .eq("user_id", profile.id)
        .eq("course_id", course.id),
    ]);

  const doneIds = new Set((progress ?? []).map((p) => p.lesson_id));
  type LessonRow = {
    id: string;
    title: string;
    content: string;
    video_url: string | null;
    resource_url: string | null;
    resource_name: string | null;
    estimated_minutes: number | null;
    challenge: string | null;
    quiz: { question: string; options: string[]; answer: number }[] | null;
  };
  type ModuleRow = {
    id: string;
    title: string;
    position: number;
    lessons: LessonRow[] | null;
  };
  const typedModules = (modules ?? []) as unknown as ModuleRow[];
  const allLessons = typedModules.flatMap((m) => m.lessons ?? []);
  const total = allLessons.length;
  const done = allLessons.filter((l) => doneIds.has(l.id)).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const flat = allLessons;
  const activeLesson = lessonParam
    ? flat.find((l) => l.id === lessonParam)
    : (flat.find((l) => !doneIds.has(l.id)) ?? flat[0]);

  if (!enrolment) {
    return (
      <AppLayout>
        <Card className="max-w-2xl mx-auto text-center py-14">
          <Badge tone="pink">{course.category}</Badge>
          <h1 className="mt-4 text-2xl font-bold">{course.title}</h1>
          <p className="mt-3 text-sm text-body max-w-lg mx-auto">
            {course.description}
          </p>
          <p className="mt-2 text-xs text-body/80">
            {total} lessons · ≈ {course.estimated_hours ?? "?"} hours
          </p>
          <div className="mt-6 flex justify-center">
            <EnrolButton courseId={course.id} slug={course.slug} />
          </div>
        </Card>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </p>
      )}
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        {/* Sidebar */}
        <aside className="space-y-4">
          <Card>
            <Badge tone="pink">{course.category}</Badge>
            <h1 className="mt-2 text-lg font-bold leading-snug">
              {course.title}
            </h1>
            <p className="mt-1 text-xs text-body">
              {done} of {total} lessons complete
            </p>
            <ProgressBar value={pct} className="mt-2" />
            {enrolment.completed_at && (
              <Badge tone="success" className="mt-3">
                Course completed ✓
              </Badge>
            )}
          </Card>
          <Card className="max-h-[70vh] overflow-y-auto">
            <nav aria-label="Course lessons" className="space-y-4">
              {typedModules.map((m, mi) => (
                <div key={m.id}>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand mb-2">
                    Module {mi + 1} · {m.title}
                  </p>
                  <ul className="space-y-1">
                    {(m.lessons ?? []).map((l) => {
                      const isActive = activeLesson?.id === l.id;
                      const isDone = doneIds.has(l.id);
                      return (
                        <li key={l.id}>
                          <Link
                            href={`/learning/${course.slug}?lesson=${l.id}`}
                            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-brand text-white font-medium" : "text-body hover:bg-brand-light"}`}
                            aria-current={isActive ? "page" : undefined}
                          >
                            <span
                              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${isDone ? "bg-emerald-100 text-emerald-700" : isActive ? "bg-white/25 text-white" : "bg-brand-light text-brand"}`}
                            >
                              {isDone ? "✓" : ""}
                            </span>
                            <span className="flex-1">{l.title}</span>
                            {l.estimated_minutes && (
                              <span className="text-[10px] opacity-70">
                                {l.estimated_minutes}m
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </Card>
        </aside>

        {/* Lesson view */}
        <div>
          {activeLesson ? (
            <Card>
              <h2 className="text-xl font-bold">{activeLesson.title}</h2>
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-body">
                {activeLesson.estimated_minutes && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />{" "}
                    {activeLesson.estimated_minutes} min
                  </span>
                )}
              </div>

              {activeLesson.video_url && (
                <div className="mt-5 aspect-video overflow-hidden rounded-xl bg-plum">
                  <iframe
                    src={activeLesson.video_url}
                    title={`${activeLesson.title} video`}
                    className="h-full w-full"
                    allowFullScreen
                  />
                </div>
              )}

              <article className="prose-sm mt-6 space-y-4 text-sm leading-relaxed text-body [&_code]:rounded [&_code]:bg-brand-light [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-plum [&_pre]:p-4 [&_pre]:text-[13px] [&_pre]:text-lavender">
                {activeLesson.content.split("\n").map((line, i) => {
                  if (line.startsWith("## "))
                    return (
                      <h3 key={i} className="pt-2 font-semibold text-plum">
                        {line.slice(3)}
                      </h3>
                    );
                  if (line.startsWith("- "))
                    return (
                      <p key={i} className="pl-4">
                        • {line.slice(2)}
                      </p>
                    );
                  if (line.startsWith("```")) return null;
                  return <p key={i}>{line || " "}</p>;
                })}
              </article>

              {activeLesson.resource_url && (
                <a
                  href={activeLesson.resource_url}
                  download={activeLesson.resource_name ?? true}
                  target="_blank"
                  rel="noopener"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-brand hover:bg-brand-light"
                >
                  <Download className="h-4 w-4" /> Download:{" "}
                  {activeLesson.resource_name ?? "resource"}
                </a>
              )}

              {activeLesson.challenge && (
                <div className="mt-6 rounded-xl border border-pink-blush bg-pink-baby/50 p-5">
                  <h3 className="flex items-center gap-2 font-semibold text-plum">
                    <FileText className="h-4 w-4 text-pink-rose" /> Coding
                    challenge
                  </h3>
                  <p className="mt-2 text-sm text-body">
                    {activeLesson.challenge}
                  </p>
                </div>
              )}

              {activeLesson.quiz && (
                <form
                  action="/learning/quiz"
                  method="post"
                  className="mt-6 rounded-xl border border-line p-5"
                >
                  <input
                    type="hidden"
                    name="lesson_id"
                    value={activeLesson.id}
                  />
                  <input
                    type="hidden"
                    name="quiz"
                    value={JSON.stringify(activeLesson.quiz)}
                  />
                  <h3 className="font-semibold text-plum">Knowledge check</h3>
                  <div className="mt-3 space-y-4">
                    {(
                      activeLesson.quiz as {
                        question: string;
                        options: string[];
                      }[]
                    ).map((qq, qi) => (
                      <fieldset key={qi}>
                        <legend className="text-sm font-medium text-plum mb-1.5">
                          {qq.question}
                        </legend>
                        {qq.options.map((opt, oi) => (
                          <label
                            key={oi}
                            className="flex items-center gap-2 py-1 text-sm text-body"
                          >
                            <input
                              type="radio"
                              name="quiz_answer"
                              value={oi}
                              required={oi === 0}
                              className="accent-[#7047EB]"
                            />{" "}
                            {opt}
                          </label>
                        ))}
                      </fieldset>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="mt-4 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-deep"
                  >
                    Check answers
                  </button>
                </form>
              )}

              <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
                {!doneIds.has(activeLesson.id) ? (
                  <form action="/learning/complete" method="post">
                    <input
                      type="hidden"
                      name="lesson_id"
                      value={activeLesson.id}
                    />
                    <input type="hidden" name="course_id" value={course.id} />
                    <input
                      type="hidden"
                      name="course_slug"
                      value={course.slug}
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-brand px-6 py-2.5 text-sm font-medium text-white shadow-soft hover:bg-brand-deep"
                    >
                      Mark lesson complete
                    </button>
                  </form>
                ) : (
                  <Badge tone="success">Lesson completed ✓</Badge>
                )}
                {(() => {
                  const idx = flat.findIndex((l) => l.id === activeLesson.id);
                  const next = flat[idx + 1];
                  return next ? (
                    <Link
                      href={`/learning/${course.slug}?lesson=${next.id}`}
                      className="text-sm font-medium text-brand hover:underline"
                    >
                      Next lesson →
                    </Link>
                  ) : null;
                })()}
              </div>
            </Card>
          ) : (
            <EmptyState
              icon={<BookOpen className="h-8 w-8" />}
              title="No lessons yet"
              description="This course is being prepared. Check back soon."
            />
          )}
        </div>
      </div>
    </AppLayout>
  );
}
