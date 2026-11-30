import { NextResponse, type NextRequest } from "next/server";
import { removeApplication } from "@/app/career-centre/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await removeApplication(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/career-centre", request.url), {
    status: 302,
  });
}
