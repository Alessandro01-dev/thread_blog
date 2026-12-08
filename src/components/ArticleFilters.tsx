"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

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
  const [text, setText] = useState(query);

  const apply = (nextText: string, nextCategory: string) => {
    const params = new URLSearchParams();
    if (nextText.trim()) params.set("q", nextText.trim());
    if (nextCategory) params.set("category", nextCategory);
    const search = params.toString();
    router.push(search ? `/?${search}` : "/");
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    apply(text, category);
  };

  return (
    <form className="row g-2 mb-4" role="search" onSubmit={handleSubmit}>
      <div className="col-12 col-sm">
        <div className="input-group">
          <input
            type="search"
            className="form-control"
            placeholder="Search articles by title"
            aria-label="Search articles by title"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={100}
          />
          <button type="submit" className="btn btn-dark" aria-label="Search">
            <Search size={18} />
          </button>
        </div>
      </div>
      <div className="col-12 col-sm-auto">
        <select
          className="form-select"
          aria-label="Filter by category"
          value={category}
          onChange={(e) => apply(text, e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </form>
  );
}
