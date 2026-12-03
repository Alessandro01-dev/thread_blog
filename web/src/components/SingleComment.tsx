import { formatDistanceToNow } from "date-fns";
import type { CommentItem } from "@/lib/comments";
import StarRating from "./StarRating";

export default function SingleComment({ comment }: { comment: CommentItem }) {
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
              {comment.author.name} {comment.author.surname}
            </p>
            <p className="m-0 text-secondary small">
              {formatDistanceToNow(new Date(comment.createdAt))} ago
            </p>
          </div>
        </div>
        <div className="mt-2">
          <StarRating value={comment.rating} />
        </div>
      </div>

      <p className="m-0 small mt-2">{comment.content}</p>
    </div>
  );
}
