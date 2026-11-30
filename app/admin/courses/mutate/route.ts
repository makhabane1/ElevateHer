import { NextResponse, type NextRequest } from "next/server";
import {
  toggleCoursePublished,
  addModule,
  addLesson,
} from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "toggle");
  try {
    if (intent === "module") await addModule(formData);
    else if (intent === "lesson") await addLesson(formData);
    else await toggleCoursePublished(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/courses", request.url), {
    status: 302,
  });
}
