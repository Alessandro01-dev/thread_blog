import Link from "next/link";
import type { BlogPostCard } from "@/lib/blogPosts";

export default function SingleArticleCard({ post }: { post: BlogPostCard }) {
  return (
    <div className="col-12 col-sm-6 col-lg-4 col-xl-3">
      <Link
        href={`/detailsArticlePage/${post.id}`}
        className="card article-card-main-container text-decoration-none h-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="card-img-top" src={post.cover} alt="" />
        <div className="card-body">
          <div className="card-title h5">{post.title}</div>
        </div>
        <div className="card-footer">
          <div className="d-flex align-items-center gap-3">
            <div className="article-author-avatar-container">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="w-100 object-fit-cover"
                src={post.author.avatar}
                alt="article author avatar"
              />
            </div>
            <div className="d-flex flex-column">
              <div>by</div>
              <h6 className="m-0">
                {post.author.name} {post.author.surname}
              </h6>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
