"use server";

import { Types } from "mongoose";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Author } from "@/models/Author";
import { BlogPost } from "@/models/BlogPost";

export type FavoriteActionResult = {
  error?: string;
  isFavorite?: boolean;
};

export async function setFavoriteAction(
  blogPostId: string,
  favorite: boolean,
): Promise<FavoriteActionResult> {
  const session = await auth();
  if (!session?.user?.id)
    return { error: "You must be logged in to save articles" };
  if (typeof blogPostId !== "string" || !Types.ObjectId.isValid(blogPostId))
    return { error: "Article not found" };

  await connectToDatabase();

  const postId = new Types.ObjectId(blogPostId);

  if (favorite) {
    const exists = await BlogPost.exists({ _id: postId });
    if (!exists) return { error: "Article not found" };

    await Author.updateOne(
      { _id: session.user.id },
      { $addToSet: { favorites: postId } },
    );
  } else {
    await Author.updateOne(
      { _id: session.user.id },
      { $pull: { favorites: postId } },
    );
  }

  revalidatePath("/favoritesPage");

  return { isFavorite: Boolean(favorite) };
}
