import ArticleCardsListing from "@/components/ArticleCardsListing";

type Param = string | string[] | undefined;

const single = (value: Param) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: Param; q?: Param; category?: Param }>;
}) {
  const { page, q, category } = await searchParams;
  const parsed = Math.floor(Number(single(page)));
  const currentPage = parsed > 0 ? parsed : 1;
  const query = single(q).trim().slice(0, 100);

  return (
    <ArticleCardsListing
      page={currentPage}
      query={query}
      category={single(category)}
    />
  );
}
