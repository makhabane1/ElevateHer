import { SiteLayout } from "@/components/site-layout";
import { Button } from "@/components/button";
import { Badge, Card, SectionHeading } from "@/components/ui";
import {
  BookOpen,
  Users,
  BriefcaseBusiness,
  Compass,
  Sparkles,
  MessageCircle,
  Award,
  FolderKanban,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Search,
  Hammer,
  HeartHandshake,
  Rocket,
  Send,
  TrendingUp,
  Star,
  CalendarDays,
  Github,
  Globe,
  Bell,
  MapPin,
  Quote,
} from "lucide-react";
import Link from "next/link";

/* ------------------------------------------------------------------ data */

const pillars = [
  {
    icon: GraduationCap,
    title: "Learning Academy",
    color: "iris",
    text: "Structured courses, coding challenges and quizzes that take you from absolute beginner to job-ready.",
    href: "/learning-public",
  },
  {
    icon: Compass,
    title: "Career Pathways",
    color: "lilac",
    text: "Ten detailed roadmaps — frontend, data, AI, cybersecurity, design, cloud and more — with skills and salary insights.",
    href: "/pathways-public",
  },
  {
    icon: Users,
    title: "Mentorship Hub",
    color: "blushpink",
    text: "Real 1-on-1 guidance from experienced women in tech. Get matched, book sessions and track your growth.",
    href: "/mentorship-public",
  },
  {
    icon: MessageCircle,
    title: "Community",
    color: "emerald2",
    text: "Supportive groups for women learning to code, in AI, design, security and entrepreneurship.",
    href: "/community-public",
  },
  {
    icon: BriefcaseBusiness,
    title: "Opportunities Hub",
    color: "gold",
    text: "Genuine internships, learnerships, graduate programmes and jobs — filterable, verified and trackable.",
    href: "/opportunities-public",
  },
] as const;

const pillarColor: Record<string, { bg: string; fg: string }> = {
  iris: { bg: "bg-irislight", fg: "text-iris" },
  lilac: { bg: "bg-brand-light", fg: "text-lilac" },
  blushpink: { bg: "bg-pink-baby", fg: "text-blushpink" },
  emerald2: { bg: "bg-emerald-50", fg: "text-emerald2" },
  gold: { bg: "bg-amber-50", fg: "text-gold" },
};

const stats = [
  { value: "15,000+", label: "Women learning" },
  { value: "500+", label: "Active mentors" },
  { value: "2,000+", label: "Projects built" },
  { value: "1,200+", label: "Career opportunities" },
];

const employers = [
  "Microsoft",
  "Amazon",
  "Deloitte",
  "Vodacom",
  "Accenture",
  "MTN",
];

const journey = [
  { icon: Search, title: "Discover", text: "Create your free account and tell us your goals." },
  { icon: BookOpen, title: "Learn", text: "Follow a structured pathway with courses and challenges." },
  { icon: Hammer, title: "Build", text: "Turn skills into real projects in your portfolio." },
  { icon: HeartHandshake, title: "Connect", text: "Meet a mentor and join a supportive community." },
  { icon: FolderKanban, title: "Showcase", text: "Publish a public portfolio employers can browse." },
  { icon: Send, title: "Apply", text: "Track internships, graduate roles and job applications." },
  { icon: Rocket, title: "Thrive", text: "Land the role — then keep growing with ElevateHer." },
];

const mentors = [
  {
    name: "Thandi Nkosi",
    role: "Senior Software Engineer",
    company: "Microsoft",
    skills: "Cloud · Distributed Systems",
    available: true,
    initials: "TN",
    tint: "bg-irislight text-iris",
  },
  {
    name: "Aisha Mbeki",
    role: "Data Scientist",
    company: "Deloitte",
    skills: "ML · Python · Analytics",
    available: true,
    initials: "AM",
    tint: "bg-pink-baby text-pink-rose",
  },
  {
    name: "Lerato Dlamini",
    role: "Product Designer",
    company: "Vodacom",
    skills: "UX · Design Systems",
    available: false,
    initials: "LD",
    tint: "bg-amber-50 text-gold",
  },
];

const opportunities = [
  { title: "Internships", text: "12-week placements with partner companies.", icon: Sparkles, tint: "bg-irislight text-iris" },
  { title: "Learnerships", text: "Earn while you learn with accredited programmes.", icon: BookOpen, tint: "bg-emerald-50 text-emerald2" },
  { title: "Graduate Programmes", text: "Structured intakes at top technology employers.", icon: GraduationCap, tint: "bg-pink-baby text-blushpink" },
  { icon: BriefcaseBusiness, title: "Junior Developer Roles", text: "Entry-level engineering roles, verified weekly.", tint: "bg-amber-50 text-gold" },
];

