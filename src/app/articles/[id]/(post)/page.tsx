import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostById } from "@/lib/blogPosts";
import { createExcerpt } from "@/lib/excerpt";
import DetailsArticle from "@/components/DetailsArticle";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = await getBlogPostById(id);
  if (!post) return { title: "Thread Blog" };

  const description = createExcerpt(post.content, 160);
  const url = `/articles/${post.id}`;

  return {
    title: `${post.title} | Thread Blog`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: "Thread Blog",
      title: post.title,
      description,
      url,
      images: [{ url: post.cover }],
      publishedTime: post.createdAt,
      authors: [`${post.author.name} ${post.author.surname}`.trim()],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [post.cover],
    },
  };
}

export default async function DetailsArticlePage({ params }: Props) {
  const { id } = await params;
  const post = await getBlogPostById(id);
  if (!post) notFound();

  return <DetailsArticle post={post} />;
}
