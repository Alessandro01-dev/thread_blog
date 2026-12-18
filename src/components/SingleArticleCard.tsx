import Link from "next/link";
import type { BlogPostCard } from "@/lib/blogPosts";
import Avatar from "./Avatar";
import FavoriteButton from "./FavoriteButton";

const UNIT_LABELS: Record<string, string> = {
  seconds: "sec",
  minutes: "min",
  hours: "h",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function SingleArticleCard({
  post,
  isFavorite,
  isLoggedIn,
}: {
  post: BlogPostCard;
  isFavorite: boolean;
  isLoggedIn: boolean;
}) {
  const authorName = `${post.author.name} ${post.author.surname}`.trim();
  const { value, unit } = post.readTime;

  return (
    <article className="article-card">
      <div className="article-card-body">
        <div className="article-card-meta">
          <div className="article-author-avatar-container">
            <Avatar name={authorName} src={post.author.avatar} size={24} />
          </div>
          <span className="article-card-author">{authorName}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
        </div>

        <h2 className="article-card-title">
          <Link
            href={`/detailsArticlePage/${post.id}`}
            className="article-card-link stretched-link"
          >
            {post.title}
          </Link>
        </h2>

        {post.excerpt && <p className="article-card-excerpt">{post.excerpt}</p>}

        <div className="article-card-footer">
          <span className="article-card-category">{post.category}</span>
          <span>
            {value} {UNIT_LABELS[unit] ?? unit} read
          </span>
          <div className="article-card-actions">
            <FavoriteButton
              blogPostId={post.id}
              initialIsFavorite={isFavorite}
              isLoggedIn={isLoggedIn}
            />
          </div>
        </div>
      </div>

      <div className="article-card-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.cover} alt="" />
      </div>
    </article>
  );
}
