import { redirect } from "next/navigation";
import Link from "next/link";
import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Badge, ProgressBar, EmptyState } from "@/components/ui";
import {
  BookOpen,
  Compass,
  Users,
  BriefcaseBusiness,
  Flame,
  Award,
  CalendarDays,
  TrendingUp,
  Sparkles,
  ArrowUpRight,
  Play,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Target,
  Lightbulb,
} from "lucide-react";
import { format, eachDayOfInterval, subDays } from "date-fns";

export const metadata = { title: "Dashboard — ElevateHer" };

export default async function DashboardPage() {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  if (profile.role === "mentor") redirect("/mentorship");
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
    portfolioRes,
    applicationsRes,
    coursesRes,
    opportunitiesRes,
  ] = await Promise.all([
    supabase
      .from("learner_preferences")
      .select("*, pathway:career_pathways(id, title, tagline, category)")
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
    supabase
      .from("portfolio_projects")
      .select("id", { count: "exact", head: true })
      .eq("user_id", uid),
    supabase
      .from("job_applications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", uid),
    supabase
      .from("courses")
      .select("id, slug, title, description, category, level, estimated_hours")
      .eq("is_published", true)
      .order("title"),
    supabase
      .from("opportunities")
      .select(
        "id, title, organisation, opportunity_type, country, experience_level, technology_category, closing_date",
      )
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(30),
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
    weekday: format(d, "EEEEE"),
    date: format(d, "d"),
    active: activeDays.has(format(d, "yyyy-MM-dd")),
  }));

  if (!prefs && profile.role === "learner" && !profile.onboarding_completed)
    redirect("/onboarding");

  type AchievementJoin =
    | { title: string; icon: string; tier: string }
    | { title: string; icon: string; tier: string }[]
    | null;
  const achievementList = (achievementsRes.data ?? []) as {
    earned_at: string;
    achievement: AchievementJoin;
  }[];
  const firstName = profile.full_name?.trim().split(/\s+/)[0] || "there";
  const weekDays = heatmap.slice(-7);
  const weekActive = weekDays.filter((day) => day.active).length;
  const ringLength = 2 * Math.PI * 42;
  const ringOffset = ringLength * (1 - weekActive / 7);
  const firstCourse = inProgress[0]?.course;
  const firstCourseHref = firstCourse?.slug
    ? `/learning/${firstCourse.slug}`
    : "/learning";
  const metrics = [
    {
      label: "Learning progress",
      value: `${overallPct}%`,
      note:
        overallLessons > 0
          ? `${overallDone} of ${overallLessons} lessons`
          : "Your first lesson is waiting",
      icon: <TrendingUp className="h-5 w-5" />,
      color: "bg-violet-50 text-violet-700",
      mark: "bg-violet-500",
    },
    {
      label: "Learning streak",
      value: streak,
      note: streak === 1 ? "day in a row" : "days in a row",
      icon: <Flame className="h-5 w-5" />,
      color: "bg-orange-50 text-orange-600",
      mark: "bg-orange-400",
    },
    {
      label: "Certificates",
      value: certsRes.data?.length ?? 0,
      note: "proof of your progress",
      icon: <Award className="h-5 w-5" />,
      color: "bg-pink-50 text-pink-600",
      mark: "bg-pink-400",
    },
    {
      label: "Upcoming sessions",
      value: sessionsRes.data?.length ?? 0,
      note: "mentor sessions booked",
      icon: <CalendarDays className="h-5 w-5" />,
      color: "bg-sky-50 text-sky-700",
      mark: "bg-sky-400",
    },
  ];
  const portfolioCount = portfolioRes.count ?? 0;
  const applicationCount = applicationsRes.count ?? 0;
  const enrolledCourseIds = new Set(enrolments.map((e) => e.course_id));
  const pathway = Array.isArray(prefs?.pathway)
    ? prefs.pathway[0]
    : prefs?.pathway;
  const goalTerms = [
    pathway?.title,
    pathway?.category,
    prefs?.career_goals,
    ...(prefs?.interests ?? []),
    ...(prefs?.skills ?? []),
  ]
    .flatMap((value) => (value ?? "").toLowerCase().split(/[^a-z0-9]+/))
    .filter((term) => term.length > 2);
  const recommendedCourse = (coursesRes.data ?? [])
    .filter((course) => !enrolledCourseIds.has(course.id))
    .map((course) => {
      const searchable =
        `${course.title} ${course.category} ${course.description}`.toLowerCase();
      const score = goalTerms.reduce(
        (total, term) => total + (searchable.includes(term) ? 1 : 0),
        0,
      );
      return { course, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)[0]?.course;
  const matchedOpportunities = (opportunitiesRes.data ?? [])
    .map((opportunity) => {
      const searchable =
        `${opportunity.title} ${opportunity.opportunity_type} ${opportunity.technology_category ?? ""} ${opportunity.experience_level ?? ""}`.toLowerCase();
      const score =
        goalTerms.reduce(
          (total, term) => total + (searchable.includes(term) ? 1 : 0),
          0,
        ) +
        (profile.country &&
        opportunity.country?.toLowerCase() === profile.country.toLowerCase()
          ? 1
          : 0);
      return { opportunity, score };
    })
    .filter(
      ({ opportunity, score }) =>
        score > 0 &&
        (!opportunity.closing_date ||
          opportunity.closing_date >= format(new Date(), "yyyy-MM-dd")),
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ opportunity }) => opportunity);
  const opportunityReady = completed.length > 0 && portfolioCount > 0;
  const recommendation = !pathway
    ? {
        eyebrow: "Start with your direction",
        title: "Choose a career pathway",
        detail:
          "Pick a path that fits your interests. We’ll use it to surface more relevant learning and opportunities.",
        href: "/pathways",
        action: "Explore pathways",
        icon: <Compass className="h-5 w-5" />,
      }
    : inProgress[0]?.course
      ? {
          eyebrow: "Keep building your skills",
          title: `Continue ${inProgress[0].course.title}`,
          detail: `${done.get(inProgress[0].course_id) ?? 0} of ${totals.get(inProgress[0].course_id) ?? 0} lessons completed${prefs?.career_goals ? ` · working toward: ${prefs.career_goals}` : ""}`,
          href: inProgress[0].course.slug
            ? `/learning/${inProgress[0].course.slug}`
            : "/learning",
          action: "Continue course",
          icon: <BookOpen className="h-5 w-5" />,
        }
      : completed.length > 0 && portfolioCount === 0
        ? {
            eyebrow: "Turn learning into proof",
            title: "Build your first portfolio project",
            detail: `You’ve completed ${completed.length} course${completed.length === 1 ? "" : "s"}. A small project helps show what you can do${pathway?.title ? ` in ${pathway.title}` : ""}.`,
            href: "/portfolio",
            action: "Create a project",
            icon: <FolderKanban className="h-5 w-5" />,
          }
        : opportunityReady
          ? {
              eyebrow: "Put yourself out there",
              title: "Explore opportunities that fit your path",
              detail: `You’ve got learning and project work to show. Browse roles related to ${pathway?.title ?? "your interests"} and track the ones you apply for.`,
              href: pathway?.title
                ? `/opportunities?q=${encodeURIComponent(pathway.title)}`
                : "/opportunities",
              action: "Browse opportunities",
              icon: <BriefcaseBusiness className="h-5 w-5" />,
            }
          : recommendedCourse
            ? {
                eyebrow: "Picked for your pathway",
                title: recommendedCourse.title,
                detail: `${recommendedCourse.category} · ${recommendedCourse.level}${recommendedCourse.estimated_hours ? ` · about ${recommendedCourse.estimated_hours} hours` : ""}${prefs?.career_goals ? ` · goal: ${prefs.career_goals}` : ""}`,
                href: `/learning/${recommendedCourse.slug}`,
                action: "Start this course",
                icon: <BookOpen className="h-5 w-5" />,
              }
            : {
                eyebrow: "Your next step",
                title: "Add a project to your portfolio",
                detail:
                  "Capture something you’ve made, even if it’s a small practice project. You can keep learning and exploring roles at your own pace.",
                href: "/portfolio",
                action: "Open your portfolio",
                icon: <FolderKanban className="h-5 w-5" />,
              };
  const journeySteps = [
    {
      title: "Choose your direction",
      detail: pathway?.title ?? "Pick a pathway that sparks curiosity.",
      href: "/pathways",
      icon: <Compass className="h-5 w-5" />,
      complete: Boolean(pathway?.id),
    },
    {
      title: "Grow your skills",
      detail:
        completed.length > 0
          ? `${completed.length} course${completed.length === 1 ? "" : "s"} completed`
          : firstCourse
            ? `Continue ${firstCourse.title}`
            : "Start with a course that interests you.",
      href: "/learning",
      icon: <BookOpen className="h-5 w-5" />,
      complete: completed.length > 0,
    },
    {
      title: "Show what you can do",
      detail:
        portfolioCount > 0
          ? `${portfolioCount} project${portfolioCount === 1 ? "" : "s"} in your portfolio`
          : "Turn a new skill into a project.",
      href: "/portfolio",
      icon: <FolderKanban className="h-5 w-5" />,
      complete: portfolioCount > 0,
    },
    {
      title: "Make your move",
      detail:
        applicationCount > 0
          ? `${applicationCount} application${applicationCount === 1 ? "" : "s"} tracked`
          : "Find an opportunity and track your application.",
      href: "/opportunities",
      icon: <BriefcaseBusiness className="h-5 w-5" />,
      complete: applicationCount > 0,
    },
  ];
  const nextJourneyStep = journeySteps.findIndex((step) => !step.complete);
  const completedMilestones = journeySteps.filter(
    (step) => step.complete,
  ).length;

  return (
    <AppLayout>
      <div className="space-y-7 pb-10">
        <section className="grid gap-5 rounded-[1.7rem] border-brand/15 bg-gradient-to-br from-brand-light/70 via-white to-pink-baby/50 p-5 shadow-sm sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(250px,.75fr)] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-deep">
              <Lightbulb className="h-4 w-4" /> {recommendation.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-plum">
              {recommendation.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-body">
              {recommendation.detail}
            </p>
            {prefs?.career_goals && (
              <p className="mt-3 inline-flex items-start gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs text-plum">
                <Target className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>
                  <strong>Your goal:</strong> {prefs.career_goals}
                </span>
              </p>
            )}
            <Link
              href={recommendation.href}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-deep"
            >
              {recommendation.action} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="rounded-2xl border-white bg-white/75 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-body">
                  Opportunity readiness
                </p>
                <p
                  className={`mt-1 text-sm font-semibold ${opportunityReady ? "text-emerald-700" : "text-plum"}`}
                >
                  {opportunityReady
                    ? "Learning + project evidence"
                    : `${completed.length}/1 courses · ${portfolioCount}/1 projects`}
                </p>
              </div>
              <span
                className={`grid h-10 w-10 place-items-center rounded-xl ${opportunityReady ? "bg-emerald-50 text-emerald-700" : "bg-warm text-brand"}`}
              >
                {opportunityReady ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <Target className="h-5 w-5" />
                )}
              </span>
            </div>
            <p className="mt-2 text-xs leading-5 text-body">
              {opportunityReady
                ? "You can explore roles now. There’s no need to wait to apply."
                : "A course and a portfolio project can help you tell your story. You can explore opportunities whenever you’re ready."}
            </p>
            {matchedOpportunities.length > 0 ? (
              <ul className="mt-3 space-y-2 border-t border-line pt-3">
                {matchedOpportunities.map((opportunity) => (
                  <li key={opportunity.id} className="text-xs">
                    <Link
                      href={`/opportunities?q=${encodeURIComponent(opportunity.title)}`}
                      className="font-semibold text-plum hover:text-brand"
                    >
                      {opportunity.title}
                    </Link>
                    <span className="text-body">
                      {" "}
                      · {opportunity.organisation}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 border-t border-line pt-3 text-xs text-body">
                No current matches surfaced. Check the full opportunities list
                for new listings.
              </p>
            )}
            <Link
              href="/opportunities"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              Explore all opportunities <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
        <section
          className="relative isolate overflow-hidden rounded-[2rem] px-6 py-7 text-white shadow-[0_24px_70px_-30px_rgba(74,38,128,0.65)] sm:px-9 sm:py-9 lg:px-11 lg:py-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 78% 16%, rgba(255,255,255,.17), transparent 30%), radial-gradient(circle at 5% 100%, rgba(255,141,158,.28), transparent 34%), linear-gradient(118deg, #29183d 0%, #5132a0 57%, #7855d8 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -right-4 -top-16 h-48 w-48 rounded-full border border-white/10"
          />
          <div className="relative grid gap-8 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,.8fr)] xl:items-center">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85">
                <Sparkles className="h-3.5 w-3.5 text-pink-200" />
                Your growth, your pace
              </p>
              <p className="mt-6 text-sm font-medium text-white/70">
                {format(new Date(), "EEEE, d MMMM yyyy")}
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Welcome back,
                <span className="block text-pink-200">{firstName}.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
                {pathway?.title
                  ? `You’re building toward ${pathway.title}. ${prefs?.career_goals ? `Your goal: ${prefs.career_goals}. ` : ""}Every lesson, project, and conversation moves you forward.`
                  : "Your next chapter in tech starts with one small step. Pick a pathway and make it your own."}
              </p>
              {prefs?.pathway?.title && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/10 px-3 py-2 text-sm text-white/90">
                  <Compass className="h-4 w-4 text-pink-200" />
                  <span>{prefs.pathway.title}</span>
                  {prefs.pathway.tagline && (
                    <span className="hidden text-white/50 sm:inline">
                      · {prefs.pathway.tagline}
                    </span>
                  )}
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={firstCourseHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-plum shadow-lg transition hover:-translate-y-0.5 hover:bg-pink-50"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {firstCourse ? "Continue learning" : "Find your first course"}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pathways"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Explore pathways
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-[1.6rem] border border-white/15 bg-white/[0.09] p-5 shadow-xl backdrop-blur-md sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/65">
                    Your weekly momentum
                  </p>
                  <p className="mt-1 text-sm text-white/80">
                    Progress is built one day at a time.
                  </p>
                </div>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-pink-200/15 text-pink-100">
                  <Flame className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-5 flex items-center gap-5">
                <div className="relative h-28 w-28 shrink-0">
                  <svg
                    viewBox="0 0 100 100"
                    className="h-full w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="rgba(255,255,255,.18)"
                      strokeWidth="7"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="#fbcfe8"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={ringLength}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold leading-none">
                      {weekActive}
                    </span>
                    <span className="mt-1 text-[10px] uppercase tracking-wider text-white/65">
                      of 7 days
                    </span>
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-semibold text-white">
                    {streak > 0
                      ? `${streak}-day streak`
                      : weekActive > 0
                        ? "Nice momentum"
                        : "A fresh start"}
                  </p>
                  <p className="mt-1 text-sm leading-5 text-white/70">
                    {streak > 0
                      ? "You’re showing up for your future. Keep the rhythm going."
                      : "A few focused minutes today can move your goals forward."}
                  </p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-7 gap-2">
                {weekDays.map((day, index) => (
                  <div
                    key={day.day}
                    className="flex flex-col items-center gap-1.5"
                    title={`${day.day}: ${day.active ? "learning activity" : "no activity"}`}
                  >
                    <span className="text-[10px] font-medium uppercase text-white/50">
                      {day.weekday}
                    </span>
                    <span
                      className={`grid h-7 w-7 place-items-center rounded-lg text-[11px] font-semibold ${
                        day.active
                          ? "bg-pink-200 text-plum"
                          : index === weekDays.length - 1
                            ? "border border-white/40 bg-white/10 text-white"
                            : "bg-white/10 text-white/55"
                      }`}
                      aria-label={`${day.day}: ${day.active ? "active" : "inactive"}`}
                    >
                      {day.date}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Your progress">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                At a glance
              </p>
              <h2 className="mt-1 text-xl font-bold text-plum">
                Look how far you’ve come
              </h2>
            </div>
            {completed.length > 0 && (
              <Badge tone="success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {completed.length} course{completed.length === 1 ? "" : "s"}{" "}
                completed
              </Badge>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="group relative overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-card sm:p-5"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-4 left-0 w-1 rounded-r-full ${metric.mark}`}
                />
                <div className="flex items-start justify-between gap-3 pl-2">
                  <div>
                    <p className="text-sm font-medium text-body">
                      {metric.label}
                    </p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-plum">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-xs text-body/75">{metric.note}</p>
                  </div>
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-xl ${metric.color}`}
                  >
                    {metric.icon}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[1.7rem] border border-line bg-gradient-to-br from-white via-white to-pink-50/70 p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                The bigger picture
              </p>
              <h2 className="mt-1 text-xl font-bold text-plum">
                Your journey, one milestone at a time
              </h2>
              <p className="mt-1 text-sm text-body">
                There’s no single route into tech. This is yours to shape.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-2">
              <div className="flex items-center gap-1" aria-hidden="true">
                {journeySteps.map((step, index) => (
                  <span
                    key={step.title}
                    className={`h-1.5 w-5 rounded-full ${
                      step.complete
                        ? "bg-emerald-400"
                        : index === nextJourneyStep
                          ? "bg-brand"
                          : "bg-line"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-plum">
                {completedMilestones} of {journeySteps.length} milestones
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {journeySteps.map((step, index) => {
              const isNext = index === nextJourneyStep;
              return (
                <Link
                  key={step.title}
                  href={step.href}
                  aria-current={isNext ? "step" : undefined}
                  className={`group relative flex min-h-44 flex-col rounded-2xl border p-4 transition duration-200 hover:-translate-y-1 hover:shadow-card ${
                    step.complete
                      ? "border-emerald-200 bg-emerald-50/50"
                      : isNext
                        ? "border-brand/35 bg-brand-light/60 shadow-sm"
                        : "border-line bg-white/70 hover:border-brand/25"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`grid h-10 w-10 place-items-center rounded-xl ${
                        step.complete
                          ? "bg-white text-emerald-600"
                          : isNext
                            ? "bg-brand text-white shadow-sm"
                            : "bg-warm text-body"
                      }`}
                    >
                      {step.complete ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        step.icon
                      )}
                    </span>
                    <span className="text-xs font-bold tracking-widest text-body/40">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-plum">
                    {step.title}
                  </h3>
                  <p className="mt-1 flex-1 text-xs leading-5 text-body">
                    {step.detail}
                  </p>
                  <span
                    className={`mt-3 inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      step.complete
                        ? "bg-white text-emerald-700"
                        : isNext
                          ? "bg-white text-brand-deep"
                          : "bg-warm text-body/70"
                    }`}
                  >
                    {step.complete
                      ? "In your story"
                      : isNext
                        ? "A good next step"
                        : "Whenever you’re ready"}
                    <ArrowUpRight className="h-3 w-3 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,.85fr)]">
          <section className="rounded-[1.7rem] border border-line bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                  Keep your momentum
                </p>
                <h2 className="mt-1 text-xl font-bold text-plum">
                  Learning in motion
                </h2>
                <p className="mt-1 text-sm text-body">
                  {inProgress.length > 0
                    ? `${inProgress.length} course${inProgress.length === 1 ? "" : "s"} on your learning path`
                    : "Your next skill is closer than you think."}
                </p>
              </div>
              <Link
                href="/learning"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-deep"
              >
                Explore Academy <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            {inProgress.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="h-8 w-8" />}
                title="Make your first move"
                description="Choose a course that interests you. Your lessons and progress will find a home here."
                action={
                  <Link
                    href="/learning"
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-deep"
                  >
                    Browse learning paths <ArrowUpRight className="h-4 w-4" />
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-3">
                {inProgress.slice(0, 4).map((enrolment) => {
                  const total = totals.get(enrolment.course_id) ?? 0;
                  const lessonCount = done.get(enrolment.course_id) ?? 0;
                  const pct = total
                    ? Math.round((lessonCount / total) * 100)
                    : 0;
                  const href = enrolment.course?.slug
                    ? `/learning/${enrolment.course.slug}`
                    : "/learning";
                  return (
                    <li
                      key={enrolment.id}
                      className="group flex items-center gap-3 rounded-2xl border border-line bg-warm/60 p-3 transition hover:border-brand/30 hover:bg-brand-light/30 sm:gap-4 sm:p-4"
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-light text-brand transition group-hover:bg-white">
                        <BookOpen className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={href}
                              className="block truncate text-sm font-semibold text-plum hover:text-brand sm:text-base"
                            >
                              {enrolment.course?.title ?? "Untitled course"}
                            </Link>
                            <p className="mt-0.5 text-xs text-body">
                              {[
                                enrolment.course?.category,
                                enrolment.course?.level,
                              ]
                                .filter(Boolean)
                                .join(" · ") || "Your learning journey"}
                            </p>
                          </div>
                          <Badge>{pct}%</Badge>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <ProgressBar value={pct} className="h-1.5" />
                          <span className="shrink-0 text-[11px] text-body/70">
                            {lessonCount}/{total}
                          </span>
                        </div>
                      </div>
                      <Link
                        href={href}
                        aria-label={`Continue ${enrolment.course?.title ?? "course"}`}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-body/50 transition hover:bg-white hover:text-brand"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rounded-[1.7rem] border border-line bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pink-rose">
                  Little steps count
                </p>
                <h2 className="mt-1 text-xl font-bold text-plum">
                  Your learning rhythm
                </h2>
                <p className="mt-1 text-sm text-body">Activity over 14 days</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-pink-baby text-pink-rose">
                <CalendarDays className="h-5 w-5" />
              </span>
            </div>
            <div className="mt-5 grid grid-cols-7 gap-x-2 gap-y-3">
              {heatmap.map((day) => (
                <div
                  key={day.day}
                  className="flex flex-col items-center gap-1.5"
                  title={`${day.day}: ${day.active ? "active" : "no activity"}`}
                >
                  <span className="text-[10px] font-medium uppercase text-body/55">
                    {day.weekday}
                  </span>
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-xl text-xs font-semibold transition ${
                      day.active
                        ? "bg-brand text-white shadow-sm"
                        : "bg-brand-light/70 text-body/55"
                    }`}
                    aria-label={`${day.day}: ${day.active ? "active" : "inactive"}`}
                  >
                    {day.date}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
              <span className="text-xs text-body">
                {heatmap.filter((day) => day.active).length} active days
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-body/70">
                <span className="h-2.5 w-2.5 rounded-sm bg-brand" /> Learning
                day
              </span>
            </div>
            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-body/70">
                Recent moments
              </h3>
              {(activityRes.data ?? []).length === 0 ? (
                <p className="mt-2 rounded-xl bg-warm px-3 py-3 text-xs leading-5 text-body">
                  Your first lesson will start a story worth celebrating.
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {(activityRes.data ?? [])
                    .slice(0, 3)
                    .map((activity, index) => (
                      <li
                        key={`${activity.occurred_at}-${index}`}
                        className="flex items-start gap-2 text-xs leading-5 text-body"
                      >
                        <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-pink-rose" />
                        <span className="line-clamp-2">
                          {activity.detail ?? activity.kind}
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
                Your support system
              </p>
              <h2 className="mt-1 text-xl font-bold text-plum">
                Good things are growing
              </h2>
            </div>
            <span className="hidden text-xs text-body sm:block">
              Keep your goals in sight
            </span>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <section className="rounded-[1.6rem] border border-line bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-50 text-sky-700">
                  <Users className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-plum">Mentor moments</h3>
                  <p className="text-xs text-body">People in your corner</p>
                </div>
              </div>
              {(sessionsRes.data ?? []).length === 0 ? (
                <div className="mt-4 rounded-xl bg-warm p-3">
                  <p className="text-sm text-body">No sessions booked yet.</p>
                  <Link
                    href="/mentorship"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                  >
                    Find a mentor <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {(sessionsRes.data ?? []).map((session) => (
                    <li
                      key={session.id}
                      className="rounded-xl bg-sky-50/70 px-3 py-2.5"
                    >
                      <p className="text-sm font-semibold text-plum">
                        {session.title}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-body">
                        <Clock3 className="h-3.5 w-3.5" />
                        {format(
                          new Date(session.scheduled_at),
                          "EEE d MMM, HH:mm",
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-[1.6rem] border border-line bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pink-baby text-pink-rose">
                  <Award className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold leading-tight text-plum">
                    Little wins
                  </h3>
                  <p className="mt-1 text-xs leading-tight text-body">
                    Your latest achievements
                  </p>
                </div>
              </div>
              {achievementList.length === 0 ? (
                <div className="mt-4 rounded-xl bg-warm p-3">
                  <p className="text-sm text-body">
                    Your first achievement is waiting to be earned.
                  </p>
                  <Link
                    href="/achievements"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                  >
                    See what you can earn{" "}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {achievementList.map((userAchievement, index) => {
                    const achievement = Array.isArray(
                      userAchievement.achievement,
                    )
                      ? userAchievement.achievement[0]
                      : userAchievement.achievement;
                    return (
                      <li
                        key={`${userAchievement.earned_at}-${index}`}
                        className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-pink-50/60 px-3 py-2.5"
                      >
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-sm text-pink-rose">
                          {achievement?.icon ?? "★"}
                        </span>
                        <span className="min-w-0 break-words text-sm font-medium leading-snug text-plum">
                          {achievement?.title ?? "Achievement"}
                        </span>
                        {achievement?.tier && (
                          <Badge tone="pink" className="whitespace-nowrap">
                            {achievement.tier}
                          </Badge>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="rounded-[1.6rem] border border-line bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700">
                  <BriefcaseBusiness className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-plum">Open doors</h3>
                  <p className="text-xs text-body">Saved opportunities</p>
                </div>
              </div>
              {(savedRes.data ?? []).length === 0 ? (
                <div className="mt-4 rounded-xl bg-warm p-3">
                  <p className="text-sm text-body">
                    Save roles and programmes you want to explore.
                  </p>
                  <Link
                    href="/opportunities"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                  >
                    Browse opportunities{" "}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {(
                    (savedRes.data ?? []) as {
                      id: string;
                      opportunity:
                        | { title: string; organisation: string }
                        | { title: string; organisation: string }[]
                        | null;
                    }[]
                  ).map((saved) => {
                    const opportunity = Array.isArray(saved.opportunity)
                      ? saved.opportunity[0]
                      : saved.opportunity;
                    return (
                      <li
                        key={saved.id}
                        className="rounded-xl bg-amber-50/60 px-3 py-2.5"
                      >
                        <p className="truncate text-sm font-semibold text-plum">
                          {opportunity?.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-body">
                          {opportunity?.organisation}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
