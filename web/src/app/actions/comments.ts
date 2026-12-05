"use server";

import { Types, isValidObjectId } from "mongoose";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Author } from "@/models/Author";
import { BlogPost } from "@/models/BlogPost";
import { Comment } from "@/models/Comment";

export type CommentActionResult = {
  error?: string;
  success?: boolean;
  totalComments?: number;
};

export async function createCommentAction(data: {
  blogPostId: string;
  content: string;
  rating: number;
}): Promise<CommentActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { error: "You must be logged in to comment" };

  const { blogPostId, content, rating } = data ?? {};
  if (typeof blogPostId !== "string" || !isValidObjectId(blogPostId)) {
    return { error: "Invalid blog post" };
  }
  if (typeof content !== "string" || !content.trim() || content.length > 2000) {
    return { error: "Please write a comment (max 2000 characters)" };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Rating must be between 1 and 5" };
  }

  await connectToDatabase();

  if (!(await BlogPost.exists({ _id: blogPostId }))) {
    return { error: "Blog post not found" };
  }

  const comment = await Comment.create({
    content: content.trim(),
    rating,
    blogPost: new Types.ObjectId(blogPostId),
    author: new Types.ObjectId(session.user.id),
  });

  await BlogPost.updateOne(
    { _id: blogPostId },
    { $push: { comments: comment._id } },
  );
  await Author.updateOne(
    { _id: session.user.id },
    { $push: { comments: comment._id } },
  );

  const totalComments = await Comment.countDocuments({ blogPost: blogPostId });
  return { success: true, totalComments };
}

export async function deleteCommentAction(data: {
  blogPostId: string;
  commentId: string;
}): Promise<CommentActionResult> {
  const session = await auth();
  if (!session?.user?.id) return { error: "You must be logged in" };

  const { blogPostId, commentId } = data ?? {};
  if (
    typeof blogPostId !== "string" ||
    typeof commentId !== "string" ||
    !isValidObjectId(blogPostId) ||
    !isValidObjectId(commentId)
  ) {
    return { error: "Invalid request" };
  }

  await connectToDatabase();

  const deleted = await Comment.findOneAndDelete({
    _id: commentId,
    blogPost: blogPostId,
    author: session.user.id,
  });
  if (!deleted) return { error: "Comment not found" };

  await BlogPost.updateOne(
    { _id: blogPostId },
    { $pull: { comments: deleted._id } },
  );
  await Author.updateOne(
    { _id: session.user.id },
    { $pull: { comments: deleted._id } },
  );

  const totalComments = await Comment.countDocuments({ blogPost: blogPostId });
  return { success: true, totalComments };
}
