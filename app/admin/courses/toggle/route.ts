import { NextResponse, type NextRequest } from "next/server";
import { toggleCoursePublished } from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await toggleCoursePublished(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/courses", request.url), {
    status: 302,
  });
}
