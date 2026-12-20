"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ThumbsUp } from "lucide-react";
import toast from "react-hot-toast";
import { setLikeAction } from "@/app/actions/likes";

type Props = {
  blogPostId: string;
  initialIsLiked: boolean;
  initialCount: number;
  isLoggedIn: boolean;
  size?: number;
};

export default function LikeButton({
  blogPostId,
  initialIsLiked,
  initialCount,
  isLoggedIn,
  size = 22,
}: Props) {
  const router = useRouter();
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [count, setCount] = useState(initialCount);
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    if (!isLoggedIn) {
      toast("Log in to like articles");
      router.push("/login");
      return;
    }

    startTransition(async () => {
      const result = await setLikeAction(blogPostId, !isLiked);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setIsLiked(Boolean(result.isLiked));
      setCount(result.likesCount ?? 0);
    });
  };

  return (
    <button
      type="button"
      className="like-button"
      aria-label="Like article"
      aria-pressed={isLiked}
      disabled={isPending}
      onClick={handleClick}
    >
      <ThumbsUp
        size={size}
        strokeWidth={1.5}
        fill={isLiked ? "currentColor" : "none"}
      />
      <span className="small text-body-secondary">{count}</span>
    </button>
  );
}
