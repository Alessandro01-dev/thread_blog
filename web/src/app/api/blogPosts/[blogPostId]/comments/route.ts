import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { getBlogPostComments } from "@/lib/comments";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ blogPostId: string }> },
) {
  const { blogPostId } = await params;

  if (!isValidObjectId(blogPostId)) {
    return NextResponse.json(
      { message: "Invalid blog post id" },
      { status: 400 },
    );
  }

  const { searchParams } = new URL(request.url);
  const skip = Math.max(0, Math.floor(Number(searchParams.get("skip"))) || 0);
  const limit = Math.min(
    50,
    Math.max(1, Math.floor(Number(searchParams.get("limit"))) || 2),
  );

  const data = await getBlogPostComments(blogPostId, skip, limit);
  return NextResponse.json(data);
}
