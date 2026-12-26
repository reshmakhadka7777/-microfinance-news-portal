
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function NewsSlider({ articles = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Automatically change slides every 5 seconds
  useEffect(() => {
    if (articles.length <= 1 || paused) return;

    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % articles.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [articles.length, paused]);

  function showSlide(index) {
    setActiveIndex((index + articles.length) % articles.length);
  }

  if (articles.length === 0) {
    return (
      <div className="mb-10 rounded-xl bg-white p-8 text-center shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">
          No featured news available
        </h2>
      </div>
    );
  }

  const article = articles[activeIndex] || articles[0];

  const formattedDate = article.createdAt
    ? new Date(article.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <section className="mb-10 sm:mb-12">

      {/* Section Heading */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
            Top Stories
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Latest news and important updates from Nepal.
          </p>
        </div>

        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
          FEATURED
        </span>
      </div>

      {/* Slider */}
      <div
        className="relative isolate overflow-hidden rounded-2xl bg-slate-950 shadow-xl"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >

        {/* Background Image */}
        <div className="absolute inset-0">
          {article.imageUrl ? (
            <img
              key={article.imageUrl}
              src={article.imageUrl}
              alt={article.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-950 to-slate-900 text-white">
              <span className="text-lg font-semibold">
                Microfinance News
              </span>
            </div>
          )}

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/10" />
        </div>

        {/* Article Content */}
        <div
          className="relative flex min-h-[430px] flex-col justify-end px-5 pb-24 pt-16 sm:min-h-[470px] sm:px-10 sm:pb-24 lg:min-h-[510px] lg:px-14"
          aria-live="off"
        >

          <span className="mb-4 w-fit rounded-full bg-blue-600 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white">
            {article.category || "Latest News"}
          </span>

          <h3 className="max-w-3xl break-words text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl xl:text-5xl">
            {article.title}
          </h3>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-200 sm:text-base">
            {article.excerpt}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-gray-300 sm:text-sm">
            <span>By {article.author || "Admin"}</span>
            <span>•</span>
            <span>{formattedDate}</span>
          </div>

          <Link
            href={`/news/${article.slug}`}
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Read Full Article
            <span>→</span>
          </Link>

        </div>

        {/* Previous Button */}
        {articles.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => showSlide(activeIndex - 1)}
              aria-label="Previous news"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl text-gray-900 shadow-lg transition hover:bg-white sm:left-5 sm:h-12 sm:w-12"
            >
              ‹
            </button>

            {/* Next Button */}
            <button
              type="button"
              onClick={() => showSlide(activeIndex + 1)}
              aria-label="Next news"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl text-gray-900 shadow-lg transition hover:bg-white sm:right-5 sm:h-12 sm:w-12"
            >
              ›
            </button>

            {/* Slide Indicators */}
            <div className="absolute bottom-5 left-0 right-0 flex items-center justify-center gap-3">

              {articles.map((item, index) => (
                <button
                  key={item.id || item.slug || index}
                  type="button"
                  onClick={() => showSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={activeIndex === index ? "true" : undefined}
                  className={`h-2.5 rounded-full transition-all ${
                    activeIndex === index
                      ? "w-8 bg-white"
                      : "w-2.5 bg-white/50 hover:bg-white"
                  }`}
                />
              ))}

              <span className="ml-2 text-xs font-medium text-white">
                {activeIndex + 1} / {articles.length}
              </span>

            </div>
          </>
        )}

      </div>
    </section>
  );
}
