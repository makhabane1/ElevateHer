import { NextResponse, type NextRequest } from "next/server";
import {
  addComment,
  reactToPost,
  reportContent,
  joinGroup,
} from "@/app/community/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "comment");
  try {
    if (intent === "comment") await addComment(formData);
    else if (intent === "react") await reactToPost(formData);
    else if (intent === "report") await reportContent(formData);
    else if (intent === "join") await joinGroup(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/community", request.url), {
    status: 302,
  });
}
