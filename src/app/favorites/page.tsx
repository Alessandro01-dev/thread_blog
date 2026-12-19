import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import CardsListingPagination from "@/components/CardsListingPagination";
import SingleArticleCard from "@/components/SingleArticleCard";
import { getFavoriteBlogPosts } from "@/lib/blogPosts";

const PAGE_SIZE = 8;

export default async function FavoritesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { page: rawPage } = await searchParams;
  const parsed = Number(Array.isArray(rawPage) ? rawPage[0] : rawPage);
  const page = Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;

  const { blogPosts, totalBlogPosts, totalPages } = await getFavoriteBlogPosts(
    session.user.id,
    page,
    PAGE_SIZE,
  );

  if (totalPages > 0 && page > totalPages) {
    redirect(`/favorites?page=${totalPages}`);
  }

  return (
    <div className="container article-listing py-5">
      <h1 className="h3 mb-3">Favorites</h1>

      {blogPosts.length > 0 ? (
        <>
          <p className="text-body-secondary small">
            {`${totalBlogPosts} saved ${totalBlogPosts === 1 ? "article" : "articles"}`}
          </p>
          <div className="article-list">
            {blogPosts.map((post) => (
              <SingleArticleCard
                key={post.id}
                post={post}
                isLoggedIn
                isFavorite
              />
            ))}
          </div>
          <CardsListingPagination
            page={page}
            totalPages={totalPages}
            basePath="/favorites"
          />
        </>
      ) : (
        <div className="alert alert-info text-center my-4" role="alert">
          No favorites yet. Browse the <Link href="/articles">articles</Link> and tap
          the bookmark to save one.
        </div>
      )}
    </div>
  );
}
