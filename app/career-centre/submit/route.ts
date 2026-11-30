import { NextResponse, type NextRequest } from "next/server";
import {
  saveDocument,
  deleteDocument,
  trackApplication,
  removeApplication,
  saveInterviewAnswer,
} from "@/app/career-centre/actions";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "doc");
  try {
    if (intent === "doc") await saveDocument(formData);
    else if (intent === "delete") await deleteDocument(formData);
    else if (intent === "app") await trackApplication(formData);
    else if (intent === "app-remove") await removeApplication(formData);
    else if (intent === "app-status") await trackApplication(formData);
    else if (intent === "interview") await saveInterviewAnswer(formData);
  } catch {
    /* redirect throws */
  }
  return NextResponse.redirect(new URL("/career-centre", request.url), {
    status: 302,
  });
}
