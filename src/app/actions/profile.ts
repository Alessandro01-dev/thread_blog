"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { getCloudinaryPublicId } from "@/lib/cloudinary";
import { GUEST_EMAIL } from "@/lib/guest";
import { deleteImageIfUnused } from "@/lib/imageCleanup";
import { connectToDatabase } from "@/lib/mongodb";
import { Author } from "@/models/Author";

export type ProfileActionResult = { error?: string; success?: boolean };

const MAX_NAME_LENGTH = 50;

export async function updateProfileAction(data: {
  name: string;
  surname: string;
  avatar?: string | null;
}): Promise<ProfileActionResult> {
  const session = await auth();
  if (!session?.user?.id)
    return { error: "You must be logged in to edit your profile" };

  const { name, surname, avatar } = data ?? {};

  if (
    typeof name !== "string" ||
    typeof surname !== "string" ||
    !name.trim() ||
    name.trim().length > MAX_NAME_LENGTH ||
    surname.trim().length > MAX_NAME_LENGTH
  ) {
    return {
      error: "Please enter a valid name and surname (max 50 characters)",
    };
  }

  await connectToDatabase();

  const author = await Author.findById(session.user.id);
  if (!author) return { error: "Your account no longer exists" };

  const isOAuthAccount = Boolean(author.googleId || author.githubId);
  if (!surname.trim() && !isOAuthAccount) {
    return {
      error: "Please enter a valid name and surname (max 50 characters)",
    };
  }

  if (author.email === GUEST_EMAIL)
    return { error: "The guest account cannot be edited" };

  let previousAvatar: string | undefined;
  if (avatar !== undefined) {
    if (
      avatar !== null &&
      (typeof avatar !== "string" ||
        avatar.length > 2000 ||
        !getCloudinaryPublicId(avatar))
    ) {
      return { error: "Please provide a valid profile picture" };
    }
    previousAvatar = author.avatar ?? undefined;
    author.avatar = avatar ?? undefined;
  }

  author.name = name.trim();
  author.surname = surname.trim();
  await author.save();

  if (previousAvatar && previousAvatar !== author.avatar) {
    await deleteImageIfUnused(previousAvatar, { authorId: author._id });
  }

  revalidatePath("/", "layout");
  return { success: true };
}
