import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, SectionHeading } from "@/components/ui";
import { ProfileForm } from "./profile-form";

export const metadata = { title: "Settings — ElevateHer" };

export default async function SettingsPage() {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const supabase = await createSupabaseServerClient();
  const [{ data: prefs }, { data: profileRow }] = await Promise.all([
    supabase
      .from("learner_preferences")
      .select("*")
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("full_name, headline, country, location, bio")
      .eq("id", profile.id)
      .single(),
  ]);

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="mt-1 text-sm text-body">
            Manage your profile and preferences.
          </p>
        </div>

        <Card>
          <SectionHeading title="Account" />
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <p className="text-body">
              Email: <strong className="text-plum">{profile.email}</strong>
            </p>
            <Badge tone="brand" className="capitalize">
              {profile.role}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-body/70">
            Your email and role can only be changed by an administrator for
            security reasons.
          </p>
        </Card>

        <Card>
          <SectionHeading
            title="Profile"
            description="This information appears on your community posts and public portfolio."
          />
          <ProfileForm
            initial={
              profileRow ?? {
                full_name: profile.full_name,
                headline: null,
                country: null,
                location: null,
                bio: null,
              }
            }
          />
        </Card>

        {profile.role === "learner" && prefs && (
          <Card>
            <SectionHeading
              title="Learning preferences"
              description="Update your onboarding answers any time."
            />
            <div className="space-y-2 text-sm text-body">
              <p>
                <strong className="text-plum">Experience level:</strong>{" "}
                {prefs.experience_level ?? "Not set"}
              </p>
              <p>
                <strong className="text-plum">Interests:</strong>{" "}
                {(prefs.interests ?? []).join(", ") || "Not set"}
              </p>
              <p>
                <strong className="text-plum">Skills:</strong>{" "}
                {(prefs.skills ?? []).join(", ") || "Not set"}
              </p>
              <p>
                <strong className="text-plum">Weekly availability:</strong>{" "}
                {prefs.weekly_hours ?? "Not set"} hours
              </p>
              <p>
                <strong className="text-plum">Career goals:</strong>{" "}
                {prefs.career_goals ?? "Not set"}
              </p>
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
