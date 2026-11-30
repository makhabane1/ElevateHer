import { SiteLayout } from "@/components/site-layout";
import { SectionHeading, Badge, Card } from "@/components/ui";
import { Button } from "@/components/button";
import {
  HeartHandshake,
  Accessibility,
  Globe2,
  Lightbulb,
  Users2,
  Rocket,
} from "lucide-react";

export const metadata = { title: "About ElevateHer" };

const values = [
  {
    icon: Rocket,
    title: "Empowerment",
    text: "We equip women with skills, confidence and opportunity to own their futures.",
  },
  {
    icon: Accessibility,
    title: "Accessibility",
    text: "Built to be usable by women of every background, ability and means.",
  },
  {
    icon: Users2,
    title: "Inclusion",
    text: "Every woman belongs here — career changers, mothers, students, self-taught coders.",
  },
  {
    icon: Lightbulb,
    title: "Opportunity",
    text: "Real education, real mentorship and genuine routes into employment.",
  },
  {
    icon: Globe2,
    title: "Community",
    text: "No woman should have to navigate tech alone. We rise together.",
  },
  {
    icon: HeartHandshake,
    title: "Lifelong learning",
    text: "From first lesson to senior leadership — growth never stops.",
  },
];

export default function AboutPage() {
  return (
    <SiteLayout>
      <section className="bg-soft-gradient px-4 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <Badge tone="pink">About ElevateHer</Badge>
          <h1 className="mt-5 text-4xl font-bold md:text-5xl">Our mission</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-body">
            ElevateHer exists to empower women to enter, develop and thrive in
            the technology industry by providing access to technical education,
            career guidance, mentorship, professional opportunities and a
            supportive community — for women at every stage of their technology
            journey.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <SectionHeading eyebrow="Our values" title="What we stand for" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {values.map((v) => (
            <Card key={v.title}>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-pink-baby text-pink-rose">
                <v.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-plum">{v.title}</h3>
              <p className="mt-1.5 text-sm text-body">{v.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-white py-20">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="text-3xl font-bold">Who we serve</h2>
          <p className="mt-4 text-body">
            Women aged roughly 18–40 — beginners entering technology, university
            students, graduates, career changers, self-taught developers,
            mothers returning to work, job seekers, entrepreneurs and
            experienced professionals seeking advancement.
          </p>
          <p className="mt-3 text-body">
            Whatever your educational, economic or professional background —
            your ambition is taken seriously here.
          </p>
          <div className="mt-8">
            <Button href="/join" size="lg">
              Join ElevateHer
            </Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
