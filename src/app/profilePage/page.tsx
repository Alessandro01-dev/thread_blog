import { redirect } from "next/navigation";
import { auth } from "@/auth";
import ProfileForm from "@/components/ProfileForm";
import { GUEST_EMAIL } from "@/lib/guest";
import { connectToDatabase } from "@/lib/mongodb";
import { Author } from "@/models/Author";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  await connectToDatabase();
  const author = await Author.findById(session.user.id)
    .select("name surname email avatar googleId githubId")
    .lean();
  if (!author) redirect("/login");

  return (
    <ProfileForm
      initial={{
        name: author.name,
        surname: author.surname ?? "",
        email: author.email,
        avatar: author.avatar ?? "",
      }}
      readOnly={author.email === GUEST_EMAIL}
      surnameOptional={Boolean(author.googleId || author.githubId)}
    />
  );
}
