import { cache } from "react";
import { Types, isValidObjectId } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { BlogPost } from "@/models/BlogPost";
import { createExcerpt } from "@/lib/excerpt";
import { Author } from "@/models/Author";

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

const CARD_FIELDS = "title cover category readTime createdAt content author";

type CardSource = {
  _id: unknown;
  title: string;
  cover: string;
  category: string;
  content?: string;
  readTime?: { value?: number; unit?: string } | null;
  createdAt: Date;
  author: { name: string; surname?: string; avatar?: string } | null;
};

function toBlogPostCard(doc: CardSource): BlogPostCard {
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
    createdAt: new Date(doc.createdAt).toISOString(),
    author: {
      name: doc.author?.name ?? "Unknown",
      surname: doc.author?.surname ?? "",
      avatar: doc.author?.avatar ?? "",
    },
  };
}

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
      .select(CARD_FIELDS)
      .populate("author", "name surname avatar")
      .lean(),
    BlogPost.countDocuments(filter),
  ]);

  const blogPosts = docs.map((doc) =>
    toBlogPostCard(doc as unknown as CardSource),
  );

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
  likesCount: number;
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
      likesCount: doc.likes?.length ?? 0,
    };
  },
);

export async function getFavoriteIds(
  authorId: string | null | undefined,
): Promise<string[]> {
  if (!authorId) return [];

  await connectToDatabase();

  const author = await Author.findById(authorId).select("favorites").lean();
  return (author?.favorites ?? []).map((id) => String(id));
}

export async function isBlogPostFavorite(
  authorId: string,
  blogPostId: string,
): Promise<boolean> {
  await connectToDatabase();

  const found = await Author.exists({
    _id: authorId,
    favorites: new Types.ObjectId(blogPostId),
  });
  return Boolean(found);
}

export async function isBlogPostLiked(
  authorId: string,
  blogPostId: string,
): Promise<boolean> {
  await connectToDatabase();

  const found = await BlogPost.exists({
    _id: blogPostId,
    likes: new Types.ObjectId(authorId),
  });
  return Boolean(found);
}

export async function getFavoriteBlogPosts(
  authorId: string,
  page: number,
  pageSize: number,
) {
  const ids = (await getFavoriteIds(authorId)).reverse();
  const totalBlogPosts = ids.length;
  const pageIds = ids.slice((page - 1) * pageSize, page * pageSize);

  const docs = pageIds.length
    ? await BlogPost.find({
        _id: { $in: pageIds.map((id) => new Types.ObjectId(id)) },
      })
        .select(CARD_FIELDS)
        .populate("author", "name surname avatar")
        .lean()
    : [];

  const byId = new Map(docs.map((doc) => [String(doc._id), doc]));
  const blogPosts = pageIds
    .map((id) => byId.get(id))
    .filter((doc) => doc !== undefined)
    .map((doc) => toBlogPostCard(doc as unknown as CardSource));

  return {
    page,
    pageSize,
    totalBlogPosts,
    totalPages: Math.ceil(totalBlogPosts / pageSize),
    blogPosts,
  };
}
