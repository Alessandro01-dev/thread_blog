import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostById } from "@/lib/blogPosts";
import DetailsArticle from "@/components/DetailsArticle";

type Props = { params: Promise<{ blogPostId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { blogPostId } = await params;
  const post = await getBlogPostById(blogPostId);
  return { title: post ? `${post.title} | Thread Blog` : "Thread Blog" };
}

export default async function DetailsArticlePage({ params }: Props) {
  const { blogPostId } = await params;
  const post = await getBlogPostById(blogPostId);
  if (!post) notFound();

  return <DetailsArticle post={post} />;
}
