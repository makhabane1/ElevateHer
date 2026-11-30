import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState } from "@/components/ui";
import { format } from "date-fns";
import { setUserRole } from "../actions";

export const metadata = { title: "Admin · Users — ElevateHer" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireRole("admin");
  const { error: pageError } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <AppLayout>
      <div className="space-y-6">
        {pageError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {pageError}
          </p>
        )}
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="mt-1 text-sm text-body">
            View users and manage roles. Role changes take effect immediately at
            the database level.
          </p>
        </div>
        {(users ?? []).length === 0 ? (
          <EmptyState
            title="No users yet"
            description="Users appear here as they register."
          />
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-body/70">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Joined</th>
                  <th className="py-2">Change role</th>
                </tr>
              </thead>
              <tbody>
                {(users ?? []).map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-line/60 last:border-0"
                  >
                    <td className="py-2.5 pr-4 font-medium text-plum">
                      {u.full_name || "—"}
                    </td>
                    <td className="py-2.5 pr-4 text-body">{u.email}</td>
                    <td className="py-2.5 pr-4">
                      <Badge
                        tone={
                          u.role === "admin"
                            ? "warn"
                            : u.role === "mentor"
                              ? "pink"
                              : "brand"
                        }
                        className="capitalize"
                      >
                        {u.role}
                      </Badge>
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-body/70">
                      {format(new Date(u.created_at), "d MMM yyyy")}
                    </td>
                    <td className="py-2.5">
                      <form
                        action="/admin/users/role"
                        method="post"
                        className="flex items-center gap-2"
                      >
                        <input type="hidden" name="id" value={u.id} />
                        <select
                          name="role"
                          defaultValue={u.role}
                          className="rounded-lg border border-line px-2 py-1 text-xs"
                          aria-label={`Role for ${u.email}`}
                        >
                          <option value="learner">learner</option>
                          <option value="mentor">mentor</option>
                          <option value="admin">admin</option>
                        </select>
                        <button className="rounded-lg bg-brand-light px-3 py-1 text-xs font-medium text-brand-deep">
                          Update
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
        <p className="text-xs text-body/70">
          Heads-up: granting admin access is an audit-sensitive action — only
          promote people you trust.
        </p>
      </div>
    </AppLayout>
  );
}
