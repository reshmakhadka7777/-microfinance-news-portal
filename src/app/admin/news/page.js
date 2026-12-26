
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const initialForm = {
  title: "",
  slug: "",
  category: "",
  excerpt: "",
  content: "",
  imageUrl: "",
  author: "Admin",
  sourceName: "",
  sourceUrl: "",
  isFeatured: false,
  isBreaking: false,
  status: "draft",
};

export default function AdminNewsPage() {
  const router = useRouter();

  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load news and categories
  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const [newsResponse, categoryResponse] = await Promise.all([
          fetch("/api/admin/news", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);

        const newsData = await newsResponse.json();
        const categoryData = await categoryResponse.json();

        if (newsResponse.status === 401) {
          router.replace("/admin/login");
          return;
        }

        if (!newsResponse.ok) {
          throw new Error(newsData.message || "Failed to load news.");
        }

        if (!categoryResponse.ok) {
          throw new Error(categoryData.message || "Failed to load categories.");
        }

        if (!cancelled) {
          setNews(newsData.data || []);
          setCategories(categoryData.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load data.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [router]);

  // Generate a URL-friendly slug
  function makeSlug(value) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  // Handle form changes
  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "title" && !editingId
        ? { slug: makeSlug(value) }
        : {}),
    }));
  }
function handleImageChange(event) {
  const file = event.target.files?.[0];

  if (!file) return;

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
  ];

  if (!allowedTypes.includes(file.type)) {
    setError("Please select a JPG, PNG, WEBP or GIF image.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setError("Image must be smaller than 5 MB.");
    return;
  }

  setError("");
  setImageFile(file);

  if (imagePreview.startsWith("blob:")) {
    URL.revokeObjectURL(imagePreview);
  }

  setImagePreview(URL.createObjectURL(file));
} 

