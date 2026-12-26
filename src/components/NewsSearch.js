
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export default function NewsSearch({ articles = [] }) {
  const [search, setSearch] = useState("");

  // Filter articles based on search keyword
  const filteredArticles = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) {
      return articles;
    }

    return articles.filter((article) => {
      const searchableText = [
        article.title,
        article.category,
        article.author,
        article.excerpt,
        article.content,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [articles, search]);

  function formatDate(date) {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  return (
    <section id="latest" className="mt-12">

      {/* Search Heading */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-black">
            Recent Articles
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Search the latest financial news.
          </p>
        </div>

        <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
          {filteredArticles.length} Articles
        </span>
      </div>

      {/* Search Input */}
      <div className="mb-8">
        <div className="flex w-full max-w-2xl items-center rounded-lg border border-gray-300 bg-white shadow-sm focus-within:border-blue-600">

          <span className="pl-4 text-xl text-gray-400">
            🔍
          </span>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search news by title, category or keyword..."
            aria-label="Search news articles"
            className="w-full rounded-lg bg-white px-4 py-3 text-black outline-none"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="px-4 font-medium text-blue-700 hover:text-blue-900"
            >
              Clear
            </button>
          )}

        </div>
      </div>

      {/* Search Results */}
      {filteredArticles.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">

          <h3 className="text-xl font-semibold text-gray-900">
            No news articles found.
          </h3>

          <p className="mt-2 text-gray-500">
            Try another search keyword.
          </p>

          <button
            onClick={() => setSearch("")}
            className="mt-4 rounded-lg bg-blue-900 px-5 py-2 text-white hover:bg-blue-800"
          >
            Show All News
          </button>

        </div>
      ) : (
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">

          {filteredArticles.map((article) => (
            <article
              key={article.id}
              className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md"
            >

              {/* News Image */}
              <Link href={`/news/${article.slug}`}>
                {article.imageUrl ? (
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 w-full items-center justify-center bg-gray-200 text-gray-500">
                    No image available
                  </div>
                )}
              </Link>

              <div className="p-5">

                <span className="text-xs font-bold uppercase text-blue-700">
                  {article.category}
                </span>

                <h3 className="mb-3 mt-2 text-lg font-bold text-black">
                  <Link
                    href={`/news/${article.slug}`}
                    className="hover:text-blue-700"
                  >
                    {article.title}
                  </Link>
                </h3>

                <p className="mb-4 text-sm text-gray-600">
                  {article.excerpt}
                </p>

                <p className="text-xs text-gray-400">
                  {formatDate(article.createdAt)} · {article.author}
                </p>

              </div>
            </article>
          ))}

        </div>
      )}

    </section>
  );
}
