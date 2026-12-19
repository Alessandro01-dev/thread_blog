import ArticleListSkeleton from "@/components/ArticleListSkeleton";

export default function Loading() {
  return (
    <div className="container article-listing py-5">
      <div className="placeholder-glow mb-3">
        <span className="placeholder col-3" style={{ height: "1.75rem" }} />
      </div>
      <ArticleListSkeleton />
    </div>
  );
}
