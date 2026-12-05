import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Comment } from "@/models/Comment";
import "@/models/Author";

export type CommentItem = {
  id: string;
  content: string;
  rating: number;
  createdAt: string;
  author: { id: string; name: string; surname: string; avatar: string };
};

export type CurrentUser = { id: string; name: string; image: string };

export async function getBlogPostComments(
  blogPostId: string,
  skip: number,
  limit: number,
) {
  await connectToDatabase();

  const filter = { blogPost: new Types.ObjectId(blogPostId) };

  const [docs, totalComments] = await Promise.all([
    Comment.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("author", "name surname avatar")
      .lean(),
    Comment.countDocuments(filter),
  ]);

  const comments: CommentItem[] = docs.map((doc) => {
    const author = doc.author as unknown as {
      _id: Types.ObjectId;
      name: string;
      surname: string;
      avatar: string;
    } | null;
    const createdAt = (doc as unknown as { createdAt: Date }).createdAt;

    return {
      id: String(doc._id),
      content: doc.content,
      rating: doc.rating,
      createdAt: new Date(createdAt).toISOString(),
      author: {
        id: author ? String(author._id) : "",
        name: author?.name ?? "Unknown",
        surname: author?.surname ?? "",
        avatar: author?.avatar ?? "",
      },
    };
  });

  return { comments, totalComments };
}
