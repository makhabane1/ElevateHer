import { NextResponse, type NextRequest } from "next/server";
import { saveSessionNotes } from "@/app/mentorship/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await saveSessionNotes(formData);
  } catch {
    /* redirect throws — expected */
  }
  return NextResponse.redirect(new URL("/mentorship", request.url), {
    status: 302,
  });
}
