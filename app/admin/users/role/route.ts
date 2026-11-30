import { NextResponse, type NextRequest } from "next/server";
import { setUserRole } from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await setUserRole(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/users", request.url), {
    status: 302,
  });
}
