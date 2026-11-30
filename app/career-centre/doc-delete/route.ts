import { NextResponse, type NextRequest } from "next/server";
import { deleteDocument } from "@/app/career-centre/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await deleteDocument(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/career-centre", request.url), {
    status: 302,
  });
}
