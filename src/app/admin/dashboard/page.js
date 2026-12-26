
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminToken } from "../../../lib/auth";
import LogoutButton from "./LogoutButton";
import Link from "next/link";


export default async function AdminDashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;

  if (!token) {
    redirect("/admin/login");
  }

  const admin = await verifyAdminToken(token);

  if (!admin) {
    redirect("/admin/login");
  }

  return (
  <main className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6">
      <div className="mx-auto max-w-6xl">

        {/* Dashboard Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
             <h1 className="text-3xl font-bold text-white">
              Admin Dashboard
            </h1>
                <p className="mt-2 text-blue-200">
              Welcome, {admin.username}!
            </p>
          </div>

          <LogoutButton />
        </div>

        {/* Dashboard Sections */}
        
<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

  {/* Manage News */}
  <Link
    href="/admin/news"
   className="rounded-xl border border-gray-100 bg-white p-6 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
  >
    <h2 className="mb-2 text-xl font-semibold text-black">
      Manage News
    </h2>
    <p className="text-gray-500">
      Add, edit and delete news articles.
    </p>
    <p className="mt-4 font-semibold text-blue-700">
      Manage News →
    </p>
  </Link>

  {/* Manage Categories */}
  <Link
    href="/admin/categories"
  className="rounded-xl border border-gray-100 bg-white p-6 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
  >
    <h2 className="mb-2 text-xl font-semibold text-black">
      Manage Categories
    </h2>
    <p className="text-gray-500">
      Add, edit and manage news categories.
    </p>
    <p className="mt-4 font-semibold text-blue-700">
      Manage Categories →
    </p>
  </Link>

  {/* View Website */}
  <Link
    href="/"
    className="rounded-xl border border-gray-100 bg-white p-6 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
  >
    <h2 className="mb-2 text-xl font-semibold text-black">
      View Website
    </h2>
    <p className="text-gray-500">
      Visit your public Microfinance News Portal.
    </p>
    <p className="mt-4 font-semibold text-blue-700">
      Visit Website →
    </p>
  </Link>

</div>
      </div>
    </main>
  );
}
