import { connectToDatabase } from "@/lib/mongodb";
import { Author } from "@/models/Author";

export type OAuthProvider = "github" | "google";

type OAuthProfile = {
  provider: OAuthProvider;
  providerAccountId: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
};

type OAuthResult = { authorId: string } | { error: "NoEmail" | "EmailInUse" };

const MAX_NAME_LENGTH = 50;

function splitName(fullName: string | null | undefined, email: string) {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { name: email.split("@")[0].slice(0, MAX_NAME_LENGTH), surname: "" };
  }
  return {
    name: parts[0].slice(0, MAX_NAME_LENGTH),
    surname: parts.slice(1).join(" ").slice(0, MAX_NAME_LENGTH),
  };
}

export async function findOrCreateOAuthAuthor(
  profile: OAuthProfile,
): Promise<OAuthResult> {
  await connectToDatabase();

  const { provider, providerAccountId } = profile;
  const providerFilter =
    provider === "github"
      ? { githubId: providerAccountId }
      : { googleId: providerAccountId };

  const linked = await Author.findOne(providerFilter).select("_id").lean();
  if (linked) return { authorId: String(linked._id) };

  const email = profile.email?.trim();
  if (!email) return { error: "NoEmail" };

  const sameEmail = await Author.findOne({ email }).collation({
    locale: "en",
    strength: 2,
  });
  if (sameEmail) {
    if (sameEmail.password) return { error: "EmailInUse" };

    sameEmail.set(
      provider === "github" ? "githubId" : "googleId",
      providerAccountId,
    );
    await sameEmail.save();
    return { authorId: String(sameEmail._id) };
  }

  const { name, surname } = splitName(profile.name, email);
  try {
    const created = await Author.create({
      name,
      surname,
      email,
      avatar: profile.image ?? undefined,
      ...providerFilter,
    });
    return { authorId: String(created._id) };
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return { error: "EmailInUse" };
    }
    throw error;
  }
}
