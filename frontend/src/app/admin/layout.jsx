"use client";

import Navbar from "@/Components/Navbar";
import AdminSidebar from "@/Components/AdminSidebar";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLayout({ children }) {
  // Mobile sidebar open/close state
  const [mobileOpen, setMobileOpen] = useState(false);

  // Admin authentication check
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/userinfo`,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        const data = await res.json();

        // CHANGED: HTTP status, API success এবং role যাচাই
        if (!res.ok || !data.success || data.role !== "admin") {
          router.replace("/");
          return;
        }

        setAuthChecking(false);
      } catch (error) {
        console.error("Admin Authentication Error:", error);
        router.replace("/");
      }
    };

    checkAdmin();
  }, [router]);

  // CHANGED: Layout সবসময় children render করবে
  return (
    <div className="role-theme role-theme--admin min-h-screen bg-[#f5f6fc]">
      {/* CHANGED: Authentication loading overlay */}
      {authChecking && (
        <div className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-[#f5f6fc]">
          <p className="font-medium text-indigo-600">
            Checking authentication...
          </p>
        </div>
      )}

      {/* CHANGED: Authentication শেষ না হওয়া পর্যন্ত dashboard hidden */}
      <div className={authChecking ? "invisible" : "visible"}>
        {/* Top Navbar */}
        <Navbar onMenuClick={() => setMobileOpen(!mobileOpen)} />

        {/* Sidebar + Page Content */}
        <div className="flex">
          <AdminSidebar
            mobileOpen={mobileOpen}
            onClose={() => setMobileOpen(false)}
          />

          {/* Main Content */}
          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
