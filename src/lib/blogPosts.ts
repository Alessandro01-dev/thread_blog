import { cache } from "react";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { BlogPost } from "@/models/BlogPost";
import { createExcerpt } from "@/lib/excerpt";
import "@/models/Author";

export type BlogPostCard = {
  id: string;
  title: string;
  cover: string;
  category: string;
  excerpt: string;
  readTime: { value: number; unit: string };
  createdAt: string;
  author: { name: string; surname: string; avatar: string };
};

export type BlogPostFilters = { query?: string; category?: string };

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getBlogCategories() {
  await connectToDatabase();
  const categories: string[] = await BlogPost.distinct("category");
  return categories.sort((a, b) => a.localeCompare(b));
}

export type ArticleSuggestion = { id: string; title: string };

export async function getArticleSuggestions(
  query: string,
  category = "",
  limit = 5,
): Promise<ArticleSuggestion[]> {
  await connectToDatabase();

  const docs = await BlogPost.find({
    title: { $regex: escapeRegExp(query), $options: "i" },
    ...(category ? { category } : {}),
  })
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .select("title")
    .lean();

  return docs.map((doc) => ({ id: String(doc._id), title: doc.title }));
}

export async function getBlogPosts(
  page: number,
  pageSize: number,
  { query, category }: BlogPostFilters = {},
) {
  await connectToDatabase();

  const filter = {
    ...(query ? { title: { $regex: escapeRegExp(query), $options: "i" } } : {}),
    ...(category ? { category } : {}),
  };

  const [docs, totalBlogPosts] = await Promise.all([
    BlogPost.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .select("title cover category readTime createdAt content author")
      .populate("author", "name surname avatar")
      .lean(),
    BlogPost.countDocuments(filter),
  ]);

  const blogPosts: BlogPostCard[] = docs.map((doc) => {
    const author = doc.author as unknown as {
      name: string;
      surname: string;
      avatar: string;
    } | null;
    const createdAt = (doc as unknown as { createdAt: Date }).createdAt;
    return {
      id: String(doc._id),
      title: doc.title,
      cover: doc.cover,
      category: doc.category,
      excerpt: createExcerpt(doc.content ?? ""),
      readTime: {
        value: doc.readTime?.value ?? 0,
        unit: doc.readTime?.unit ?? "minutes",
      },
      createdAt: new Date(createdAt).toISOString(),
      author: {
        name: author?.name ?? "Unknown",
        surname: author?.surname ?? "",
        avatar: author?.avatar ?? "",
      },
    };
  });

  return {
    page,
    pageSize,
    totalBlogPosts,
    totalPages: Math.ceil(totalBlogPosts / pageSize),
    blogPosts,
  };
}

export type BlogPostDetails = {
  id: string;
  title: string;
  cover: string;
  category: string;
  content: string;
  readTime: { value: number; unit: string };
  createdAt: string;
  authorId: string;
  author: { name: string; surname: string; avatar: string };
};

export const getBlogPostById = cache(
  async (id: string): Promise<BlogPostDetails | null> => {
    if (!isValidObjectId(id)) return null;

    await connectToDatabase();

    const doc = await BlogPost.findById(id)
      .populate("author", "name surname avatar")
      .lean();
    if (!doc) return null;

    const author = doc.author as unknown as {
      _id: string;
      name: string;
      surname: string;
      avatar: string;
    } | null;
    const createdAt = (doc as unknown as { createdAt: Date }).createdAt;

    return {
      id: String(doc._id),
      title: doc.title,
      cover: doc.cover,
      category: doc.category,
      content: doc.content,
      readTime: {
        value: doc.readTime?.value ?? 0,
        unit: doc.readTime?.unit ?? "minutes",
      },
      createdAt: new Date(createdAt).toISOString(),
      authorId: author ? String(author._id) : "",
      author: {
        name: author?.name ?? "Unknown",
        surname: author?.surname ?? "",
        avatar: author?.avatar ?? "",
      },
    };
  },
);
