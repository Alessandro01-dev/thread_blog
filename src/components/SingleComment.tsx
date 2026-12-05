import { formatDistanceToNow } from "date-fns";
import { Trash2 } from "lucide-react";
import type { CommentItem } from "@/lib/comments";
import StarRating from "./StarRating";

export default function SingleComment({
  comment,
  isOwner,
  onDelete,
}: {
  comment: CommentItem;
  isOwner: boolean;
  onDelete: (commentId: string) => void;
}) {
  return (
    <div className="single-comment-main-container">
      <div className="d-flex justify-content-between align-items-start w-100">
        <div className="comment-author-profile-container">
          <div className="comment-author-profile-picture-container">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="w-100 object-fit-cover d-block"
              src={comment.author.avatar}
              alt="comment author profile picture"
            />
          </div>
          <div className="d-flex flex-column">
            <p className="m-0">
              {comment.author.name} {comment.author.surname}{" "}
              {isOwner && "(you)"}
            </p>
            <p className="m-0 text-body-secondary small">
              {formatDistanceToNow(new Date(comment.createdAt))} ago
            </p>
          </div>
        </div>
        <div className="mt-2">
          <StarRating value={comment.rating} />
        </div>
      </div>

      <p className="m-0 small mt-2">{comment.content}</p>

      {isOwner && (
        <button
          type="button"
          className="btn btn-link text-danger p-0 align-self-end"
          aria-label="Delete comment"
          onClick={() => onDelete(comment.id)}
        >
          <Trash2 size={22} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
