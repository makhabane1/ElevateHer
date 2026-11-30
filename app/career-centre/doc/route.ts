import { NextResponse, type NextRequest } from "next/server";
import { saveDocument } from "@/app/career-centre/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await saveDocument(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/career-centre", request.url), {
    status: 302,
  });
}
