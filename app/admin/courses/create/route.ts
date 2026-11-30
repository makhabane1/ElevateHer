import { NextResponse, type NextRequest } from "next/server";
import { createCourse } from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await createCourse(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/courses", request.url), {
    status: 302,
  });
}
