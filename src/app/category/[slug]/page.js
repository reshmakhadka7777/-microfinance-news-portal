
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "../../../lib/mongodb";
import { Category } from "../../../models/Category";
import News from "../../../models/News";

export default async function CategoryPage({ params }) {
  const { slug } = await params;

  await connectDB();

  // Find the requested category
  const category = await Category.findOne({
    slug,
    isActive: true,
  }).lean();

  if (!category) {
    notFound();
  }

  // Retrieve published news belonging to this category
  const news = await News.find({
    category: category.name,
    status: "published",
  })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <main className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-white border-b">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-bold text-blue-900"
          >
            Microfinance News
          </Link>
        </div>
      </header>

      {/* Category Content */}
      <div className="mx-auto max-w-7xl px-6 py-10">

        <Link
          href="/"
          className="mb-6 inline-block text-blue-700 hover:underline"
        >
          ← Back to Homepage
        </Link>

        <h1 className="mb-3 text-3xl font-bold text-gray-900">
          {category.name} News
        </h1>

        <p className="mb-8 text-gray-600">
          Latest news and updates about {category.name}.
        </p>

        {/* News Articles */}
        {news.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              No published articles found.
            </h2>
            <p className="mt-2 text-gray-500">
              New articles in this category will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">

            {news.map((article) => (
              <article
                key={article._id.toString()}
                className="overflow-hidden rounded-xl bg-white shadow-sm hover:shadow-md"
              >

                {article.imageUrl ? (
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-gray-200 text-gray-500">
                    No image available
                  </div>
                )}

                <div className="p-5">

                  <span className="text-xs font-bold uppercase text-blue-700">
                    {article.category}
                  </span>

                  <h2 className="mt-2 text-xl font-bold text-gray-900">
                    <Link
                      href={`/news/${article.slug}`}
                      className="hover:text-blue-700"
                    >
                      {article.title}
                    </Link>
                  </h2>

                  <p className="mt-3 text-sm text-gray-600">
                    {article.excerpt}
                  </p>

                  <p className="mt-4 text-xs text-gray-500">
                    By {article.author || "Admin"}
                  </p>

                </div>
              </article>
            ))}

          </div>
        )}

      </div>

      {/* Footer */}
      <footer className="mt-12 bg-blue-950 py-8 text-center text-white">
        <h2 className="text-xl font-bold">
          Microfinance News
        </h2>
        <p className="mt-2 text-sm text-gray-300">
          Your source for financial news in Nepal.
        </p>
      </footer>

    </main>
  );
}
