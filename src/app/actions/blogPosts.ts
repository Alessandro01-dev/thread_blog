"use server";

import { Types } from "mongoose";
import { auth } from "@/auth";
import { CATEGORY_VALUES } from "@/lib/categories";
import { connectToDatabase } from "@/lib/mongodb";
import { sanitizeArticleHtml } from "@/lib/sanitize";
import { Author } from "@/models/Author";
import { BlogPost } from "@/models/BlogPost";

export type BlogPostActionResult = {
  error?: string;
  success?: boolean;
  id?: string;
};

const READ_TIME_UNITS = ["seconds", "minutes", "hours"];

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export async function createBlogPostAction(data: {
  title: string;
  cover: string;
  category: string;
  readTimeValue: number;
  readTimeUnit: string;
  content: string;
}): Promise<BlogPostActionResult> {
  const session = await auth();
  if (!session?.user?.id)
    return { error: "You must be logged in to post an article" };

  const { title, cover, category, readTimeValue, readTimeUnit, content } =
    data ?? {};

  if (typeof title !== "string" || !title.trim() || title.length > 200) {
    return { error: "Please enter a title (max 200 characters)" };
  }
  if (typeof cover !== "string" || cover.length > 2000 || !isHttpUrl(cover)) {
    return { error: "Please provide a valid cover image" };
  }
  if (typeof category !== "string" || !CATEGORY_VALUES.has(category)) {
    return { error: "Please select a valid category" };
  }
  if (
    !Number.isInteger(readTimeValue) ||
    readTimeValue < 1 ||
    readTimeValue > 999 ||
    !READ_TIME_UNITS.includes(readTimeUnit)
  ) {
    return { error: "Please enter a valid read time" };
  }
  if (typeof content !== "string" || content.length > 100_000) {
    return { error: "Please write the article content" };
  }

  const cleanContent = sanitizeArticleHtml(content);
  const hasContent =
    cleanContent.replace(/<[^>]*>/g, "").trim().length > 0 ||
    cleanContent.includes("<img");
  if (!hasContent) return { error: "Please write the article content" };

  await connectToDatabase();

  const post = await BlogPost.create({
    title: title.trim(),
    cover,
    category,
    readTime: { value: readTimeValue, unit: readTimeUnit },
    content: cleanContent,
    author: new Types.ObjectId(session.user.id),
  });

  await Author.updateOne(
    { _id: session.user.id },
    { $push: { blogPosts: post._id } },
  );

  return { success: true, id: String(post._id) };
}
