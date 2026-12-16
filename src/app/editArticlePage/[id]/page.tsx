import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import NewArticleForm from "@/components/NewArticleForm";
import { getBlogPostById } from "@/lib/blogPosts";

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const post = await getBlogPostById(id);
  if (!post) notFound();

  if (post.authorId !== session.user.id) redirect(`/detailsArticlePage/${id}`);

  return (
    <NewArticleForm
      initial={{
        id: post.id,
        title: post.title,
        cover: post.cover,
        category: post.category,
        content: post.content,
      }}
    />
  );
}
