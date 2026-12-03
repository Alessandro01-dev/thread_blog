import type { BlogPostDetails } from "@/lib/blogPosts";
import { getBlogPostComments } from "@/lib/comments";
import { sanitizeArticleHtml } from "@/lib/sanitize";
import DetailsArticleInfoCard from "./DetailsArticleInfoCard";
import CommentArea from "./CommentArea";

const COMMENTS_PAGE_SIZE = 2;

export default async function DetailsArticle({
  post,
}: {
  post: BlogPostDetails;
}) {
  const initial = await getBlogPostComments(post.id, 0, COMMENTS_PAGE_SIZE);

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
          <CommentArea
            blogPostId={post.id}
            initialComments={initial.comments}
            initialTotal={initial.totalComments}
            pageSize={COMMENTS_PAGE_SIZE}
          />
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
