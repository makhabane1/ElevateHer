import { AppLayout } from "@/components/app-layout";
import { Badge } from "@/components/ui";
import { Button } from "@/components/button";
import Link from "next/link";

export const metadata = { title: "Knowledge check — ElevateHer" };

export default async function QuizResultPage({
  searchParams,
}: {
  searchParams: Promise<{ lesson?: string }>;
}) {
  const { lesson } = await searchParams;
  return (
    <AppLayout>
      <div className="mx-auto max-w-xl">
        <Badge tone="success">Submitted</Badge>
        <h1 className="mt-4 text-2xl font-bold">Knowledge check recorded</h1>
        <p className="mt-3 text-sm text-body">
          Your answers have been recorded to your learning activity. Revisit
          lessons to strengthen any topic you found tricky — progress is a
          journey, not a test.
        </p>
        <div className="mt-6 flex gap-3">
          <Button href="/learning">Back to My Learning</Button>
          {lesson && (
            <Button href={`/learning?lesson=${lesson}`} variant="secondary">
              Back to lesson
            </Button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
