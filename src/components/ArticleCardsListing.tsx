import { getBlogPosts } from "@/lib/blogPosts";
import SingleArticleCard from "./SingleArticleCard";
import CardsListingPagination from "./CardsListingPagination";

const PAGE_SIZE = 4;

export default async function ArticleCardsListing({ page }: { page: number }) {
  const { blogPosts, totalBlogPosts, totalPages } = await getBlogPosts(
    page,
    PAGE_SIZE,
  );

  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, totalBlogPosts);

  return (
    <div className="container py-5">
      {blogPosts.length > 0 ? (
        <>
          <p className="text-body-secondary small">
            {`page ${page} of ${totalPages} (${first} - ${last} articles of ${totalBlogPosts} total results)`}
          </p>
          <div className="row g-3">
            {blogPosts.map((post) => (
              <SingleArticleCard key={post.id} post={post} />
            ))}
          </div>
          <CardsListingPagination page={page} totalPages={totalPages} />
        </>
      ) : (
        <div className="alert alert-info text-center my-4" role="alert">
          No articles found. Check back later for new content!
        </div>
      )}
    </div>
  );
}
