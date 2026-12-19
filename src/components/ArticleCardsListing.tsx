import Link from "next/link";
import { auth } from "@/auth";
import {
  getBlogCategories,
  getBlogPosts,
  getFavoriteIds,
} from "@/lib/blogPosts";
import ArticleFilters from "./ArticleFilters";
import SingleArticleCard from "./SingleArticleCard";
import CardsListingPagination from "./CardsListingPagination";

const PAGE_SIZE = 8;

export default async function ArticleCardsListing({
  page,
  query,
  category,
}: {
  page: number;
  query: string;
  category: string;
}) {
  const session = await auth();
  const userId = session?.user?.id;
  const [categories, favoriteIds] = await Promise.all([
    getBlogCategories(),
    getFavoriteIds(userId),
  ]);
  const activeCategory = categories.includes(category) ? category : "";
  const hasFilters = Boolean(query || activeCategory);

  const { blogPosts, totalBlogPosts, totalPages } = await getBlogPosts(
    page,
    PAGE_SIZE,
    { query, category: activeCategory },
  );

  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, totalBlogPosts);

  return (
    <div className="container article-listing py-5">
      <ArticleFilters
        key={`${query}|${activeCategory}`}
        query={query}
        category={activeCategory}
        categories={categories}
      />

      {blogPosts.length > 0 ? (
        <>
          <p className="text-body-secondary small">
            {`page ${page} of ${totalPages} (${first} - ${last} articles of ${totalBlogPosts} total results)`}
          </p>
          <div className="article-list">
            {blogPosts.map((post) => (
              <SingleArticleCard
                key={post.id}
                post={post}
                isLoggedIn={Boolean(userId)}
                isFavorite={favoriteIds.includes(post.id)}
              />
            ))}
          </div>
          <CardsListingPagination
            page={page}
            totalPages={totalPages}
            query={query}
            category={activeCategory}
          />
        </>
      ) : (
        <div className="alert alert-info text-center my-4" role="alert">
          {hasFilters ? (
            <>
              No articles match your search. <Link href="/articles">Clear filters</Link>
            </>
          ) : (
            "No articles found. Check back later for new content!"
          )}
        </div>
      )}
    </div>
  );
}
