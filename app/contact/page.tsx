import { SiteLayout } from "@/components/site-layout";
import { Card, SectionHeading } from "@/components/ui";
import { Mail, MessageCircle, MapPin } from "lucide-react";

export const metadata = { title: "Contact — ElevateHer" };

export default function ContactPage() {
  const supportEmail =
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@elevateher.app";
  return (
    <SiteLayout>
      <section className="mx-auto max-w-5xl px-4 py-16">
        <SectionHeading
          eyebrow="Get in touch"
          title="Contact ElevateHer"
          description="Questions, partnership ideas, or feedback — we're listening."
        />
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-light text-brand">
              <Mail className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-plum">Email</h3>
            <a
              href={`mailto:${supportEmail}`}
              className="text-sm text-brand hover:underline"
            >
              {supportEmail}
            </a>
            <p className="mt-2 text-sm text-body">
              We usually respond within 2 working days.
            </p>
          </Card>
          <Card>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-pink-baby text-pink-rose">
              <MessageCircle className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-plum">Community</h3>
            <p className="mt-2 text-sm text-body">
              Join the community inside the platform and post in the general
              discussion group — the team is active there.
            </p>
          </Card>
          <Card>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-peach text-brand-deep">
              <MapPin className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-plum">Where we work</h3>
            <p className="mt-2 text-sm text-body">
              ElevateHer is a remote-first platform supporting women across
              Africa and beyond.
            </p>
          </Card>
        </div>
      </section>
    </SiteLayout>
  );
}
