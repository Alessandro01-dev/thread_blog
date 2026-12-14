import { NextRequest, NextResponse } from "next/server";
import { getArticleSuggestions } from "@/lib/blogPosts";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const q = (params.get("q") ?? "").trim().slice(0, 100);
  const category = (params.get("category") ?? "").slice(0, 50);

  if (q.length < 3) return NextResponse.json([]);

  const suggestions = await getArticleSuggestions(q, category);
  return NextResponse.json(suggestions);
}