async function handleImageUpload() {
  if (!imageFile) {
    setError("Please select an image first.");
    return;
  }

  setUploading(true);
  setError("");
  setMessage("");

  try {
    const formData = new FormData();
    formData.append("file", imageFile);

    const response = await fetch("/api/admin/upload", {
      method: "POST",
      credentials: "same-origin",
      body: formData,
    });

    const result = await response.json();

    if (response.status === 401) {
      router.replace("/admin/login");
      return;
    }

    if (!response.ok) {
      throw new Error(result.message || "Image upload failed.");
    }

    setForm((current) => ({
      ...current,
      imageUrl: result.imageUrl,
    }));

    setImagePreview(result.imageUrl);
    setImageFile(null);

    setMessage("Image uploaded successfully! Save your news article.");

  } catch (err) {
    setError(err.message);
  } finally {
    setUploading(false);
  }
}

  // Add or update news
  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        slug: form.slug.trim().toLowerCase(),
        category: form.category.trim(),
        excerpt: form.excerpt.trim(),
        content: form.content.trim(),
        imageUrl: form.imageUrl.trim(),
        author: form.author.trim() || "Admin",
      };

      const endpoint = editingId
        ? `/api/news/${editingId}`
        : "/api/news";

      const response = await fetch(endpoint, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(result.message || "Unable to save news.");
      }

      if (editingId) {
        setNews((current) =>
          current.map((item) =>
            item._id === editingId ? result.data : item
          )
        );

        setMessage("News article updated successfully!");
      } else {
        setNews((current) => [result.data, ...current]);

        setMessage("News article created successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  // Start editing an article
  function handleEdit(article) {
    setEditingId(article._id);
    setImageFile(null);
    setImagePreview(article.imageUrl || "");

    setForm({
      title: article.title || "",
      slug: article.slug || "",
      category: article.category || "",
      excerpt: article.excerpt || "",
      content: article.content || "",
      imageUrl: article.imageUrl || "",
      author: article.author || "Admin",
      sourceName: article.sourceName || "",
      sourceUrl: article.sourceUrl || "",
      isFeatured: Boolean(article.isFeatured),
      isBreaking: Boolean(article.isBreaking),
      status: article.status || "draft",
    });

    setShowForm(true);
    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Delete an article
  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this news article?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/news/${id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });

      const result = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete news.");
      }

      setNews((current) =>
        current.filter((item) => item._id !== id)
      );

      setMessage("News article deleted successfully!");
    } catch (err) {
      setError(err.message || "Unable to delete news.");
    }
  }

  // Cancel form
  function handleCancel() {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-black">
              News Management
            </h1>

            <p className="mt-2 text-gray-600">
              Add, edit and manage your news articles.
            </p>
          </div>

          <Link
            href="/admin/dashboard"
            className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-semibold text-black hover:bg-gray-200"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-800">
            {message}
          </div>
        )}

        {/* Add News Button */}
        <div className="mb-6">
          <button
            onClick={() => {
              setForm(initialForm);
              setEditingId(null);
              setShowForm(!showForm);
              setError("");
              setMessage("");
            }}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            + Add New News
          </button>
        </div>

        {/* News Form */}
        {showForm && (
          <div className="mb-8 rounded-xl bg-white p-6 shadow">
            <h2 className="mb-6 text-2xl font-bold text-black">
              {editingId ? "Edit News Article" : "Add News Article"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="mb-2 block font-medium text-black">
                  News Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-black"
                  placeholder="Enter news title"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-black">
                  News Slug
                </label>

                <input
                  type="text"
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-black"
                  placeholder="news-title-slug"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-black">
                  Category
                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-black"
                >
                  <option value="">Select a category</option>

                  {categories.map((category) => (
                    <option key={category._id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block font-medium text-black">
                  Short Description
                </label>

                <textarea
                  name="excerpt"
                  value={form.excerpt}
                  onChange={handleChange}
                  required
                  rows="3"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-black"
                  placeholder="Write a short news description"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-black">
                  Full News Content
                </label>

                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  required
                  rows="8"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-black"
                  placeholder="Write the complete news article"
                />
              </div>

              
{/* News Image Upload */}
<div>
  <label className="mb-2 block font-medium text-black">
    Upload News Image
  </label>

  <input
    type="file"
    accept="image/jpeg,image/png,image/webp,image/gif"
    onChange={handleImageChange}
    className="w-full rounded-lg border border-gray-300 bg-white p-3 text-black"
  />

  <p className="mt-2 text-sm text-gray-500">
    Supported formats: JPG, PNG, WEBP and GIF. Maximum size: 5 MB.
  </p>

  <button
    type="button"
    onClick={handleImageUpload}
    disabled={!imageFile || uploading}
    className="mt-3 rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
  >
    {uploading ? "Uploading..." : "Upload Image"}
  </button>

  {/* Image Preview */}
  {imagePreview && (
    <div className="mt-4">
      <p className="mb-2 font-medium text-black">
        Image Preview
      </p>

      <img
        src={imagePreview}
        alt="News preview"
        className="h-48 w-full max-w-md rounded-lg border object-cover"
      />
    </div>
  )}
{form.imageUrl && (
  <div className="mt-3 rounded-lg bg-green-50 p-4">
    <p className="font-semibold text-green-700">
      Image uploaded successfully!
    </p>

    <p className="mt-2 break-all text-sm text-gray-700">
      {form.imageUrl}
    </p>

    <a
      href={form.imageUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 inline-block text-blue-700 underline"
    >
      Open Uploaded Image
    </a>
  </div>
)}
</div>


              <div>
                <label className="mb-2 block font-medium text-black">
                  Author
                </label>

                <input
                  type="text"
                  name="author"
                  value={form.author}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-black"
                  placeholder="Author name"
                />
              </div>

         {/* Source Name */}
<div>
  <label className="mb-2 block font-medium text-black">
    Source Name
  </label>

  <input
    type="text"
    name="sourceName"
    value={form.sourceName}
    onChange={handleChange}
    placeholder="Example: New Business Age"
    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-black"
  />
</div>

{/* Source URL */}
<div>
  <label className="mb-2 block font-medium text-black">
    Original News URL
  </label>

  <input
    type="url"
    name="sourceUrl"
    value={form.sourceUrl}
    onChange={handleChange}
    placeholder="https://example.com/original-news"
    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-black"
  />
</div>


              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-black">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={form.isFeatured}
                    onChange={handleChange}
                    className="h-4 w-4"
                  />
                  Featured News
                </label>

                <label className="flex items-center gap-2 text-black">
                  <input
                    type="checkbox"
                    name="isBreaking"
                    checked={form.isBreaking}
                    onChange={handleChange}
                    className="h-4 w-4"
                  />
                  Breaking News
                </label>
              </div>

              <div>
                <label className="mb-2 block font-medium text-black">
                  Publication Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-black"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving || categories.length === 0}
                  className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update News"
                    : "Publish / Save News"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-black hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>

              {categories.length === 0 && (
                <p className="text-sm text-red-600">
                  No active categories found. Add a category before creating news.
                </p>
              )}
            </form>
          </div>
        )}

        {/* News List */}
        <div className="rounded-xl bg-white p-6 shadow">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-black">
              All News Articles
            </h2>

            <span className="rounded-full bg-gray-100 px-4 py-2 font-medium text-black">
              Total: {news.length}
            </span>
          </div>

          {loading ? (
            <p className="py-8 text-center text-gray-600">
              Loading news articles...
            </p>
          ) : news.length === 0 ? (
            <p className="py-8 text-center text-gray-600">
              No news articles found. Click Add New News to get started.
            </p>
          ) : (
            <div className="space-y-4">
              {news.map((article) => (
                <div
                  key={article._id}
                  className="rounded-lg border border-gray-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-black">
                        {article.title}
                      </h3>

                      <p className="mt-2 text-sm text-gray-600">
                        Category: {article.category}
                      </p>

                      <p className="mt-1 text-sm text-gray-600">
                        Author: {article.author || "Admin"}
                      </p>

                      <p className="mt-2 text-gray-700">
                        {article.excerpt}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            article.status === "published"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {article.status}
                        </span>

                        {article.isFeatured && (
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
                            Featured
                          </span>
                        )}

                        {article.isBreaking && (
                          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
                            Breaking
                          </span>
                        )}
                      </div>

                      <p className="mt-3 text-xs text-gray-500">
                        Created:{" "}
                        {article.createdAt
                          ? new Date(article.createdAt).toLocaleDateString()
                          : "Date unavailable"}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(article)}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(article._id)}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
