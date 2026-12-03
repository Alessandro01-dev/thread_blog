import { cache } from "react";
import { isValidObjectId } from "mongoose";
import { Comment } from "@/models/Comment";
import { connectToDatabase } from "@/lib/mongodb";
import { BlogPost } from "@/models/BlogPost";
import "@/models/Author";

export type BlogPostCard = {
  id: string;
  title: string;
  cover: string;
  author: { name: string; surname: string; avatar: string };
};

export async function getBlogPosts(page: number, pageSize: number) {
  await connectToDatabase();

  const [docs, totalBlogPosts] = await Promise.all([
    BlogPost.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .populate("author", "name surname avatar")
      .lean(),
    BlogPost.countDocuments(),
  ]);

  const blogPosts: BlogPostCard[] = docs.map((doc) => {
    const author = doc.author as unknown as {
      name: string;
      surname: string;
      avatar: string;
    } | null;
    return {
      id: String(doc._id),
      title: doc.title,
      cover: doc.cover,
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
  content: string;
  readTime: { value: number; unit: string };
  createdAt: string;
  author: { name: string; surname: string; avatar: string };
  totalComments: number;
};

export const getBlogPostById = cache(
  async (id: string): Promise<BlogPostDetails | null> => {
    if (!isValidObjectId(id)) return null;

    await connectToDatabase();

    const doc = await BlogPost.findById(id)
      .populate("author", "name surname avatar")
      .lean();
    if (!doc) return null;

    const totalComments = await Comment.countDocuments({ blogPost: doc._id });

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
      content: doc.content,
      readTime: { value: doc.readTime.value, unit: doc.readTime.unit },
      createdAt: new Date(createdAt).toISOString(),
      author: {
        name: author?.name ?? "Unknown",
        surname: author?.surname ?? "",
        avatar: author?.avatar ?? "",
      },
      totalComments,
    };
  },
);
