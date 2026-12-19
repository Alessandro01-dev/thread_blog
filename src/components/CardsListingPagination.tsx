import Link from "next/link";
import type { ReactNode } from "react";

type Filters = { query: string; category: string; basePath: string };

function buildHref(n: number, { query, category, basePath }: Filters) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  params.set("page", String(n));
  return `${basePath}?${params.toString()}`;
}

function PageItem({
  href,
  active = false,
  disabled = false,
  ariaLabel,
  children,
}: {
  href: string;
  active?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  children: ReactNode;
}) {
  return (
    <li
      className={`page-item${active ? " active" : ""}${disabled ? " disabled" : ""}`}
    >
      {disabled ? (
        <span className="page-link" aria-label={ariaLabel}>
          {children}
        </span>
      ) : (
        <Link className="page-link" href={href} aria-label={ariaLabel}>
          {children}
        </Link>
      )}
    </li>
  );
}

export default function CardsListingPagination({
  page,
  totalPages,
  query = "",
  category = "",
  basePath = "/articles",
}: {
  page: number;
  totalPages: number;
  query?: string;
  category?: string;
  basePath?: string;
}) {
  const hrefFor = (n: number) => buildHref(n, { query, category, basePath });
  const items: ReactNode[] = [];

  items.push(
    <PageItem key={1} href={hrefFor(1)} active={page === 1}>
      1
    </PageItem>,
  );

  if (page > 3) {
    items.push(
      <li key="ellipsis-1" className="page-item disabled">
        <span className="page-link">…</span>
      </li>,
    );
  }

  for (
    let n = Math.max(2, page - 1);
    n <= Math.min(totalPages - 1, page + 1);
    n++
  ) {
    items.push(
      <PageItem key={n} href={hrefFor(n)} active={n === page}>
        {n}
      </PageItem>,
    );
  }

  if (page < totalPages - 2) {
    items.push(
      <li key="ellipsis-2" className="page-item disabled">
        <span className="page-link">…</span>
      </li>,
    );
  }

  if (totalPages > 1) {
    items.push(
      <PageItem
        key={totalPages}
        href={hrefFor(totalPages)}
        active={page === totalPages}
      >
        {totalPages}
      </PageItem>,
    );
  }

  return (
    <nav aria-label="Articles pagination">
      <ul className="pagination pagination-sm custom-pagination justify-content-center pt-5">
        <PageItem href={hrefFor(1)} disabled={page <= 1} ariaLabel="First page">
          «
        </PageItem>
        <PageItem
          href={hrefFor(page - 1)}
          disabled={page <= 1}
          ariaLabel="Previous page"
        >
          ‹
        </PageItem>
        {items}
        <PageItem
          href={hrefFor(page + 1)}
          disabled={page >= totalPages}
          ariaLabel="Next page"
        >
          ›
        </PageItem>
        <PageItem
          href={hrefFor(totalPages)}
          disabled={page >= totalPages}
          ariaLabel="Last page"
        >
          »
        </PageItem>
      </ul>
    </nav>
  );
}
