import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostById } from "@/lib/blogPosts";
import DetailsArticle from "@/components/DetailsArticle";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = await getBlogPostById(id);
  return { title: post ? `${post.title} | Thread Blog` : "Thread Blog" };
}

export default async function DetailsArticlePage({ params }: Props) {
  const { id } = await params;
  const post = await getBlogPostById(id);
  if (!post) notFound();

  return <DetailsArticle post={post} />;
}
