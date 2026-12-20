"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import type { SubmitEvent, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import Select from "react-select";
import { Search } from "lucide-react";

const MIN_CHARS = 3;
const DEBOUNCE_MS = 300;

type Suggestion = { id: string; title: string };

const subscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export default function ArticleFilters({
  query,
  category,
  categories,
}: {
  query: string;
  category: string;
  categories: string[];
}) {
  const router = useRouter();
  const listId = useId();
  const isClient = useIsClient();
  const [text, setText] = useState(query);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const [result, setResult] = useState<{
    q: string;
    category: string;
    items: Suggestion[];
  }>({ q: "", category: "", items: [] });

  const trimmed = text.trim();
  const suggestions =
    result.q === trimmed && result.category === category ? result.items : [];
  const showList = isOpen && suggestions.length > 0;

  const options = categories.map((name) => ({ value: name, label: name }));

  useEffect(() => {
    if (trimmed.length < MIN_CHARS) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: trimmed });
        if (category) params.set("category", category);
        const res = await fetch(`/api/articles/suggestions?${params}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const items: Suggestion[] = await res.json();
        setResult({ q: trimmed, category, items });
        setActiveIndex(-1);
      } catch {}
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, category]);

  const apply = (nextText: string, nextCategory: string) => {
    const params = new URLSearchParams();
    if (nextText.trim()) params.set("q", nextText.trim());
    if (nextCategory) params.set("category", nextCategory);
    const search = params.toString();
    router.push(search ? `/articles?${search}` : "/articles");
  };

  const openArticle = (id: string) => {
    setIsOpen(false);
    router.push(`/articles/${id}`);
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsOpen(false);
    apply(text, category);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (showList) e.preventDefault();
      setIsOpen(false);
      return;
    }
    if (!suggestions.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter" && showList && activeIndex >= 0) {
      e.preventDefault();
      openArticle(suggestions[activeIndex].id);
    }
  };

  return (
    <form className="row g-2 mb-4" role="search" onSubmit={handleSubmit}>
      <div className="col-12 col-sm">
        <div className="position-relative">
          <div className="input-group">
            <input
              type="search"
              role="combobox"
              className="form-control"
              placeholder="Search articles by title"
              aria-label="Search articles by title"
              aria-autocomplete="list"
              aria-expanded={showList}
              aria-controls={listId}
              aria-activedescendant={
                showList && activeIndex >= 0
                  ? `${listId}-${activeIndex}`
                  : undefined
              }
              autoComplete="off"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setIsOpen(true);
                setActiveIndex(-1);
              }}
              onFocus={() => setIsOpen(true)}
              onBlur={() => setIsOpen(false)}
              onKeyDown={handleKeyDown}
              maxLength={100}
            />
            <button type="submit" className="btn btn-dark" aria-label="Search">
              <Search size={18} />
            </button>
          </div>

          {showList && (
            <ul
              id={listId}
              role="listbox"
              aria-label="Suggested articles"
              className="search-suggestions"
            >
              {suggestions.map((item, index) => (
                <li
                  key={item.id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className="search-suggestion"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    openArticle(item.id);
                  }}
                >
                  {item.title}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="col-12 col-sm-auto filters-category">
        {isClient ? (
          <Select
            instanceId="article-category-filter"
            inputId="article-category-filter"
            classNamePrefix="react-select"
            aria-label="Filter by category"
            options={options}
            value={options.find((o) => o.value === category) ?? null}
            onChange={(option) => apply(text, option ? option.value : "")}
            placeholder="All categories"
            isClearable
          />
        ) : (
          <div className="form-select text-body-secondary" aria-hidden="true">
            All categories
          </div>
        )}
      </div>
    </form>
  );
}
