import { NextResponse, type NextRequest } from "next/server";
import { createPost } from "@/app/community/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await createPost(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/community", request.url), {
    status: 302,
  });
}
