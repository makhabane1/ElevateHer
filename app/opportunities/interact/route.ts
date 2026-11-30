import { NextResponse, type NextRequest } from "next/server";
import {
  toggleSaveOpportunity,
  trackFromOpportunity,
} from "@/app/opportunities/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "save");
  try {
    if (intent === "track") await trackFromOpportunity(formData);
    else await toggleSaveOpportunity(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/opportunities", request.url), {
    status: 302,
  });
}
