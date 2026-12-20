"use client";

import { useState, useTransition } from "react";
import type { SubmitEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { createCommentAction } from "@/app/actions/comments";
import type { CurrentUser } from "@/lib/comments";
import StarRatingInput from "./StarRatingInput";
import Avatar from "./Avatar";

export default function AddComment({
  blogPostId,
  currentUser,
  onCreated,
}: {
  blogPostId: string;
  currentUser: CurrentUser | null;
  onCreated: () => Promise<void>;
}) {
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!currentUser) {
    return (
      <div className="alert alert-info text-center small" role="alert">
        Please <Link href="/login">Login</Link> to leave a comment.
      </div>
    );
  }

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!content.trim()) {
      toast.error("Please write something!");
      return;
    }

    startTransition(async () => {
      const result = await createCommentAction({ blogPostId, content, rating });
      if (result.error) {
        setError(result.error);
        return;
      }
      toast.success("Comment created successfully!");
      setContent("");
      setRating(5);
      setError(null);
      await onCreated();
    });
  };

  return (
    <div className="add-comment-main-container">
      <div className="add-comment-author-profile-container">
        <div className="add-comment-author-profile-picture-container">
          <Avatar name={currentUser.name} src={currentUser.image} />
        </div>
        <p className="m-0">{currentUser.name}</p>
      </div>

      <form className="d-flex flex-column" onSubmit={handleSubmit}>
        <div className="mb-2">
          <p className="m-0 small text-body-secondary">Your rating:</p>
          <StarRatingInput value={rating} onChange={setRating} />
        </div>

        <div className="form-floating mb-3">
          <textarea
            id="comment-content"
            className="form-control"
            placeholder="Leave a comment here"
            name="content"
            value={content}
            onChange={(e) => {
              if (error) setError(null);
              setContent(e.target.value);
            }}
          />
          <label htmlFor="comment-content">What are your thoughts?</label>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-dark align-self-end"
          disabled={isPending}
        >
          {isPending ? (
            <span className="spinner-border spinner-border-sm" />
          ) : (
            "Send"
          )}
        </button>
      </form>
    </div>
  );
}
