"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  // Password show/hide
  const [showPassword, setShowPassword] = useState(false);

  // Form data
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // API loading and error state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Login API
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      // Backend login API call
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_ENDPOINT}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email,
            password,
          }),
        },
      );

      const data = await response.json();

      // Backend error handle
      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      // Role অনুযায়ী dashboard redirect
      const role = data.user.role;

      if (role === "admin") {
        router.replace("/admin");
      } else if (role === "student") {
        router.replace("/students");
      } else if (role === "teacher") {
        router.replace("/teachers");
      } else {
        throw new Error("Unknown user role.");
      }
    } catch (error) {
      console.error("Login Error:", error);
      setError(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-emerald-50 via-green-50 to-lime-50">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl shadow-emerald-100/70 overflow-hidden grid md:grid-cols-2">
        {/* LEFT SIDE */}
        <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-teal-800 via-green-700 to-lime-600 p-10 text-white relative overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-emerald-300/10" />

          {/* Logo */}
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-sm">
                <GraduationCap size={28} />
              </div>

              <div>
                <h1 className="font-bold text-xl">SEUportal</h1>
                <p className="text-emerald-100 text-xs">
                  University Management System
                </p>
              </div>
            </div>
          </div>

          {/* Main Text */}
          <div className="relative z-10 my-12">
            <h2 className="text-4xl font-bold leading-tight">
              Your academic journey,
              <br />
              <span className="text-lime-200">all in one place.</span>
            </h2>

            <p className="text-emerald-100 mt-5 leading-7 max-w-sm">
              Access your courses, academic records, schedules and university
              resources through one secure platform.
            </p>
          </div>

          {/* Security Info */}
          <div className="relative z-10 flex items-center gap-2 text-emerald-100 text-sm">
            <ShieldCheck size={18} />
            <span>Secure access to your university account</span>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="p-7 sm:p-10 md:p-12 flex flex-col justify-center">
          {/* Mobile Logo */}
          <div className="flex items-center gap-3 mb-10 md:hidden">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-500 to-green-500 text-white flex items-center justify-center shadow-md shadow-emerald-200">
              <GraduationCap size={25} />
            </div>

            <div>
              <h1 className="font-bold text-xl text-gray-900">SEUportal</h1>
              <p className="text-xs text-gray-500">
                University Management System
              </p>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <p className="text-sm font-semibold text-teal-600 mb-2 tracking-wider">
              WELCOME BACK
            </p>

            <h2 className="text-3xl font-bold text-gray-900">
              Sign in to your account
            </h2>

            <p className="text-gray-500 text-sm mt-3">
              Enter your credentials to access your dashboard.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                University Email
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-600"
                />

                <input
                  type="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full h-12 pl-11 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-600"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full h-12 pl-11 pr-12 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-teal-600 hover:text-teal-800"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* API Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-teal-600 via-green-700 to-lime-600 hover:from-teal-600 hover:via-green-600 hover:to-lime-600 disabled:opacity-60 text-white font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-200"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          {/* Account Info */}
          <div className="mt-8 border-t border-gray-100 pt-6">
            <p className="text-center text-sm text-gray-500">
              Need access to the university portal?
            </p>

            <p className="text-center text-sm text-teal-600 font-medium mt-2">
              Contact your university administrator
            </p>
          </div>

          {/* Copyright */}
          <p className="text-center text-xs text-gray-400 mt-8">
            © 2026 SEUportal · University Management System
          </p>
        </div>
      </div>
    </main>
  );
}
