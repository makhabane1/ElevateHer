import { NextResponse, type NextRequest } from "next/server";
import { deletePost, editPost } from "@/app/community/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const isDelete = formData.get("intent") === "delete";
  try {
    if (isDelete) await deletePost(formData);
    else await editPost(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/community", request.url), {
    status: 302,
  });
}
