import { NextResponse, type NextRequest } from "next/server";
import { resolveReport } from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await resolveReport(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/community", request.url), {
    status: 302,
  });
}
