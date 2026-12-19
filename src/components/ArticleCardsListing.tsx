import { Suspense } from "react";
import Link from "next/link";
import { auth } from "@/auth";
import {
  getBlogCategories,
  getBlogPosts,
  getFavoriteIds,
} from "@/lib/blogPosts";
import ArticleFilters from "./ArticleFilters";
import ArticleListSkeleton from "./ArticleListSkeleton";
import SingleArticleCard from "./SingleArticleCard";
import CardsListingPagination from "./CardsListingPagination";

const PAGE_SIZE = 8;

type ListingParams = { page: number; query: string; category: string };

async function ArticleResults({ page, query, category }: ListingParams) {
  const session = await auth();
  const userId = session?.user?.id;

  const [{ blogPosts, totalBlogPosts, totalPages }, favoriteIds] =
    await Promise.all([
      getBlogPosts(page, PAGE_SIZE, { query, category }),
      getFavoriteIds(userId),
    ]);

  if (blogPosts.length === 0) {
    return (
      <div className="alert alert-info text-center my-4" role="alert">
        {query || category ? (
          <>
            No articles match your search.{" "}
            <Link href="/articles">Clear filters</Link>
          </>
        ) : (
          "No articles found. Check back later for new content!"
        )}
      </div>
    );
  }

  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, totalBlogPosts);

  return (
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
        category={category}
      />
    </>
  );
}

export default async function ArticleCardsListing({
  page,
  query,
  category,
}: ListingParams) {
  const categories = await getBlogCategories();
  const activeCategory = categories.includes(category) ? category : "";

  return (
    <div className="container article-listing py-5">
      <ArticleFilters
        key={`${query}|${activeCategory}`}
        query={query}
        category={activeCategory}
        categories={categories}
      />

      <Suspense
        key={`${page}|${query}|${activeCategory}`}
        fallback={<ArticleListSkeleton />}
      >
        <ArticleResults page={page} query={query} category={activeCategory} />
      </Suspense>
    </div>
  );
}
