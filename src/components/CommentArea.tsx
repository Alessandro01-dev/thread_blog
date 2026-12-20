"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import toast from "react-hot-toast";
import { deleteCommentAction } from "@/app/actions/comments";
import { useWindowSize } from "@/hooks/useWindowSize";
import type { CommentItem, CurrentUser } from "@/lib/comments";
import CommentsPanel from "./CommentsPanel";
import FavoriteButton from "./FavoriteButton";
import LikeButton from "./LikeButton";
import ShareButton from "./ShareButton";

type Props = {
  blogPostId: string;
  title: string;
  currentUser: CurrentUser | null;
  initialComments: CommentItem[];
  initialTotal: number;
  pageSize: number;
  isFavorite: boolean;
  isLiked: boolean;
  likesCount: number;
};

type CommentsResponse = { comments: CommentItem[]; totalComments: number };

export default function CommentArea({
  blogPostId,
  title,
  currentUser,
  initialComments,
  initialTotal,
  pageSize,
  isFavorite,
  isLiked,
  likesCount,
}: Props) {
  const [show, setShow] = useState(false);
  const [comments, setComments] = useState(initialComments);
  const [totalComments, setTotalComments] = useState(initialTotal);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { size } = useWindowSize();

  const isDesktop = size === null || size > 576;

  const fetchComments = async (skip: number, limit: number) => {
    const response = await fetch(
      `/api/articles/${blogPostId}/comments?skip=${skip}&limit=${limit}`,
    );
    if (!response.ok) throw new Error("Unable to load comments");
    return (await response.json()) as CommentsResponse;
  };

  const loadMore = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchComments(comments.length, pageSize);
      setComments((prev) => [...prev, ...data.comments]);
      setTotalComments(data.totalComments);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load comments");
    } finally {
      setIsLoading(false);
    }
  };

  const refresh = async () => {
    try {
      const data = await fetchComments(0, Math.max(pageSize, comments.length));
      setComments(data.comments);
      setTotalComments(data.totalComments);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load comments");
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!window.confirm("Do you want to delete this comment?")) return;
    const result = await deleteCommentAction({ blogPostId, commentId });
    if (result.error) {
      toast.error(result.error);
      return;
    }
    toast.success("Comment deleted");
    await refresh();
  };

  return (
    <>
      <div className="comment-area-container d-flex align-items-center justify-content-between border-bottom border-top p-2 mb-5">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <LikeButton
            blogPostId={blogPostId}
            initialIsLiked={isLiked}
            initialCount={likesCount}
            isLoggedIn={Boolean(currentUser)}
            size={22}
          />
          <div
            className="d-flex align-items-center justify-content-between gap-1"
            role="button"
            tabIndex={0}
            onClick={() => setShow(true)}
            onKeyDown={(e) => e.key === "Enter" && setShow(true)}
          >
            <MessageCircle size={22} strokeWidth={1.5} />
            <p className="small m-0 text-body-secondary">{totalComments}</p>
          </div>
        </div>
        <div className="d-flex align-items-center justify-content-between gap-3">
          <FavoriteButton
            blogPostId={blogPostId}
            initialIsFavorite={isFavorite}
            isLoggedIn={Boolean(currentUser)}
            size={22}
          />
          <ShareButton
            blogPostId={blogPostId}
            title={title}
            size={22}
            preferNativeShare={!isDesktop}
          />
        </div>
      </div>

      <CommentsPanel
        show={show}
        onHide={() => setShow(false)}
        isDesktop={isDesktop}
        blogPostId={blogPostId}
        currentUser={currentUser}
        comments={comments}
        totalComments={totalComments}
        isLoading={isLoading}
        error={error}
        onLoadMore={loadMore}
        onCommentsChanged={refresh}
        onDeleteComment={handleDelete}
      />
    </>
  );
}
