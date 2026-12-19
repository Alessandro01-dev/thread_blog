"use client";

import { useState } from "react";
import { Dropdown } from "react-bootstrap";
import { Share } from "lucide-react";
import toast from "react-hot-toast";

type Props = {
  blogPostId: string;
  title: string;
  size?: number;
  preferNativeShare?: boolean;
};

type Target = { label: string; href: (url: string, title: string) => string };

const TARGETS: Target[] = [
  {
    label: "X",
    href: (url, title) =>
      `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
  },
  {
    label: "LinkedIn",
    href: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
  },
  {
    label: "Facebook",
    href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  },
  {
    label: "WhatsApp",
    href: (url, title) => `https://wa.me/?text=${title}%20${url}`,
  },
];

export default function ShareButton({
  blogPostId,
  title,
  size = 22,
  preferNativeShare = false,
}: Props) {
  const [open, setOpen] = useState(false);

  const getUrl = () => `${window.location.origin}/articles/${blogPostId}`;

  const handleToggle = (next: boolean) => {
    if (next && preferNativeShare && typeof navigator.share === "function") {
      navigator.share({ title, url: getUrl() }).catch(() => {});
      return;
    }
    setOpen(next);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(getUrl());
      toast.success("Link copied");
    } catch {
      toast.error("Unable to copy the link");
    }
  };

  const shareOn = (target: Target) => {
    const href = target.href(
      encodeURIComponent(getUrl()),
      encodeURIComponent(title),
    );
    window.open(href, "_blank", "noopener,noreferrer");
  };

  return (
    <Dropdown show={open} onToggle={handleToggle}>
      <Dropdown.Toggle
        variant="link"
        className="share-toggle p-0 border-0 text-reset"
        aria-label="Share article"
      >
        <Share size={size} strokeWidth={1.5} />
      </Dropdown.Toggle>
      <Dropdown.Menu align="end">
        <Dropdown.Item as="button" type="button" onClick={copyLink}>
          Copy link
        </Dropdown.Item>
        <Dropdown.Divider />
        {TARGETS.map((target) => (
          <Dropdown.Item
            key={target.label}
            as="button"
            type="button"
            onClick={() => shareOn(target)}
          >
            {target.label}
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  );
}
