import ArticleListSkeleton from "@/components/ArticleListSkeleton";

export default function Loading() {
  return (
    <div className="container article-listing py-5">
      <div className="placeholder-glow d-flex flex-wrap gap-3 mb-4">
        <span
          className="placeholder flex-grow-1 rounded"
          style={{ height: 38 }}
        />
        <span
          className="placeholder filters-category rounded"
          style={{ height: 38 }}
        />
      </div>
      <ArticleListSkeleton />
    </div>
  );
}
