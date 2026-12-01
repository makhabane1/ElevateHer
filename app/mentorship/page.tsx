import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState, SectionHeading } from "@/components/ui";
import {
  Users,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Search,
} from "lucide-react";
import { format } from "date-fns";
import {
  MentorProfileForm,
  RequestForm,
  ScheduleForm,
  NotesForm,
  GoalForm,
} from "./forms";

export const metadata = { title: "Mentorship — ElevateHer" };

export default async function MentorshipPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; q?: string }>;
}) {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const { error: pageError, q } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const uid = profile.id;

  const [
    { data: myMentorProfile },
    { data: mentors },
    { data: myRequests },
    { data: sessions },
    { data: goals },
  ] = await Promise.all([
    supabase
      .from("mentor_profiles")
      .select("*")
      .eq("user_id", uid)
      .maybeSingle(),
    supabase
      .from("mentor_profiles")
      .select("*, profile:profiles(full_name, avatar_url)")
      .eq("is_approved", true)
      .neq("user_id", uid)
      .order("created_at"),
    supabase
      .from("mentorship_requests")
      .select("*")
      .eq("learner_id", uid),
    supabase
      .from("mentorship_sessions")
      .select("*")
      .eq("learner_id", uid),
    supabase.from("mentorship_goals").select("*"),
  ]);

  // Fix mentor-side request lookup with a proper query
  const { data: mentorOwned } = myMentorProfile
    ? await supabase
        .from("mentorship_requests")
        .select("*")
        .eq("mentor_id", myMentorProfile.id)
    : { data: null };
  const { data: mentorSessions } = myMentorProfile
    ? await supabase
        .from("mentorship_sessions")
        .select("*")
        .eq("mentor_id", myMentorProfile.id)
    : { data: null };
  const allRequests = [...(myRequests ?? []), ...(mentorOwned ?? [])].filter(
    (r, i, arr) => arr.findIndex((x) => x.id === r.id) === i,
  );
  const allSessions = [...(sessions ?? []), ...(mentorSessions ?? [])].filter(
    (s, i, arr) => arr.findIndex((x) => x.id === s.id) === i,
  );

  const filteredMentors = (mentors ?? []).filter(
    (m) =>
      !q ||
      (m.expertise as string[]).some((e) =>
        e.toLowerCase().includes(q.toLowerCase()),
      ) ||
      (m.profile && Array.isArray(m.profile)
        ? m.profile[0]?.full_name?.toLowerCase().includes(q.toLowerCase())
        : (m.profile as { full_name?: string } | null)?.full_name
            ?.toLowerCase()
            .includes(q.toLowerCase())),
  );

  const pendingForMe = allRequests.filter(
    (r) => r.status === "pending" && r.mentor_id === myMentorProfile?.id,
  );
  const myActive = allRequests.filter((r) => r.status === "approved");
  const mySessions = allSessions.filter((s) => s.status === "scheduled");
  const pendingGoals = (goals ?? []).filter((g) =>
    myActive.some((r) => r.id === g.request_id),
  );

  return (
    <AppLayout>
      <div className="space-y-8">
        {pageError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {pageError}
          </p>
        )}
        <div>
          <h1 className="text-2xl font-bold">
            {profile.role === "mentor" ? "Mentor Dashboard" : "Mentorship Hub"}
          </h1>
          <p className="mt-1 text-sm text-body">
            {profile.role === "mentor"
              ? "Manage your mentor profile, learner requests, sessions and goals."
              : "Find mentors, manage requests, schedule sessions and track goals."}
          </p>
        </div>

        {/* Mentor profile management */}
        {profile.role === "mentor" && (
          <Card>
            <SectionHeading
              title="My mentor profile"
              description="Your profile appears in the directory once approved by an administrator."
            />
            <MentorProfileForm initial={myMentorProfile} />
            {myMentorProfile && (
              <p className="mt-4 text-sm">
                {myMentorProfile.is_approved ? (
                  <Badge tone="success">Approved — visible in directory</Badge>
                ) : (
                  <Badge tone="warn">Awaiting admin approval</Badge>
                )}
              </p>
            )}
          </Card>
        )}

        {/* Requests needing my response (as mentor) */}
        {pendingForMe.length > 0 && (
          <Card>
            <SectionHeading
              title="Mentorship requests"
              description="Learners asking for your mentorship."
            />
            <ul className="space-y-4">
              {pendingForMe.map((r) => (
                <li key={r.id} className="rounded-xl border border-line p-4">
                  <form
                    action="/mentorship/respond"
                    method="post"
                    className="flex flex-wrap items-center gap-2"
                  >
                    <p className="flex-1 text-sm text-body">
                      {r.message || "No message provided."}
                    </p>
                    <input type="hidden" name="request_id" value={r.id} />
                    <button
                      name="decision"
                      value="approved"
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Approve
                    </button>
                    <button
                      name="decision"
                      value="rejected"
                      className="inline-flex items-center gap-1 rounded-xl border border-line px-4 py-2 text-sm font-medium text-body hover:bg-pink-baby"
                    >
                      <XCircle className="h-4 w-4" /> Decline
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Active mentorships */}
        <section>
          <SectionHeading title="My mentorships" />
          {myActive.length === 0 ? (
            <EmptyState
              icon={<Users className="h-8 w-8" />}
              title="No active mentorships"
              description="Send a request to a mentor below, and once approved your sessions and goals will appear here."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {myActive.map((r) => (
                <Card key={r.id}>
                  <Badge tone="success">Active</Badge>
                  <div className="mt-3">
                    <h3 className="text-sm font-semibold text-plum">
                      Mentorship goals
                    </h3>
                    <ul className="mt-2 space-y-1.5">
                      {pendingGoals
                        .filter((g) => g.request_id === r.id)
                        .map((g) => (
                          <li key={g.id}>
                            <form
                              action="/mentorship/goal"
                              method="post"
                              className="flex items-center gap-2 text-sm"
                            >
                              <input
                                type="hidden"
                                name="goal_id"
                                value={g.id}
                              />
                              <input
                                type="hidden"
                                name="is_done"
                                value={String(g.is_done)}
                              />
                              <button
                                className={`grid h-5 w-5 place-items-center rounded border ${g.is_done ? "border-emerald-500 bg-emerald-500 text-white" : "border-line"}`}
                                aria-label={
                                  g.is_done
                                    ? "Mark incomplete"
                                    : "Mark complete"
                                }
                              >
                                ✓
                              </button>
                              <span
                                className={
                                  g.is_done
                                    ? "line-through text-body/60"
                                    : "text-plum"
                                }
                              >
                                {g.title}
                              </span>
                            </form>
                          </li>
                        ))}
                      {pendingGoals.filter((g) => g.request_id === r.id)
                        .length === 0 && (
                        <li className="text-xs text-body/70">No goals yet.</li>
                      )}
                    </ul>
                    <GoalForm requestId={r.id} />
                  </div>
                  <div className="mt-4 border-t border-line pt-4">
                    <ScheduleForm requestId={r.id} />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Sessions */}
        <section>
          <SectionHeading title="Sessions" />
          {mySessions.length === 0 ? (
            <p className="text-sm text-body">No sessions scheduled yet.</p>
          ) : (
            <div className="space-y-3">
              {mySessions.map((s) => (
                <Card key={s.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-plum">{s.title}</p>
                      <p className="flex items-center gap-1.5 text-xs text-body">
                        <CalendarDays className="h-3.5 w-3.5" />{" "}
                        {format(
                          new Date(s.scheduled_at),
                          "EEE d MMM yyyy, HH:mm",
                        )}
                      </p>
                      {s.meeting_url && (
                        <a
                          href={s.meeting_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-brand hover:underline"
                        >
                          Join meeting →
                        </a>
                      )}
                    </div>
                    <NotesForm session={s} />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Directory */}
        <section>
          <div className="flex items-end justify-between gap-4">
            <SectionHeading
              title="Find a mentor"
              description="Approved mentors ready to support you."
            />
            <form action="/mentorship" className="flex gap-2">
              <input
                name="q"
                defaultValue={q}
                placeholder="Search expertise…"
                aria-label="Search mentors"
                className="w-48 rounded-xl border border-line bg-white px-3 py-2 text-sm"
              />
              <button className="inline-flex items-center gap-1 rounded-xl bg-brand px-3 py-2 text-sm text-white">
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>
          {filteredMentors.length === 0 ? (
            <EmptyState
              icon={<Users className="h-8 w-8" />}
              title="No mentors found"
              description="Try a different search, or check back as our mentor community grows."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMentors.map((m) => {
                const prof = Array.isArray(m.profile)
                  ? m.profile[0]
                  : m.profile;
                return (
                  <Card key={m.id}>
                    <div className="flex items-center gap-3">
                      {m.is_accepting_mentees ? (
                        <Badge tone="success">Accepting mentees</Badge>
                      ) : (
                        <Badge tone="neutral">Not accepting</Badge>
                      )}
                    </div>
                    <h3 className="mt-3 font-semibold text-plum">
                      {prof?.full_name ?? "Mentor"}
                    </h3>
                    <p className="text-xs text-body">
                      {m.headline}
                      {m.company ? ` · ${m.company}` : ""}
                    </p>
                    <p className="mt-2 text-sm text-body line-clamp-3">
                      {m.background}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(m.expertise as string[]).slice(0, 3).map((e) => (
                        <span
                          key={e}
                          className="rounded-full bg-brand-light px-2.5 py-0.5 text-[11px] font-medium text-brand-deep"
                        >
                          {e}
                        </span>
                      ))}
                    </div>
                    {m.is_accepting_mentees && (
                      <div className="mt-4">
                        <RequestForm mentorId={m.id} />
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
