import { NextResponse, type NextRequest } from "next/server";
import { sendMentorshipRequest } from "@/app/mentorship/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await sendMentorshipRequest(formData);
  } catch {
    /* redirect throws — expected */
  }
  return NextResponse.redirect(new URL("/mentorship", request.url), {
    status: 302,
  });
}
