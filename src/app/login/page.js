"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@/ui/Button";
import { loginAdmin } from "./services/loginApi";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!email || !password) {
        setError("Please fill in all fields");
        setLoading(false);
        return;
      }

      // Call backend login API
      const response = await loginAdmin(email, password);

      if (response.success) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userEmail", response.data.email);
        localStorage.setItem("adminId", response.data.id);
        if (response.data.token) {
          localStorage.setItem("adminToken", response.data.token);
        }
        if (response.data.role) {
          localStorage.setItem("adminRole", response.data.role);
        }
        router.push("/admin");
      } else {
        setError(response.message || "Login failed. Please try again.");
        setLoading(false);
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-inflix-light">
      <div className="w-full max-w-md">
        <div className="rounded-lg shadow-lg p-8 md:p-10 bg-inflix-white">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2 text-inflix-primary">
              Welcome Back
            </h1>
            <p className="text-inflix-muted">
              Sign in to your account to continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 rounded-md text-sm font-medium bg-red-100 text-red-600">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold mb-2 text-inflix-primary"
              >
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-md border border-inflix bg-inflix-white text-inflix-primary focus:outline-none transition-all focus:ring-2 focus:border-inflix-brand"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold mb-2 text-inflix-primary"
              >
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-md border border-inflix bg-inflix-white text-inflix-primary focus:outline-none transition-all focus:ring-2 focus:border-inflix-brand pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-inflix-muted hover:text-gray-700 transition-colors"
                >
                  {showPassword ? (
                    <MdVisibilityOff size={20} />
                  ) : (
                    <MdVisibility size={20} />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className={`w-full mt-6 ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm font-semibold inline-flex items-center gap-2 text-inflix-muted"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
