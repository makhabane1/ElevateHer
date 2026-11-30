import { NextResponse, type NextRequest } from "next/server";
import {
  toggleOpportunityPublished,
  deleteOpportunity,
} from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "toggle");
  try {
    if (intent === "delete") await deleteOpportunity(formData);
    else await toggleOpportunityPublished(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/opportunities", request.url), {
    status: 302,
  });
}
