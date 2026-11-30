import { redirect } from "next/navigation";
import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import {
  Card,
  StatCard,
  Badge,
  ProgressBar,
  EmptyState,
  SectionHeading,
} from "@/components/ui";
import { Button } from "@/components/button";
import {
  BookOpen,
  Compass,
  Users,
  BriefcaseBusiness,
  Flame,
  Award,
  CalendarDays,
  TrendingUp,
} from "lucide-react";
import { format, eachDayOfInterval, subDays } from "date-fns";

export const metadata = { title: "Dashboard — ElevateHer" };

export default async function DashboardPage() {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const supabase = await createSupabaseServerClient();
  const uid = profile.id;

  const [
    prefsRes,
    enrolRes,
    progressRes,
    activityRes,
    sessionsRes,
    certsRes,
    achievementsRes,
    savedRes,
  ] = await Promise.all([
    supabase
      .from("learner_preferences")
      .select("*, pathway:career_pathways(id, title, tagline)")
      .eq("user_id", uid)
      .maybeSingle(),
    supabase
      .from("course_enrolments")
      .select(
        "*, course:courses(id, slug, title, category, level, estimated_hours)",
      )
      .eq("user_id", uid),
    supabase.from("lesson_progress").select("course_id").eq("user_id", uid),
    supabase
      .from("learning_activity")
      .select("kind, detail, occurred_at")
      .eq("user_id", uid)
      .order("occurred_at", { ascending: false })
      .limit(6),
    supabase
      .from("mentorship_sessions")
      .select("id, title, scheduled_at, status")
      .eq("learner_id", uid)
      .eq("status", "scheduled")
      .gte("scheduled_at", new Date().toISOString())
      .order("scheduled_at")
      .limit(3),
    supabase
      .from("certificates")
      .select("id, issued_at, course:courses(title)")
      .eq("user_id", uid),
    supabase
      .from("user_achievements")
      .select("earned_at, achievement:achievements(title, icon, tier)")
      .eq("user_id", uid)
      .order("earned_at", { ascending: false })
      .limit(4),
    supabase
      .from("saved_opportunities")
      .select("id, opportunity:opportunities(title, organisation)")
      .eq("user_id", uid)
      .limit(3),
  ]);

  const prefs = prefsRes.data;
  const enrolments = enrolRes.data ?? [];
  const doneLessonIds = new Set(
    (progressRes.data ?? []).map((r) => r.course_id),
  );
  void doneLessonIds;

  // Per-course lesson totals for accurate progress
  const courseIds = enrolments.map((e) => e.course_id);
  const totals = new Map<string, number>();
  if (courseIds.length) {
    const { data: lessonRows } = await supabase
      .from("lessons")
      .select("course_id")
      .in("course_id", courseIds);
    for (const l of lessonRows ?? [])
      totals.set(l.course_id, (totals.get(l.course_id) ?? 0) + 1);
  }
  const { data: doneRows } = courseIds.length
    ? await supabase
        .from("lesson_progress")
        .select("course_id")
        .eq("user_id", uid)
        .in("course_id", courseIds)
    : { data: [] };
  const done = new Map<string, number>();
  for (const d of doneRows ?? [])
    done.set(d.course_id, (done.get(d.course_id) ?? 0) + 1);

  const inProgress = enrolments.filter((e) => !e.completed_at);
  const completed = enrolments.filter((e) => e.completed_at);
  const overallLessons = Array.from(totals.values()).reduce((a, b) => a + b, 0);
  const overallDone = Array.from(done.values()).reduce((a, b) => a + b, 0);
  const overallPct = overallLessons
    ? Math.round((overallDone / overallLessons) * 100)
    : 0;

  // Learning streak from activity days
  const since = subDays(new Date(), 30);
  const { data: activityDays } = await supabase
    .from("learning_activity")
    .select("occurred_at")
    .eq("user_id", uid)
    .gte("occurred_at", since.toISOString());
  const activeDays = new Set(
    (activityDays ?? []).map((a) =>
      format(new Date(a.occurred_at), "yyyy-MM-dd"),
    ),
  );
  let streak = 0;
  for (let i = 0; i < 30; i++) {
    const day = format(subDays(new Date(), i), "yyyy-MM-dd");
    if (activeDays.has(day)) streak++;
    else if (i > 0) break;
  }

  const days = eachDayOfInterval({
    start: subDays(new Date(), 13),
    end: new Date(),
  });
  const heatmap = days.map((d) => ({
    day: format(d, "EEE d"),
    active: activeDays.has(format(d, "yyyy-MM-dd")),
  }));

  if (!prefs && profile.role === "learner" && !profile.onboarding_completed) redirect("/onboarding");

  type AchievementJoin =
    | { title: string; icon: string; tier: string }
    | { title: string; icon: string; tier: string }[]
    | null;
  const achievementList = (achievementsRes.data ?? []) as {
    earned_at: string;
    achievement: AchievementJoin;
  }[];

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Welcome */}
        <div className="rounded-2xl bg-brand-gradient p-8 text-white shadow-soft">
          <p className="text-sm opacity-90">
            {format(new Date(), "EEEE, d MMMM yyyy")}
          </p>
          <h1 className="mt-1 text-2xl font-bold md:text-3xl">
            Welcome back, {profile.full_name?.split(" ")[0] || "hero"} 👋
          </h1>
          <p className="mt-2 max-w-xl text-sm opacity-90">
            {prefs?.pathway?.title
              ? `You're on the ${prefs.pathway.title} pathway.`
              : "Choose a career pathway to personalise your journey."}{" "}
            {streak > 0 &&
              `You're on a ${streak}-day learning streak. Keep going!`}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button href="/learning" variant="secondary" size="sm">
              <BookOpen className="h-4 w-4" /> Continue learning
            </Button>
            <Button href="/pathways" variant="pink" size="sm">
              <Compass className="h-4 w-4" /> Explore pathways
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Learning progress"
            value={`${overallPct}%`}
            hint={`${overallDone} of ${overallLessons} lessons`}
            icon={<TrendingUp className="h-5 w-5" />}
          />
          <StatCard
            label="Day streak"
            value={streak}
            hint="consecutive learning days"
            icon={<Flame className="h-5 w-5" />}
          />
          <StatCard
            label="Certificates"
            value={certsRes.data?.length ?? 0}
            hint="earned"
            icon={<Award className="h-5 w-5" />}
          />
          <StatCard
            label="Upcoming sessions"
            value={sessionsRes.data?.length ?? 0}
            hint="mentorship"
            icon={<CalendarDays className="h-5 w-5" />}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Courses */}
          <Card className="lg:col-span-2">
            <SectionHeading title="Courses in progress" />
            {inProgress.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="h-8 w-8" />}
                title="No courses yet"
                description="Enrol in your first course and your progress will appear here."
                action={
                  <Button href="/learning" size="sm">
                    Browse the Academy
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-4">
                {inProgress.slice(0, 4).map((e) => {
                  const total = totals.get(e.course_id) ?? 0;
                  const dn = done.get(e.course_id) ?? 0;
                  const pct = total ? Math.round((dn / total) * 100) : 0;
                  return (
                    <li key={e.id}>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div>
                          <a
                            href={`/learning/${e.course?.slug}`}
                            className="font-semibold text-plum hover:text-brand"
                          >
                            {e.course?.title}
                          </a>
                          <p className="text-xs text-body">
                            {e.course?.category} · {e.course?.level}
                          </p>
                        </div>
                        <Badge>{pct}%</Badge>
                      </div>
                      <ProgressBar value={pct} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* Activity heatmap */}
          <Card>
            <h3 className="font-semibold text-plum mb-1">
              Weekly learning activity
            </h3>
            <p className="mb-4 text-xs text-body">Last 14 days</p>
            <div className="grid grid-cols-7 gap-1.5">
              {heatmap.map((d, i) => (
                <div
                  key={i}
                  title={d.day}
                  className={`aspect-square rounded-md ${d.active ? "bg-brand" : "bg-brand-light"}`}
                  aria-label={
                    d.active ? `${d.day}: active` : `${d.day}: inactive`
                  }
                />
              ))}
            </div>
            <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              {(activityRes.data ?? []).slice(0, 3).map((a, i) => (
                <li key={i} className="flex gap-2 text-body">
                  <span className="text-brand">•</span> {a.detail ?? a.kind}
                </li>
              ))}
              {(activityRes.data ?? []).length === 0 && (
                <li className="text-body/70">
                  No activity yet — enrol in a course to begin.
                </li>
              )}
            </ul>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Sessions */}
          <Card>
            <h3 className="font-semibold text-plum mb-4 flex items-center gap-2">
              <Users className="h-4 w-4 text-brand" /> Upcoming mentorship
            </h3>
            {(sessionsRes.data ?? []).length === 0 ? (
              <p className="text-sm text-body">
                No sessions scheduled.{" "}
                <a href="/mentorship" className="text-brand hover:underline">
                  Find a mentor →
                </a>
              </p>
            ) : (
              <ul className="space-y-3 text-sm">
                {sessionsRes.data!.map((s) => (
                  <li
                    key={s.id}
                    className="rounded-xl bg-brand-light/60 px-4 py-3"
                  >
                    <p className="font-medium text-plum">{s.title}</p>
                    <p className="text-xs text-body">
                      {format(new Date(s.scheduled_at), "EEE d MMM, HH:mm")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Achievements */}
          <Card>
            <h3 className="font-semibold text-plum mb-4 flex items-center gap-2">
              <Award className="h-4 w-4 text-pink-rose" /> Recent achievements
            </h3>
            {(achievementsRes.data ?? []).length === 0 ? (
              <p className="text-sm text-body">
                Complete your first lesson to earn an achievement.{" "}
                <a href="/achievements" className="text-brand hover:underline">
                  See all →
                </a>
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {achievementList.map((ua, i) => {
                  const a = Array.isArray(ua.achievement)
                    ? ua.achievement[0]
                    : ua.achievement;
                  return (
                    <li key={i} className="flex items-center gap-3">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-pink-baby text-pink-rose">
                        {a?.icon ?? "award"}
                      </span>
                      <span className="font-medium text-plum">{a?.title}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* Saved opportunities */}
          <Card>
            <h3 className="font-semibold text-plum mb-4 flex items-center gap-2">
              <BriefcaseBusiness className="h-4 w-4 text-brand" /> Saved
              opportunities
            </h3>
            {(savedRes.data ?? []).length === 0 ? (
              <p className="text-sm text-body">
                Nothing saved yet.{" "}
                <a href="/opportunities" className="text-brand hover:underline">
                  Browse opportunities →
                </a>
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {(
                  (savedRes.data ?? []) as {
                    id: string;
                    opportunity:
                      | { title: string; organisation: string }
                      | { title: string; organisation: string }[]
                      | null;
                  }[]
                ).map((s) => {
                  const o = Array.isArray(s.opportunity)
                    ? s.opportunity[0]
                    : s.opportunity;
                  return (
                    <li
                      key={s.id}
                      className="rounded-xl border border-line px-4 py-2.5"
                    >
                      <p className="font-medium text-plum">{o?.title}</p>
                      <p className="text-xs text-body">{o?.organisation}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
