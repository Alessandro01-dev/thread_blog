export default function ArticleListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="article-list" role="status" aria-busy="true">
      <span className="visually-hidden">Loading articles</span>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="article-card placeholder-glow"
          aria-hidden="true"
        >
          <div className="article-card-body">
            <div className="article-card-meta">
              <span
                className="placeholder rounded-circle"
                style={{ width: 24, height: 24 }}
              />
              <span className="placeholder col-3" />
            </div>
            <span
              className="placeholder d-block col-12 mb-2"
              style={{ height: "1.25rem" }}
            />
            <span
              className="placeholder d-block col-8 mb-3"
              style={{ height: "1.25rem" }}
            />
            <span className="placeholder placeholder-sm d-block col-12 mb-2" />
            <span className="placeholder placeholder-sm d-block col-9 mb-3" />
            <div className="article-card-footer">
              <span className="placeholder col-2 rounded-pill" />
              <span className="placeholder col-2" />
            </div>
          </div>
          <div className="article-card-cover">
            <span className="placeholder d-block w-100 h-100 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
