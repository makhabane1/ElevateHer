import { redirect } from "next/navigation";
import {
  getCurrentProfile,
  createSupabaseServerClient,
} from "@/lib/supabase-server";
import { OnboardingWizard } from "./wizard";

export default async function OnboardingPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/signin");
  if (profile.onboarding_completed) redirect("/dashboard");

  const supabase = await createSupabaseServerClient();
  const [{ data: pathways }, { data: prefs }] = await Promise.all([
    supabase
      .from("career_pathways")
      .select("id, title, tagline, category")
      .order("title"),
    supabase
      .from("learner_preferences")
      .select("*")
      .eq("user_id", profile.id)
      .maybeSingle(),
  ]);

  return (
    <div className="min-h-screen bg-soft-gradient px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand">
          Welcome to ElevateHer
        </p>
        <h1 className="text-3xl font-bold">
          Let&apos;s personalise your journey
        </h1>
        <p className="mt-2 text-body">
          Answer a few questions so we can recommend the right pathway, courses
          and community for you. You can change any of this later in Settings.
        </p>
        <OnboardingWizard
          fullName={profile.full_name}
          pathways={(pathways ?? []).map(
            (p: {
              id: string;
              title: string;
              tagline: string;
              category: string;
            }) => p,
          )}
          initial={prefs ?? null}
        />
      </div>
    </div>
  );
}
