import type { BlogPostDetails } from "@/lib/blogPosts";
import { sanitizeArticleHtml } from "@/lib/sanitize";
import DetailsArticleInfoCard from "./DetailsArticleInfoCard";
import CommentArea from "./CommentArea";

export default function DetailsArticle({ post }: { post: BlogPostDetails }) {
  return (
    <div className="container py-5 text-center">
      <div className="row">
        <div className="col">
          <h1 className="my-5">{post.title}</h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="w-100 d-block object-fit-cover"
            src={post.cover}
            alt="cover article image"
          />
          <DetailsArticleInfoCard post={post} />
          <CommentArea totalComments={post.totalComments} />
          <div
            className="article-content"
            dangerouslySetInnerHTML={{
              __html: sanitizeArticleHtml(post.content),
            }}
          />
        </div>
      </div>
    </div>
  );
}
