import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { syncAdzunaOpportunities } from "@/lib/opportunities/adzuna";

export const dynamic = "force-dynamic";

function hasValidCronSecret(authorization: string | null) {
  const expected = process.env.CRON_SECRET;
  const provided = authorization?.match(/^Bearer (.+)$/i)?.[1];
  if (!expected || !provided) return false;

  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);
  return (
    expectedBuffer.length === providedBuffer.length &&
    timingSafeEqual(expectedBuffer, providedBuffer)
  );
}

export async function GET(request: Request) {
  if (!hasValidCronSecret(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await syncAdzunaOpportunities();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Opportunity sync failed.";
    console.error("Scheduled opportunity sync failed:", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
