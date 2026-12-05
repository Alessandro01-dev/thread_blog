import { redirect } from "next/navigation";
import { auth } from "@/auth";
import NewArticleForm from "@/components/NewArticleForm";

export default async function NewArticlePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return <NewArticleForm />;
}
