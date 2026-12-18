"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import toast from "react-hot-toast";
import { setFavoriteAction } from "@/app/actions/favorites";

type Props = {
  blogPostId: string;
  initialIsFavorite: boolean;
  isLoggedIn: boolean;
  size?: number;
};

export default function FavoriteButton({
  blogPostId,
  initialIsFavorite,
  isLoggedIn,
  size = 20,
}: Props) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    if (!isLoggedIn) {
      toast("Log in to save articles to your favorites");
      router.push("/login");
      return;
    }

    startTransition(async () => {
      const result = await setFavoriteAction(blogPostId, !isFavorite);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setIsFavorite(Boolean(result.isFavorite));
    });
  };

  const label = isFavorite ? "Remove from favorites" : "Add to favorites";

  return (
    <button
      type="button"
      className={`favorite-button${isFavorite ? " is-favorite" : ""}`}
      aria-label={label}
      title={label}
      disabled={isPending}
      onClick={handleClick}
    >
      <Bookmark
        size={size}
        strokeWidth={1.5}
        fill={isFavorite ? "currentColor" : "none"}
      />
    </button>
  );
}
