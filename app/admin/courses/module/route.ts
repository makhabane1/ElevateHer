import { NextResponse, type NextRequest } from "next/server";
import { addModule } from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await addModule(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/courses", request.url), {
    status: 302,
  });
}
