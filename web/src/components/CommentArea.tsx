import { BookmarkPlus, MessageCircle, Share, ThumbsUp } from "lucide-react";

export default function CommentArea({
  totalComments,
}: {
  totalComments: number;
}) {
  return (
    <div className="comment-area-container d-flex align-items-center justify-content-between border-bottom border-top p-2 mb-5">
      <div className="d-flex align-items-center justify-content-between gap-3">
        <ThumbsUp size={22} strokeWidth={1.5} />
        <div className="d-flex align-items-center justify-content-between gap-1">
          <MessageCircle size={22} strokeWidth={1.5} />
          <p className="small m-0 text-secondary">{totalComments}</p>
        </div>
      </div>
      <div className="d-flex align-items-center justify-content-between gap-3">
        <BookmarkPlus size={22} strokeWidth={1.5} />
        <Share size={22} strokeWidth={1.5} />
      </div>
    </div>
  );
}
