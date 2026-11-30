import { NextResponse, type NextRequest } from "next/server";
import { deleteProject } from "@/app/portfolio/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await deleteProject(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/portfolio", request.url), {
    status: 302,
  });
}
