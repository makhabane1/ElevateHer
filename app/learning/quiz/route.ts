import { NextResponse, type NextRequest } from "next/server";
import { saveQuizAnswer } from "@/app/learning/actions";

// POST route so the plain HTML quiz form can post to a URL endpoint.
export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await saveQuizAnswer(formData);
  } catch {
    // saveQuizAnswer may call redirect(), which throws — that's expected behaviour
  }
  const lesson = String(formData.get("lesson_id") ?? "");
  return NextResponse.redirect(
    new URL(`/learning/quiz-result?lesson=${lesson}`, request.url),
    { status: 302 },
  );
}
