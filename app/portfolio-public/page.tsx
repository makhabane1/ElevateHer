import { SiteLayout } from "@/components/site-layout";
import { Badge, Card, SectionHeading } from "@/components/ui";
import { Button } from "@/components/button";
import { FolderKanban } from "lucide-react";

export const metadata = { title: "Portfolio Studio — ElevateHer" };

export default function PortfolioPublicPage() {
  return (
    <SiteLayout>
      <section className="bg-soft-gradient px-4 py-16 text-center">
        <div className="mx-auto max-w-3xl">
          <Badge tone="pink">
            <FolderKanban className="h-3.5 w-3.5" /> Portfolio & Project Studio
          </Badge>
          <h1 className="mt-5 text-4xl font-bold">
            Show your work to the world
          </h1>
          <p className="mt-4 text-body">
            Build a portfolio with projects, technologies, GitHub and live demo
            links, certificates and skills. Choose what&apos;s public and share
            one beautiful page.
          </p>
          <div className="mt-6">
            <Button href="/join">Build my portfolio</Button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-16">
        <SectionHeading title="What goes in your portfolio" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              t: "Projects",
              d: "Descriptions, technologies, milestones, images and links.",
            },
            {
              t: "Certificates",
              d: "Course certificates issued automatically on completion.",
            },
            {
              t: "Skills",
              d: "Your technology inventory, curated from what you've learned.",
            },
            {
              t: "Control",
              d: "Public/private toggles per project. You decide what recruiters see.",
            },
          ].map((x) => (
            <Card key={x.t}>
              <h3 className="font-semibold text-plum">{x.t}</h3>
              <p className="mt-1.5 text-sm text-body">{x.d}</p>
            </Card>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
