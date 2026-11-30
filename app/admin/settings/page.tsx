import { AppLayout } from "@/components/app-layout";
import { requireRole } from "@/lib/supabase-server";
import { Card, SectionHeading } from "@/components/ui";
import { Database, ShieldCheck } from "lucide-react";

export const metadata = { title: "Admin · Settings — ElevateHer" };

export default async function AdminSettingsPage() {
  await requireRole("admin");
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Platform Settings</h1>
          <p className="mt-1 text-sm text-body">
            Configuration status (values themselves are only stored in server
            environment variables).
          </p>
        </div>
        <Card>
          <SectionHeading title="Integrations" />
          <ul className="space-y-3 text-sm">
            <li className="flex items-center justify-between rounded-xl border border-line px-4 py-3">
              <span className="flex items-center gap-2 text-plum">
                <Database className="h-4 w-4 text-brand" /> Supabase database &
                auth
              </span>
              <Badgeish ok={configured} />
            </li>
            <li className="flex items-center justify-between rounded-xl border border-line px-4 py-3">
              <span className="flex items-center gap-2 text-plum">
                <ShieldCheck className="h-4 w-4 text-brand" /> Row Level
                Security policies
              </span>
              <Badgeish ok={configured} />
            </li>
          </ul>
          <p className="mt-4 text-xs text-body/70">
            Environment variables live in{" "}
            <code className="rounded bg-brand-light px-1">.env.local</code>{" "}
            (never committed). See{" "}
            <code className="rounded bg-brand-light px-1">.env.example</code>{" "}
            for the full list.
          </p>
        </Card>
      </div>
    </AppLayout>
  );
}

function Badgeish({ ok }: { ok: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
    >
      {ok ? "Configured" : "Not configured"}
    </span>
  );
}
