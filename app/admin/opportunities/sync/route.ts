import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/supabase-server";
import { syncAdzunaOpportunities } from "@/lib/opportunities/adzuna";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  await requireRole("admin");
  const destination = new URL("/admin/opportunities", request.url);

  try {
    const result = await syncAdzunaOpportunities();
    destination.searchParams.set("synced", String(result.listingsSynced));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Opportunity sync failed.";
    destination.searchParams.set("sync_error", message);
  }

  return NextResponse.redirect(destination, { status: 303 });
}
