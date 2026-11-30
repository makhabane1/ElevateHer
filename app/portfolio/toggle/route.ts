import { NextResponse, type NextRequest } from "next/server";
import {
  deleteProject,
  toggleProjectVisibility,
} from "@/app/portfolio/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "toggle");
  try {
    if (intent === "delete") await deleteProject(formData);
    else await toggleProjectVisibility(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/portfolio", request.url), {
    status: 302,
  });
}