const testimonials = [
  {
    quote:
      "I went from having no technical background to landing a junior frontend role within eight months. The pathway showed me exactly what to learn, and my mentor kept me accountable.",
    name: "Naledi M.",
    transition: "Retail → Junior Frontend Developer",
    outcome: "Hired in 8 months",
    initials: "NM",
    tint: "bg-irislight text-iris",
  },
  {
    quote:
      "The portfolio studio changed everything for me. Instead of saying 'I know Python', I could show three real projects. That's what got me the interview.",
    name: "Zanele K.",
    transition: "Teacher → Data Analyst",
    outcome: "Career switch at 34",
    initials: "ZK",
    tint: "bg-pink-baby text-pink-rose",
  },
  {
    quote:
      "My mentor was a senior engineer at a company I thought was out of reach. Six sessions later I had the confidence — and the offer letter — to prove it.",
    name: "Palesa T.",
    transition: "Student → Cloud Engineer Intern",
    outcome: "Internship at a global cloud provider",
    initials: "PT",
    tint: "bg-emerald-50 text-emerald2",
  },
];

/* ------------------------------------------------------------- component */

export default function HomePage() {
  return (
    <SiteLayout>
      {/* ============================ HERO ============================ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-soft-gradient" aria-hidden="true" />
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-blushpink/20 blur-3xl" aria-hidden="true" />
        <div className="absolute top-40 -left-32 h-80 w-80 rounded-full bg-lilac/25 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
          {/* Left — copy */}
          <div>
            <Badge tone="pink">
              <GraduationCap className="h-3.5 w-3.5" /> For women entering and
              advancing in technology
            </Badge>
            <h1 className="mt-5 text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
              Elevating Women.{" "}
              <span className="bg-brand-gradient bg-clip-text text-transparent">
                Empowering Futures.
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-body">
              Learn in-demand tech skills, connect with experienced mentors, build
              your portfolio, and discover real career opportunities — in one
              platform designed for women.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/join" size="lg" className="cta-glow">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href="/pathways-public" variant="secondary" size="lg">
                Explore Career Pathways
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-body">
              {["Free to join", "Beginner friendly", "Real mentorship", "Built for women"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald2" /> {t}
                </span>
              ))}
            </div>
          </div>

          {/* Right — dashboard mockup */}
          <div className="relative" aria-hidden="true">
            {/* main dashboard card */}
            <Card className="relative z-10 mx-auto max-w-md bg-white/80 shadow-soft backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="font-display text-sm font-bold text-plum">
                  My dashboard
                </p>
                <span className="relative text-body">
                  <Bell className="h-4 w-4" />
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-blushpink" />
                </span>
              </div>

              {/* learning progress */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-medium text-plum">
                  <span>Web Foundations</span>
                  <span>64%</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-irislight">
                  <div className="h-full w-[64%] rounded-full bg-gradient-to-r from-iris to-lilac" />
                </div>
              </div>

              {/* stats row */}
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[
                  { v: "12", l: "Lessons" },
                  { v: "4", l: "Projects" },
                  { v: "7", l: "Day streak" },
                ].map((s) => (
                  <div key={s.l} className="rounded-xl bg-warm py-2.5">
                    <p className="font-display text-lg font-bold text-iris">{s.v}</p>
                    <p className="text-[11px] text-body">{s.l}</p>
                  </div>
                ))}
              </div>

              {/* mentor match */}
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-white p-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-irislight text-xs font-bold text-iris">TN</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-plum">
                    Mentor match — Thandi N.
                  </p>
                  <p className="truncate text-[11px] text-body">Senior Engineer · 94% fit</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald2" /> 94%
                </span>
              </div>

              {/* upcoming session */}
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-line bg-white p-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-pink-baby text-blushpink">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-plum">Upcoming session</p>
                  <p className="text-[11px] text-body">Thu 14:00 — CV &amp; interview prep</p>
                </div>
              </div>
            </Card>

            {/* floating cards */}
            <Card className="absolute -left-8 top-6 z-20 hidden w-44 rotate-[-4deg] items-center gap-2.5 bg-white/90 p-3 shadow-soft backdrop-blur md:flex">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-gold">
                <Award className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-plum">Badge earned</p>
                <p className="text-[10px] text-body">Seven-Day Spark</p>
              </div>
            </Card>

            <Card className="absolute -right-6 top-1/2 z-20 hidden w-48 rotate-[3deg] items-center gap-2.5 bg-white/90 p-3 shadow-soft backdrop-blur md:flex">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-pink-baby text-blushpink">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-plum">Session booked</p>
                <p className="text-[10px] text-body">Mentorship · Thu 14:00</p>
              </div>
            </Card>

            <Card className="absolute -bottom-6 left-10 z-20 hidden w-52 rotate-[2deg] items-center gap-2.5 bg-white/90 p-3 shadow-soft backdrop-blur md:flex">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald2">
                <TrendingUp className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-plum">Portfolio growth</p>
                <p className="text-[10px] text-body">+3 projects this month</p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ======================= SOCIAL PROOF ======================= */}
      <section className="border-y border-line bg-white/60 py-12 dark:border-night-line dark:bg-night-surface/60">
        <div className="mx-auto max-w-6xl px-4">
          <dl className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="order-2 text-sm text-body">{s.label}</dt>
                <dd className="order-1 font-display text-3xl font-bold text-iris md:text-4xl">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-10">
            <p className="text-center text-xs font-semibold uppercase tracking-widest text-body">
              Our community members build careers at
            </p>
            <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
              {employers.map((e) => (
                <li key={e} className="font-display text-lg font-bold text-plum/40 transition-colors hover:text-plum/70">
                  {e}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ========================= PILLARS ========================= */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <SectionHeading
          eyebrow="Everything in one place"
          title="A complete ecosystem for women in tech"
          description="Not just courses. Not just a job board. Six connected pillars that support your entire career journey."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((f) => {
            const c = pillarColor[f.color];
            return (
              <Link key={f.title} href={f.href} className="group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-iris rounded-2xl">
                <Card className="h-full transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-soft">
                  <span className={`grid h-11 w-11 place-items-center rounded-xl ${c.bg} ${c.fg} transition-transform duration-200 group-hover:scale-110`}>
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-semibold text-plum">{f.title}</h3>
                  <p className="mt-1.5 text-sm text-body">{f.text}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-iris group-hover:gap-2 transition-all">
                    Learn more <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* =================== CAREER JOURNEY TIMELINE =================== */}
      <section className="border-y border-line bg-white py-20 dark:border-night-line dark:bg-night-surface">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            eyebrow="Your journey"
            title="From first line of code to thriving career"
            description="Seven stages. One platform that walks every step with you."
          />
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-7 lg:gap-2">
            {journey.map((step, i) => (
              <li key={step.title} className="relative flex flex-col items-center text-center">
                {/* connector */}
                {i < journey.length - 1 && (
                  <span
                    className="absolute left-[calc(50%+28px)] top-6 hidden h-px w-[calc(100%-56px)] bg-gradient-to-r from-iris/40 to-lilac/30 lg:block"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 grid h-12 w-12 place-items-center rounded-2xl bg-brand-gradient text-white shadow-soft">
                  <step.icon className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-semibold text-plum">{step.title}</p>
                <p className="mt-1 max-w-[180px] text-xs text-body">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center">
            <Button href="/join" size="lg" className="cta-glow">
              Start your journey today
            </Button>
          </div>
        </div>
      </section>

      {/* ==================== PORTFOLIO SHOWCASE ==================== */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2">
        <div>
          <Badge tone="brand">
            <FolderKanban className="h-3.5 w-3.5" /> Portfolio Studio
          </Badge>
          <h2 className="mt-4 text-3xl font-bold">
            Show employers what you can do — not just what you know
          </h2>
          <p className="mt-3 text-body">
            Every project, certificate and contribution becomes evidence. Publish a
            beautiful public portfolio page and share a single link with recruiters.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-plum">
            {[
              { icon: Globe, text: "Public portfolio page at your own /u/yourname link" },
              { icon: Github, text: "Connect GitHub repositories as living project proof" },
              { icon: Award, text: "Verified course certificates displayed inline" },
              { icon: FolderKanban, text: "Project case studies: problem, stack, outcome" },
            ].map((li) => (
              <li key={li.text} className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-irislight text-iris">
                  <li.icon className="h-4 w-4" />
                </span>
                {li.text}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Button href="/portfolio-public" variant="outline">
              See portfolio examples <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* portfolio preview card */}
        <Card className="relative mx-auto w-full max-w-md bg-white/80 backdrop-blur" aria-hidden="true">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-gradient font-display text-sm font-bold text-white">
              NM
            </span>
            <div>
              <p className="font-display font-bold text-plum">Naledi Mokoena</p>
              <p className="text-xs text-body">Aspiring Frontend Developer · Johannesburg</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
            {[
              { v: "6", l: "Projects" },
              { v: "4", l: "Certificates" },
              { v: "2.1k", l: "Views" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl bg-warm py-2">
                <p className="font-display text-base font-bold text-iris">{s.v}</p>
                <p className="text-body">{s.l}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            {[
              { name: "Community Kitchen App", stack: "React · Tailwind", tint: "bg-irislight text-iris" },
              { name: "Data Dashboard", stack: "Python · Charts", tint: "bg-pink-baby text-blushpink" },
              { name: "Accessibility Audit", stack: "HTML · ARIA", tint: "bg-emerald-50 text-emerald2" },
            ].map((p) => (
              <div key={p.name} className="flex items-center gap-3 rounded-xl border border-line bg-white p-3">
                <span className={`grid h-8 w-8 place-items-center rounded-lg ${p.tint}`}>
                  <FolderKanban className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-plum">{p.name}</p>
                  <p className="text-[11px] text-body">{p.stack}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-warm px-3 py-2 text-[11px] text-body">
            <Github className="h-3.5 w-3.5" /> github.com/naledi — synced 2h ago
          </div>
        </Card>
      </section>

      {/* ==================== MENTORSHIP SHOWCASE ==================== */}
      <section className="border-y border-line bg-white py-20 dark:border-night-line dark:bg-night-surface">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            eyebrow="Mentorship Hub"
            title="Learn from women who've already done it"
            description="Experienced engineers, data scientists and designers volunteer their time to guide the next generation."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {mentors.map((m) => (
              <Card key={m.name} className="flex h-full flex-col">
                <div className="flex items-start justify-between">
                  <span className={`grid h-14 w-14 place-items-center rounded-full font-display text-base font-bold ${m.tint}`}>
                    {m.initials}
                  </span>
                  {m.available ? (
                    <Badge tone="success">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald2" /> Available this week
                    </Badge>
                  ) : (
                    <Badge tone="neutral">Waitlist</Badge>
                  )}
                </div>
                <h3 className="mt-4 font-display font-bold text-plum">{m.name}</h3>
                <p className="text-sm font-medium text-iris">
                  {m.role} · {m.company}
                </p>
                <p className="mt-1 text-xs text-body">{m.skills}</p>
                <div className="mt-auto pt-5">
                  <Button href="/mentorship-public" variant={m.available ? "primary" : "secondary"} size="sm" className="w-full">
                    <CalendarDays className="h-4 w-4" />
                    {m.available ? "Book a session" : "Join waitlist"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* =================== OPPORTUNITIES SHOWCASE =================== */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <SectionHeading
          eyebrow="Opportunities Hub"
          title="Where the journey leads"
          description="Verified, admin-reviewed opportunities — no fake listings, ever. Save them, track applications and prepare for interviews, all in one place."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {opportunities.map((o) => (
            <Card key={o.title} className="transition-all duration-200 hover:-translate-y-1 hover:shadow-soft">
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${o.tint}`}>
                <o.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-plum">{o.title}</h3>
              <p className="mt-1.5 text-sm text-body">{o.text}</p>
            </Card>
          ))}
        </div>
        <Card className="mt-8 flex flex-col items-start gap-4 bg-irislight/60 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-iris shadow-card">
              <TrendingUp className="h-5 w-5" />
            </span>
            <div>
              <p className="font-semibold text-plum">Application tracking built in</p>
              <p className="text-sm text-body">
                Save opportunities, mark your progress from saved → applied → interview → offer, and get reminders.
              </p>
            </div>
          </div>
          <Button href="/opportunities-public" size="md" className="shrink-0">
            Browse opportunities <ArrowRight className="h-4 w-4" />
          </Button>
        </Card>
      </section>

      {/* ======================= TESTIMONIALS ======================= */}
      <section className="border-y border-line bg-white py-20 dark:border-night-line dark:bg-night-surface">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            eyebrow="Success stories"
            title="Real women. Real transitions. Real outcomes."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <Card key={t.name} className="flex h-full flex-col">
                <Quote className="h-6 w-6 text-lilac/60" aria-hidden="true" />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-plum">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <div className="mt-4 flex items-center gap-3 border-t border-line pt-4">
                  <span className={`grid h-10 w-10 place-items-center rounded-full text-xs font-bold ${t.tint}`}>
                    {t.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-plum">{t.name}</p>
                    <p className="truncate text-xs text-body">{t.transition}</p>
                  </div>
                </div>
                <Badge tone="success" className="mt-3 self-start">
                  <Star className="h-3 w-3" /> {t.outcome}
                </Badge>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* =========================== CTA =========================== */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="rounded-3xl bg-brand-gradient px-8 py-14 text-center text-white shadow-soft">
          <h2 className="text-3xl font-bold md:text-4xl">
            Her ambition deserves a platform.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">
            Join thousands of women building technology careers with ElevateHer.
            It&apos;s free to start — and yours to own.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/join" variant="secondary" size="lg">
              Get Started Free
            </Button>
            <Button href="/about" variant="pink" size="lg">
              Our mission
            </Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
