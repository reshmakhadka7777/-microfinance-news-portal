
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  async function handleLogin(event) {
    event.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push("/admin/dashboard");
        router.refresh();
      } else {
        setMessage(data.message || "Login failed.");
      }
    } catch (error) {
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-4 py-10">

      <div className="w-full max-w-md">

        {/* Portal Branding */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-900/50">
            <span className="text-3xl text-white">N</span>
          </div>

          <h1 className="text-3xl font-bold tracking-wide text-white">
            Microfinance News
          </h1>

          <p className="mt-2 text-sm font-medium uppercase tracking-widest text-blue-300">
            Administration Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-white/10 bg-white p-8 shadow-2xl sm:p-10">

          <h2 className="mb-2 text-center text-3xl font-bold text-slate-900">
            Admin Login
          </h2>

          <p className="mb-8 text-center text-slate-500">
            Sign in to manage Microfinance News
          </p>

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Username */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Username
              </label>

              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter admin username"
                required
                autoComplete="username"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter admin password"
                required
                autoComplete="current-password"
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-700 py-3.5 font-semibold text-white shadow-md transition hover:bg-blue-800 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Sign In"}
            </button>

          </form>

          {/* Error Message */}
          {message && (
            <p className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-center text-sm font-medium text-red-700">
              {message}
            </p>
          )}

          <p className="mt-7 text-center text-xs text-slate-400">
            Authorized Administrator Access Only
          </p>

        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-slate-400">
          © 2026 Microfinance News. All rights reserved.
        </p>

      </div>
    </main>
  );
}
