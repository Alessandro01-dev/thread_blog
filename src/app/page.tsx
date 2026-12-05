import ArticleCardsListing from "@/components/ArticleCardsListing";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const parsed = Math.floor(Number(page));
  const currentPage = parsed > 0 ? parsed : 1;

  return <ArticleCardsListing page={currentPage} />;
}
