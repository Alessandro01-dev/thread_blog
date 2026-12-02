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
