"use client";

import { useTransition } from "react";
import { oauthLoginAction } from "@/app/actions/auth";

export default function OAuthButtons() {
  const [isPending, startTransition] = useTransition();

  const handleClick = (provider: "github" | "google") => {
    startTransition(async () => {
      await oauthLoginAction(provider);
    });
  };

  return (
    <div className="d-grid gap-2 mb-3">
      <button
        type="button"
        className="btn btn-outline-dark py-2"
        onClick={() => handleClick("github")}
        disabled={isPending}
      >
        Continue with GitHub
      </button>
      <button
        type="button"
        className="btn btn-outline-dark py-2"
        onClick={() => handleClick("google")}
        disabled={isPending}
      >
        Continue with Google
      </button>
    </div>
  );
}
