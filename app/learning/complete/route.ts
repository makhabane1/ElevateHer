import { NextResponse, type NextRequest } from "next/server";
import { completeLesson } from "@/app/learning/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await completeLesson(formData);
  } catch {
    // redirect() throws internally — expected
  }
  const slug = String(formData.get("course_slug") ?? "");
  const lesson = String(formData.get("lesson_id") ?? "");
  return NextResponse.redirect(
    new URL(`/learning/${slug}?lesson=${lesson}`, request.url),
    { status: 302 },
  );
}
