
import Link from "next/link";
import { connectDB } from "../lib/mongodb";
import News from "../models/News";
import { Category } from "../models/Category";
import NewsSearch from "../components/NewsSearch";
import NewsSlider from "../components/NewsSlider";
// Always retrieve fresh news from MongoDB
export const dynamic = "force-dynamic";

function formatDate(date) {
  if (!date) return "";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export default async function Home() {
  let news = [];
  let categories = [];

  // Retrieve published news and active categories
  try {
    await connectDB();

    news = await News.find({
      status: "published",
    })
      .sort({ createdAt: -1 })
      .lean();

    categories = await Category.find({
      isActive: true,
    })
      .sort({ name: 1 })
      .lean();

  } catch (error) {
    console.error("Error loading homepage data:", error);
  }

  // Find featured and breaking news
  const featuredNews =
    news.find((article) => article.isFeatured) || news[0] || null;

  const breakingNews = news.find(
    (article) => article.isBreaking
  );

  // Prepare news data for search
  const searchArticles = news.map((article) => ({
    id: article._id.toString(),
    slug: article.slug,
    title: article.title,
    category: article.category || "",
    excerpt: article.excerpt || "",
    content: article.content || "",
    author: article.author || "Admin",
    imageUrl: article.imageUrl || "",
    sourceName: article.sourceName || "",
    sourceUrl: article.sourceUrl || "",
    createdAt: article.createdAt
      ? new Date(article.createdAt).toISOString()
      : "",
  }));

  // Put featured news first in the slider
  const sliderArticles = featuredNews
    ? [
        searchArticles.find(
          (article) => article.id === featuredNews._id.toString()
        ),
        ...searchArticles.filter(
          (article) => article.id !== featuredNews._id.toString()
        ),
      ]
          .filter(Boolean)
          .slice(0, 5)
    : searchArticles.slice(0, 5);

  return (
    <main className="min-h-screen overflow-x-hidden bg-gray-50 text-gray-900">

      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5 lg:px-8">

          {/* Website Logo and Name */}
          <Link href="/" className="min-w-0">
            <h1 className="text-xl font-extrabold tracking-tight text-blue-950 sm:text-2xl">
              Microfinance News
            </h1>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Latest Financial News of Nepal
            </p>
          </Link>

          {/* Admin Login */}
          <Link
            href="/admin/login"
            className="w-full rounded-lg bg-blue-900 px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-blue-800 sm:w-auto"
          >
            Admin Login
          </Link>

        </div>
      </header>

      {/* Responsive Category Navigation */}
      <nav aria-label="News categories" className="bg-blue-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 sm:gap-x-7 sm:px-6 lg:px-8">

          <Link
            href="/#latest"
            className="shrink-0 whitespace-nowrap text-sm font-medium transition hover:text-yellow-300"
          >
            All News
          </Link>

          {categories.map((category) => (
            <Link
              key={category._id.toString()}
              href={`/category/${category.slug}`}
              className="shrink-0 whitespace-nowrap text-sm font-medium transition hover:text-yellow-300"
            >
              {category.name}
            </Link>
          ))}

        </div>
      </nav>

      {/* Breaking News */}
      <section className="bg-red-700 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-6 lg:px-8">

          <span className="shrink-0 rounded bg-white px-3 py-1 text-xs font-extrabold tracking-wide text-red-700">
            BREAKING NEWS
          </span>

          {breakingNews ? (
            <Link
              href={`/news/${breakingNews.slug}`}
              className="min-w-0 break-words text-sm font-medium transition hover:underline sm:text-base"
            >
              {breakingNews.title}
            </Link>
          ) : (
            <p className="text-sm sm:text-base">
              Welcome to Nepal's Microfinance News Portal.
            </p>
          )}

        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">

        {/* Page Introduction */}
        <section className="mb-7 sm:mb-9">
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl lg:text-4xl">
            Latest Financial News
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
            Stay informed about Nepal's microfinance, banking, economy,
            business and technology sectors.
          </p>
        </section>

        {/* Responsive Homepage News Slider */}
        <NewsSlider articles={sliderArticles} />

        {/* Dynamic News Search */}
        <div id="latest" className="min-w-0">
          <NewsSearch articles={searchArticles} />
        </div>

      </div>

      {/* Footer */}
      <footer className="mt-10 bg-blue-950 py-9 text-white sm:mt-12">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">

          <h2 className="text-xl font-extrabold tracking-wide sm:text-2xl">
            Microfinance News
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-blue-200">
            Your trusted destination for microfinance, banking,
            economic, business and technology news in Nepal.
          </p>

          {/* Footer Navigation */}
          <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-blue-200">

            <Link href="/" className="transition hover:text-white">
              Home
            </Link>

            {categories.map((category) => (
              <Link
                key={category._id.toString()}
                href={`/category/${category.slug}`}
                className="transition hover:text-white"
              >
                {category.name}
              </Link>
            ))}

          </div>

          <div className="mt-7 border-t border-blue-800 pt-5">
            <p className="text-xs text-blue-300">
              © {new Date().getFullYear()} Microfinance News.
              All rights reserved.
            </p>
          </div>

        </div>
      </footer>

    </main>
  );
}
