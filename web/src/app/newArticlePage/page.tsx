import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function NewArticlePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="container py-5">
      <h1 className="fs-3">New article</h1>
      <p className="text-secondary">The article form is coming next.</p>
    </div>
  );
}
