
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const emptyForm = {
  name: "",
  slug: "",
  description: "",
};

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminCategoriesPage() {
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Retrieve all categories
  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await fetch("/api/admin/categories", {
          cache: "no-store",
        });

        const result = await response.json();

        if (response.status === 401) {
          router.replace("/admin/login");
          return;
        }

        if (!response.ok) {
          throw new Error(result.message || "Failed to load categories.");
        }

        if (!cancelled) {
          setCategories(result.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, [router]);

  // Handle form inputs
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "name"
        ? { slug: makeSlug(value) }
        : {}),
    }));
  }

  // Create or update category
  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim().toLowerCase(),
        description: form.description.trim(),
      };

      const response = await fetch(
        editingId
          ? `/api/categories/${editingId}`
          : "/api/categories",
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "same-origin",
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(result.message || "Unable to save category.");
      }

      if (editingId) {
        setCategories((current) =>
          current.map((item) =>
            item._id === editingId ? result.data : item
          )
        );

        setMessage("Category updated successfully!");
      } else {
        setCategories((current) => [
          result.data,
          ...current,
        ]);

        setMessage("Category created successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Edit category
  function handleEdit(category) {
    setEditingId(category._id);

    setForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
    });

    setShowForm(true);
    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Deactivate or reactivate category
  async function toggleCategory(category) {
    const nextStatus = !category.isActive;

    if (
      !nextStatus &&
      !window.confirm("Are you sure you want to deactivate this category?")
    ) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/categories/${category._id}`,
        {
          method: nextStatus ? "PUT" : "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "same-origin",
          ...(nextStatus
            ? {
                body: JSON.stringify({
                  isActive: true,
                }),
              }
            : {}),
        }
      );

      const result = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to change category status."
        );
      }

      setCategories((current) =>
        current.map((item) =>
          item._id === category._id ? result.data : item
        )
      );

      setMessage(
        nextStatus
          ? "Category reactivated successfully!"
          : "Category deactivated successfully!"
      );

    } catch (err) {
      setError(err.message);
    }
  }

  // Cancel form
  function handleCancel() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
    setMessage("");
  }

  const activeCount = categories.filter(
    (category) => category.isActive
  ).length;

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-black">
              Category Management
            </h1>

            <p className="mt-2 text-gray-600">
              Create, edit and manage news categories.
            </p>
          </div>

          <a
            href="/admin/dashboard"
            className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-semibold text-black hover:bg-gray-200"
          >
            Back to Dashboard
          </a>
        </div>

        {/* Statistics */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">

          <div className="rounded-xl bg-white p-6 shadow">
            <p className="text-gray-500">
              Total Categories
            </p>

            <h2 className="mt-2 text-3xl font-bold text-black">
              {categories.length}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-6 shadow">
            <p className="text-gray-500">
              Active Categories
            </p>

            <h2 className="mt-2 text-3xl font-bold text-green-700">
              {activeCount}
            </h2>
          </div>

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

        {/* Add Category Button */}
        <button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(!showForm);
            setError("");
            setMessage("");
          }}
          className="mb-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          + Add New Category
        </button>

        {/* Category Form */}
        {showForm && (
          <div className="mb-8 rounded-xl bg-white p-6 shadow">

            <h2 className="mb-6 text-2xl font-bold text-black">
              {editingId ? "Edit Category" : "Add Category"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="mb-2 block font-medium text-black">
                  Category Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter category name"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-black"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-black">
                  Category Slug
                </label>

                <input
                  type="text"
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  required
                  placeholder="category-name"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-black"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium text-black">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Enter category description"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-black"
                />
              </div>

              <div className="flex flex-wrap gap-3">

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Category"
                    : "Save Category"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-black hover:bg-gray-100"
                >
                  Cancel
                </button>

              </div>

            </form>
          </div>
        )}

        {/* Category List */}
        <div className="rounded-xl bg-white p-6 shadow">

          <h2 className="mb-6 text-2xl font-bold text-black">
            All Categories
          </h2>

          {loading ? (
            <p className="py-8 text-center text-gray-500">
              Loading categories...
            </p>
          ) : categories.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No categories found.
            </p>
          ) : (
            <div className="space-y-4">

              {categories.map((category) => (
                <div
                  key={category._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 p-5"
                >

                  <div className="flex-1">

                    <h3 className="text-lg font-bold text-black">
                      {category.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Slug: {category.slug}
                    </p>

                    <p className="mt-2 text-sm text-gray-600">
                      {category.description || "No description"}
                    </p>

                    <span
                      className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        category.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </span>

                  </div>

                  <div className="flex flex-wrap gap-2">

                    <button
                      onClick={() => handleEdit(category)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => toggleCategory(category)}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                        category.isActive
                          ? "bg-red-600 hover:bg-red-700"
                          : "bg-green-600 hover:bg-green-700"
                      }`}
                    >
                      {category.isActive ? "Deactivate" : "Reactivate"}
                    </button>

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
