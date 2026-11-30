import { NextResponse, type NextRequest } from "next/server";
import { reviewMentorApplication } from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await reviewMentorApplication(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/mentors", request.url), {
    status: 302,
  });
}
