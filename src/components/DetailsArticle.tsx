import { auth } from "@/auth";
import {
  isBlogPostFavorite,
  isBlogPostLiked,
  type BlogPostDetails,
} from "@/lib/blogPosts";
import { getBlogPostComments, type CurrentUser } from "@/lib/comments";
import { sanitizeArticleHtml } from "@/lib/sanitize";
import DetailsArticleInfoCard from "./DetailsArticleInfoCard";
import CommentArea from "./CommentArea";
import ArticleOwnerActions from "./ArticleOwnerActions";

const COMMENTS_PAGE_SIZE = 2;

export default async function DetailsArticle({
  post,
}: {
  post: BlogPostDetails;
}) {
  const [initial, session] = await Promise.all([
    getBlogPostComments(post.id, 0, COMMENTS_PAGE_SIZE),
    auth(),
  ]);

  const currentUser: CurrentUser | null = session?.user
    ? {
        id: session.user.id,
        name: session.user.name ?? "",
        image: session.user.image ?? "",
      }
    : null;

  const isOwner = Boolean(currentUser?.id) && currentUser?.id === post.authorId;
  const [isFavorite, isLiked] = currentUser
    ? await Promise.all([
        isBlogPostFavorite(currentUser.id, post.id),
        isBlogPostLiked(currentUser.id, post.id),
      ])
    : [false, false];

  return (
    <div className="container py-5 text-center">
      <div className="row">
        <div className="col">
          {isOwner && <ArticleOwnerActions postId={post.id} />}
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
            title={post.title}
            currentUser={currentUser}
            initialComments={initial.comments}
            initialTotal={initial.totalComments}
            pageSize={COMMENTS_PAGE_SIZE}
            isFavorite={isFavorite}
            isLiked={isLiked}
            likesCount={post.likesCount}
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
