import { SiteLayout } from "@/components/site-layout";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { Badge, Card, SectionHeading } from "@/components/ui";
import { Button } from "@/components/button";
import { MessageCircle } from "lucide-react";

export const metadata = { title: "Community — ElevateHer" };
export const revalidate = 3600;

export default async function CommunityPublicPage() {
  const supabase = await createSupabaseServerClient();
  const { data: groups } = await supabase
    .from("community_groups")
    .select("slug, name, description")
    .order("name");

  return (
    <SiteLayout>
      <section className="bg-soft-gradient px-4 py-16 text-center">
        <div className="mx-auto max-w-3xl">
          <Badge tone="pink">
            <MessageCircle className="h-3.5 w-3.5" /> Women in Tech Community
          </Badge>
          <h1 className="mt-5 text-4xl font-bold">
            You never have to do this alone
          </h1>
          <p className="mt-4 text-body">
            Share projects, ask questions, celebrate wins and support each other
            in safe, moderated discussion groups built for women in technology.
          </p>
          <div className="mt-6">
            <Button href="/join">Join the community</Button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-16">
        <SectionHeading title="Discussion groups" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(groups ?? []).map((g) => (
            <Card key={g.slug}>
              <h3 className="font-semibold text-plum">{g.name}</h3>
              <p className="mt-1.5 text-sm text-body">{g.description}</p>
            </Card>
          ))}
        </div>
        <div className="mt-10 rounded-2xl border border-line bg-white p-6 text-sm text-body">
          <p>
            <strong className="text-plum">Safe by design:</strong> posts are
            moderated, content can be reported in one click, and every member
            controls their own profile and privacy.
          </p>
        </div>
      </section>
    </SiteLayout>
  );
}
