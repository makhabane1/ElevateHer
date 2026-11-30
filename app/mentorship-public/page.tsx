import { SiteLayout } from "@/components/site-layout";
import { Badge, Card, SectionHeading } from "@/components/ui";
import { Button } from "@/components/button";
import { Users, CalendarDays, Target, Lock } from "lucide-react";

export const metadata = { title: "Mentorship — ElevateHer" };

export default function MentorshipPublicPage() {
  return (
    <SiteLayout>
      <section className="bg-soft-gradient px-4 py-16 text-center">
        <div className="mx-auto max-w-3xl">
          <Badge tone="pink">
            <Users className="h-3.5 w-3.5" /> Mentorship Hub
          </Badge>
          <h1 className="mt-5 text-4xl font-bold">
            Guidance from women who&apos;ve been there
          </h1>
          <p className="mt-4 text-body">
            Real 1-on-1 mentorship with experienced women in technology. Send
            requests, schedule sessions, set goals together and grow with
            accountability.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href="/join">Find a mentor</Button>
            <Button href="/join" variant="pink">
              Become a mentor
            </Button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-16">
        <SectionHeading title="How mentorship works" />
        <div className="grid gap-6 md:grid-cols-4">
          {[
            {
              icon: Users,
              t: "1. Discover",
              d: "Search approved mentors by expertise, background and availability.",
            },
            {
              icon: Target,
              t: "2. Request",
              d: "Send a personalised request explaining what you want to achieve.",
            },
            {
              icon: CalendarDays,
              t: "3. Meet",
              d: "Schedule sessions, keep notes and work through shared goals.",
            },
            {
              icon: Lock,
              t: "4. Grow privately",
              d: "Session notes have privacy controls — shared notes only, always yours.",
            },
          ].map((s) => (
            <Card key={s.t}>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-light text-brand">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-plum">{s.t}</h3>
              <p className="mt-1.5 text-sm text-body">{s.d}</p>
            </Card>
          ))}
        </div>
        <div className="mt-12 rounded-2xl border border-line bg-white p-8 text-center">
          <h3 className="text-lg font-semibold">For mentors</h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-body">
            Share your experience with the next generation. Mentor profiles are
            approved by our team, you control your availability and can accept
            or decline requests.
          </p>
          <div className="mt-5">
            <Button href="/join">Apply as a mentor</Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
