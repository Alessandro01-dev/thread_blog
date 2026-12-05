import { Dot } from "lucide-react";
import type { BlogPostDetails } from "@/lib/blogPosts";

const UNIT_LABELS: Record<string, string> = {
  seconds: "sec",
  minutes: "min",
  hours: "h",
};

function formatDate(iso: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("weekday")} ${get("month")} ${get("day")} ${get("year")}`;
}

export default function DetailsArticleInfoCard({
  post,
}: {
  post: BlogPostDetails;
}) {
  const unit = UNIT_LABELS[post.readTime.unit] ?? post.readTime.unit;

  return (
    <div className="d-flex flex-column flex-sm-row justify-content-start align-items-start align-items-sm-center gap-5 gap-sm-2 my-5">
      <div className="d-flex justify-content-between align-items-center gap-2">
        <div className="blog-post-author-avatar-container">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="w-100 object-fit-cover d-block"
            src={post.author.avatar}
            alt="blog post author avatar"
          />
        </div>
        <p className="m-0 small">
          {post.author.name} {post.author.surname}
        </p>
      </div>
      <div className="d-flex justify-content-between align-items-center">
        <p className="m-0 small text-body-secondary">
          {post.readTime.value} {unit} read
        </p>
        <Dot size={18} className="text-body-secondary" />
        <p className="m-0 small text-body-secondary">{formatDate(post.createdAt)}</p>
      </div>
    </div>
  );
}
