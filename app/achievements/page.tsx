import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState, StatCard } from "@/components/ui";
import { Award, Flame, Trophy, Target } from "lucide-react";

export const metadata = { title: "Achievements — ElevateHer" };

const TIER_STYLES: Record<string, string> = {
  bronze: "bg-amber-100 text-amber-800 border-amber-200",
  silver: "bg-gray-100 text-gray-700 border-gray-300",
  gold: "bg-yellow-100 text-yellow-800 border-yellow-300",
};

export default async function AchievementsPage() {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const supabase = await createSupabaseServerClient();

  const [{ data: all }, { data: earned }, { data: certificates }] =
    await Promise.all([
      supabase.from("achievements").select("*").order("tier"),
      supabase
        .from("user_achievements")
        .select("achievement_id, earned_at")
        .eq("user_id", profile.id),
      supabase
        .from("certificates")
        .select("id, issued_at, course:courses(title)")
        .eq("user_id", profile.id),
    ]);

  const earnedMap = new Map(
    (earned ?? []).map((e) => [e.achievement_id, e.earned_at]),
  );
  const earnedCount = earnedMap.size;
  const total = (all ?? []).length;
  const pct = total ? Math.round((earnedCount / total) * 100) : 0;

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Achievements</h1>
          <p className="mt-1 text-sm text-body">
            Your personal achievement gallery — every step counts.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Achievements earned"
            value={`${earnedCount}/${total}`}
            hint={`${pct}% of all badges`}
            icon={<Trophy className="h-5 w-5" />}
          />
          <StatCard
            label="Certificates"
            value={certificates?.length ?? 0}
            hint="course completions"
            icon={<Award className="h-5 w-5" />}
          />
          <StatCard
            label="Badge progress"
            value={`${pct}%`}
            icon={<Target className="h-5 w-5" />}
          />
        </div>

        <section>
          <h2 className="mb-4 text-lg font-bold">Badge gallery</h2>
          {(all ?? []).length === 0 ? (
            <EmptyState
              icon={<Award className="h-8 w-8" />}
              title="No badges defined yet"
              description="Administrators define achievements — they'll appear here as you earn them."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(all ?? []).map((a) => {
                const earnedAt = earnedMap.get(a.id);
                return (
                  <Card
                    key={a.id}
                    className={`text-center ${earnedAt ? "border-pink-blush bg-pink-baby/30" : "opacity-70"}`}
                  >
                    <span
                      className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl border text-2xl ${earnedAt ? TIER_STYLES[a.tier] : "bg-gray-50 border-line text-gray-400"}`}
                    >
                      {earnedAt ? <Flame className="h-6 w-6" /> : "🔒"}
                    </span>
                    <h3 className="mt-3 font-semibold text-plum">{a.title}</h3>
                    <p className="mt-1 text-xs text-body">{a.description}</p>
                    <Badge
                      tone={earnedAt ? "pink" : "neutral"}
                      className="mt-3"
                    >
                      {earnedAt
                        ? `Earned ${new Date(earnedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`
                        : a.tier}
                    </Badge>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-lg font-bold">Certificates</h2>
          {(certificates ?? []).length === 0 ? (
            <EmptyState
              title="No certificates yet"
              description="Complete all lessons in a course and a certificate is issued automatically."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {(certificates ?? []).map((c) => {
                const course = Array.isArray(c.course) ? c.course[0] : c.course;
                return (
                  <Card
                    key={c.id}
                    className="border-pink-blush bg-pink-baby/30"
                  >
                    <p className="text-xs uppercase tracking-wider text-pink-rose">
                      Certificate of completion
                    </p>
                    <h3 className="mt-1 font-semibold text-plum">
                      {course?.title}
                    </h3>
                    <p className="mt-1 text-xs text-body/80">
                      Awarded to {profile.full_name} ·{" "}
                      {new Date(c.issued_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                    <p className="mt-2 font-mono text-[11px] text-body/60">
                      {(c as typeof c & { serial?: string }).serial}
                    </p>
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
