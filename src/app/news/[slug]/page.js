
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "../../../lib/mongodb";
import News from "../../../models/News";

export default async function NewsDetails({ params }) {
  const { slug } = await params;

  await connectDB();

  const article = await News.findOne({
    slug,
    status: "published",
  }).lean();

  // Show 404 if article does not exist or is not published
  if (!article) {
    notFound();
  }

  const formattedDate = article.createdAt
    ? new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(article.createdAt))
    : "";

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">

      {/* Header */}
      <header className="border-b bg-white">
        <div className="mx-auto max-w-5xl px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-bold text-blue-900"
          >
            Microfinance News
          </Link>
        </div>
      </header>

      {/* Article Content */}
      <article className="mx-auto max-w-4xl px-6 py-10">

        <Link
          href="/"
          className="mb-8 inline-block font-medium text-blue-700 hover:underline"
        >
          ← Back to Homepage
        </Link>

        {/* Category */}
        <p className="mb-3 text-sm font-bold uppercase text-blue-700">
          {article.category}
        </p>

        {/* Title */}
        <h1 className="mb-5 text-3xl font-bold leading-tight text-gray-900 md:text-5xl">
          {article.title}
        </h1>

        {/* Author and Date */}
        <div className="mb-8 flex flex-wrap gap-4 text-sm text-gray-500">
          <span>By {article.author || "Admin"}</span>
          <span>{formattedDate}</span>
        </div>

        {/* Featured Image */}
        {article.imageUrl && (
          <img
            src={article.imageUrl}
            alt={article.title}
            className="mb-8 h-auto max-h-[500px] w-full rounded-xl object-cover"
          />
        )}

        {/* Short Description */}
        <p className="mb-8 text-xl leading-relaxed text-gray-600">
          {article.excerpt}
        </p>

        {/* Full Article */}
        <div className="whitespace-pre-wrap text-lg leading-8 text-gray-800">
          {article.content}
        </div>
        
{/* Source and Attribution */}
{(article.sourceName || article.sourceUrl) && (
  <div className="mt-10 rounded-xl border border-gray-200 bg-white p-6">

    <h3 className="mb-3 text-lg font-bold text-gray-900">
      Source and Attribution
    </h3>

    {article.sourceName && (
      <p className="mb-2 text-gray-700">
        <span className="font-semibold">Source:</span>{" "}
        {article.sourceName}
      </p>
    )}

    {article.sourceUrl && (
      <a
        href={article.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block font-semibold text-blue-700 hover:text-blue-900 hover:underline"
      >
        Read Original Article ↗
      </a>
    )}

  </div>
)}

        {/* Back Button */}
        <div className="mt-12 border-t pt-6">
          <Link
            href="/"
            className="rounded-lg bg-blue-900 px-6 py-3 font-semibold text-white hover:bg-blue-800"
          >
            Back to News
          </Link>
        </div>

      </article>

      {/* Footer */}
      <footer className="mt-12 bg-blue-950 py-8 text-center text-white">
        <h2 className="text-xl font-bold">Microfinance News</h2>
        <p className="mt-2 text-sm text-gray-300">
          Your source for financial and microfinance news in Nepal.
        </p>
      </footer>

    </main>
  );
}
