import { redirect } from "next/navigation";
import { auth } from "@/auth";
import LandingHero from "@/components/LandingHero";

export default async function Home() {
  const session = await auth();
  if (session?.user?.id) redirect("/articles");

  return <LandingHero />;
}
