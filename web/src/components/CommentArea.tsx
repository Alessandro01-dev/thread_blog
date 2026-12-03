"use client";

import { useState } from "react";
import { BookmarkPlus, MessageCircle, Share, ThumbsUp } from "lucide-react";
import { useWindowSize } from "@/hooks/useWindowSize";
import type { CommentItem } from "@/lib/comments";
import CommentsPanel from "./CommentsPanel";

type Props = {
  blogPostId: string;
  initialComments: CommentItem[];
  initialTotal: number;
  pageSize: number;
};

export default function CommentArea({
  blogPostId,
  initialComments,
  initialTotal,
  pageSize,
}: Props) {
  const [show, setShow] = useState(false);
  const [comments, setComments] = useState(initialComments);
  const [totalComments, setTotalComments] = useState(initialTotal);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { size } = useWindowSize();

  const isDesktop = size === null || size > 576;

  const loadMore = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/blogPosts/${blogPostId}/comments?skip=${comments.length}&limit=${pageSize}`,
      );
      if (!response.ok) throw new Error("Unable to load comments");

      const data = (await response.json()) as {
        comments: CommentItem[];
        totalComments: number;
      };
      setComments((prev) => [...prev, ...data.comments]);
      setTotalComments(data.totalComments);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load comments");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="comment-area-container d-flex align-items-center justify-content-between border-bottom border-top p-2 mb-5">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <ThumbsUp size={22} strokeWidth={1.5} />
          <div
            className="d-flex align-items-center justify-content-between gap-1"
            role="button"
            tabIndex={0}
            onClick={() => setShow(true)}
            onKeyDown={(e) => e.key === "Enter" && setShow(true)}
          >
            <MessageCircle size={22} strokeWidth={1.5} />
            <p className="small m-0 text-secondary">{totalComments}</p>
          </div>
        </div>
        <div className="d-flex align-items-center justify-content-between gap-3">
          <BookmarkPlus size={22} strokeWidth={1.5} />
          <Share size={22} strokeWidth={1.5} />
        </div>
      </div>

      <CommentsPanel
        show={show}
        onHide={() => setShow(false)}
        isDesktop={isDesktop}
        comments={comments}
        totalComments={totalComments}
        isLoading={isLoading}
        error={error}
        onLoadMore={loadMore}
      />
    </>
  );
}
