import { NextRequest, NextResponse } from "next/server";
import { getArticleSuggestions } from "@/lib/blogPosts";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);

  if (q.length < 3) return NextResponse.json([]);

  const suggestions = await getArticleSuggestions(q);
  return NextResponse.json(suggestions);
}
