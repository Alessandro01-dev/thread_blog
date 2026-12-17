import type { Types } from "mongoose";
import { deleteCloudinaryImage } from "@/lib/cloudinary";
import { Author } from "@/models/Author";
import { BlogPost } from "@/models/BlogPost";

export async function deleteImageIfUnused(
  url: string,
  exclude: { postId?: Types.ObjectId; authorId?: Types.ObjectId } = {},
) {
  const [usedByPost, usedByAuthor] = await Promise.all([
    BlogPost.exists({
      cover: url,
      ...(exclude.postId ? { _id: { $ne: exclude.postId } } : {}),
    }),
    Author.exists({
      avatar: url,
      ...(exclude.authorId ? { _id: { $ne: exclude.authorId } } : {}),
    }),
  ]);

  if (!usedByPost && !usedByAuthor) await deleteCloudinaryImage(url);
}
