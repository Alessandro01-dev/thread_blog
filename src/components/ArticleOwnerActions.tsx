"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Pencil, Trash2 } from "lucide-react";
import { deleteBlogPostAction } from "@/app/actions/blogPosts";

export default function ArticleOwnerActions({ postId }: { postId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    setError(null);
    startTransition(async () => {
      const result = await deleteBlogPostAction(postId);
      if (result.error) {
        setError(result.error);
        return;
      }
      toast.success("Article deleted");
      router.push("/articles");
      router.refresh();
    });
  };

  return (
    <div className="mt-4">
      {confirming ? (
        <div role="alertdialog" aria-label="Confirm deletion">
          <p className="mb-2">
            Delete this article and all its comments? This cannot be undone.
          </p>
          <div className="d-flex justify-content-center gap-2">
            <button
              type="button"
              className="btn btn-outline-dark btn-sm"
              onClick={() => setConfirming(false)}
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Yes, delete"}
            </button>
          </div>
        </div>
      ) : (
        <div className="d-flex justify-content-center gap-2">
          <Link
            href={`/articles/${postId}/edit`}
            className="btn btn-outline-dark btn-sm"
          >
            <Pencil size={14} className="me-1" />
            Edit
          </Link>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => setConfirming(true)}
          >
            <Trash2 size={14} className="me-1" />
            Delete
          </button>
        </div>
      )}
      {error && (
        <div className="alert alert-danger mt-3" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
