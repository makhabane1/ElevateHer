import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, StatCard, SectionHeading } from "@/components/ui";
import {
  Users,
  BookOpen,
  BriefcaseBusiness,
  MessageCircle,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

export const metadata = { title: "Admin — ElevateHer" };

export default async function AdminOverviewPage() {
  await requireRole("admin");
  const supabase = await createSupabaseServerClient();

  const [profiles, courses, opportunities, posts, reports, pendingMentors] =
    await Promise.all([
      supabase.from("profiles").select("id, role"),
      supabase.from("courses").select("id", { count: "exact", head: true }),
      supabase
        .from("opportunities")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("community_posts")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("content_reports")
        .select("id", { count: "exact", head: true })
        .eq("status", "open"),
      supabase
        .from("mentor_applications")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
    ]);

  const roleCounts = { learner: 0, mentor: 0, admin: 0 } as Record<
    string,
    number
  >;
  for (const p of profiles.data ?? [])
    roleCounts[p.role] = (roleCounts[p.role] ?? 0) + 1;

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-brand-gradient p-8 text-white shadow-soft">
        <p className="flex items-center gap-2 text-sm opacity-90">
          <ShieldCheck className="h-4 w-4" /> Administrator
        </p>
        <h1 className="mt-1 text-2xl font-bold md:text-3xl">
          Platform overview
        </h1>
        <p className="mt-2 text-sm opacity-90">
          Manage users, content, mentorship applications and opportunities.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total users"
          value={profiles.data?.length ?? 0}
          hint={`${roleCounts.learner} learners · ${roleCounts.mentor} mentors · ${roleCounts.admin} admins`}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Courses"
          value={courses.count ?? 0}
          icon={<BookOpen className="h-5 w-5" />}
        />
        <StatCard
          label="Opportunities"
          value={opportunities.count ?? 0}
          icon={<BriefcaseBusiness className="h-5 w-5" />}
        />
        <StatCard
          label="Community posts"
          value={posts.count ?? 0}
          icon={<MessageCircle className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <SectionHeading title="Action needed" />
          <ul className="space-y-3 text-sm">
            <li className="flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3">
              <span className="flex items-center gap-2 text-amber-800">
                <AlertTriangle className="h-4 w-4" /> Pending mentor
                applications
              </span>
              <a
                href="/admin/mentors"
                className="font-semibold text-amber-900 underline"
              >
                {pendingMentors.count ?? 0}
              </a>
            </li>
            <li className="flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3">
              <span className="flex items-center gap-2 text-rose-800">
                <AlertTriangle className="h-4 w-4" /> Open content reports
              </span>
              <a
                href="/admin/community"
                className="font-semibold text-rose-900 underline"
              >
                {reports.count ?? 0}
              </a>
            </li>
          </ul>
        </Card>
        <Card>
          <SectionHeading title="Quick links" />
          <div className="grid gap-2 text-sm">
            <a
              href="/admin/courses"
              className="rounded-xl border border-line px-4 py-2.5 hover:bg-brand-light"
            >
              Manage courses & lessons →
            </a>
            <a
              href="/admin/opportunities"
              className="rounded-xl border border-line px-4 py-2.5 hover:bg-brand-light"
            >
              Publish opportunities →
            </a>
            <a
              href="/admin/users"
              className="rounded-xl border border-line px-4 py-2.5 hover:bg-brand-light"
            >
              Manage users & roles →
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}
