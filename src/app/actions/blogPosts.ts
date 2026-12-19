"use server";

import { Types } from "mongoose";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { CATEGORY_VALUES } from "@/lib/categories";
import { connectToDatabase } from "@/lib/mongodb";
import { sanitizeArticleHtml } from "@/lib/sanitize";
import { Author } from "@/models/Author";
import { BlogPost } from "@/models/BlogPost";
import { Comment } from "@/models/Comment";
import { calculateReadTime } from "@/lib/readingTime";
import { deleteImageIfUnused } from "@/lib/imageCleanup";

export type BlogPostActionResult = {
  error?: string;
  success?: boolean;
  id?: string;
};

type BlogPostInput = {
  title: string;
  cover: string;
  category: string;
  content: string;
};

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validateInput(data: BlogPostInput, currentCover?: string) {
  const { title, cover, category, content } = data ?? {};

  if (typeof title !== "string" || !title.trim() || title.length > 200) {
    return { error: "Please enter a title (max 200 characters)" };
  }
  const coverUnchanged = currentCover !== undefined && cover === currentCover;
  if (
    typeof cover !== "string" ||
    cover.length > 2000 ||
    (!coverUnchanged && !isHttpUrl(cover))
  ) {
    return { error: "Please provide a valid cover image" };
  }
  if (typeof category !== "string" || !CATEGORY_VALUES.has(category)) {
    return { error: "Please select a valid category" };
  }
  if (typeof content !== "string" || content.length > 100_000) {
    return { error: "Please write the article content" };
  }

  const cleanContent = sanitizeArticleHtml(
    content.replace(/&nbsp;|\u00a0/g, " "),
  );
  const hasContent =
    cleanContent.replace(/<[^>]*>/g, "").trim().length > 0 ||
    cleanContent.includes("<img");
  if (!hasContent) return { error: "Please write the article content" };

  return {
    values: {
      title: title.trim(),
      cover,
      category,
      content: cleanContent,
      readTime: calculateReadTime(cleanContent),
    },
  };
}

export async function createBlogPostAction(
  data: BlogPostInput,
): Promise<BlogPostActionResult> {
  const session = await auth();
  if (!session?.user?.id)
    return { error: "You must be logged in to post an article" };

  const checked = validateInput(data);
  if ("error" in checked) return { error: checked.error };

  await connectToDatabase();

  const post = await BlogPost.create({
    ...checked.values,
    author: new Types.ObjectId(session.user.id),
  });

  await Author.updateOne(
    { _id: session.user.id },
    { $push: { blogPosts: post._id } },
  );

  return { success: true, id: String(post._id) };
}

export async function updateBlogPostAction(
  id: string,
  data: BlogPostInput,
): Promise<BlogPostActionResult> {
  const session = await auth();
  if (!session?.user?.id)
    return { error: "You must be logged in to edit an article" };
  if (typeof id !== "string" || !Types.ObjectId.isValid(id))
    return { error: "Article not found" };

  await connectToDatabase();

  const post = await BlogPost.findById(id);
  if (!post) return { error: "Article not found" };

  if (String(post.author) !== session.user.id)
    return { error: "You can only edit your own articles" };

  const checked = validateInput(data, post.cover);
  if ("error" in checked) return { error: checked.error };

  const previousCover = post.cover;
  post.set(checked.values);
  await post.save();

  if (previousCover !== checked.values.cover) {
    await deleteImageIfUnused(previousCover, { postId: post._id });
  }

  revalidatePath("/articles");
  revalidatePath(`/articles/${id}`);

  return { success: true, id };
}

export async function deleteBlogPostAction(
  id: string,
): Promise<BlogPostActionResult> {
  const session = await auth();
  if (!session?.user?.id)
    return { error: "You must be logged in to delete an article" };
  if (typeof id !== "string" || !Types.ObjectId.isValid(id))
    return { error: "Article not found" };

  await connectToDatabase();

  const post = await BlogPost.findOneAndDelete({
    _id: id,
    author: session.user.id,
  });
  if (!post) return { error: "Article not found" };

  await Promise.all([
    Comment.deleteMany({ blogPost: post._id }),
    Author.updateOne(
      { _id: session.user.id },
      { $pull: { blogPosts: post._id } },
    ),
    Author.updateMany(
      { favorites: post._id },
      { $pull: { favorites: post._id } },
    ),
    deleteImageIfUnused(post.cover, { postId: post._id }),
  ]);

  revalidatePath("/articles");

  return { success: true };
}
