import { NextResponse, type NextRequest } from "next/server";
import { addGoal, toggleGoal } from "@/app/mentorship/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const isToggle = formData.has("goal_id");
  try {
    if (isToggle) await toggleGoal(formData);
    else await addGoal(formData);
  } catch {
    /* redirect throws — expected */
  }
  return NextResponse.redirect(new URL("/mentorship", request.url), {
    status: 302,
  });
}
