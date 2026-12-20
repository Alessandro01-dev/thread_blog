"use server";

import { Types } from "mongoose";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { BlogPost } from "@/models/BlogPost";

export type LikeActionResult = {
  error?: string;
  isLiked?: boolean;
  likesCount?: number;
};

export async function setLikeAction(
  blogPostId: string,
  like: boolean,
): Promise<LikeActionResult> {
  const session = await auth();
  if (!session?.user?.id)
    return { error: "You must be logged in to like articles" };
  if (typeof blogPostId !== "string" || !Types.ObjectId.isValid(blogPostId))
    return { error: "Article not found" };

  await connectToDatabase();

  const userId = new Types.ObjectId(session.user.id);

  const post = await BlogPost.findByIdAndUpdate(
    blogPostId,
    like ? { $addToSet: { likes: userId } } : { $pull: { likes: userId } },
    { returnDocument: "after" },
  )
    .select("likes")
    .lean();
  if (!post) return { error: "Article not found" };

  return { isLiked: Boolean(like), likesCount: post.likes?.length ?? 0 };
}
