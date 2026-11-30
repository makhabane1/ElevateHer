import { NextResponse, type NextRequest } from "next/server";
import { deleteOpportunity } from "@/app/admin/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    await deleteOpportunity(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/admin/opportunities", request.url), {
    status: 302,
  });
}
