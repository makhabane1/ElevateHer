import { NextResponse, type NextRequest } from "next/server";
import { moderatePost } from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await moderatePost(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/community", request.url), {
    status: 302,
  });
}
