import { NextResponse, type NextRequest } from "next/server";
import { resolveReport, moderatePost } from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "resolve");
  try {
    if (intent === "moderate") await moderatePost(formData);
    else await resolveReport(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/community", request.url), {
    status: 302,
  });
}
