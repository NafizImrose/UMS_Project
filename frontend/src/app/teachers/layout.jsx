"use client";

import Navbar from "@/Components/Navbar";
import TeacherSidebar from "@/Components/TeacherSidebar";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function TeacherLayout({ children }) {
  // Mobile sidebar open/close state
  const [mobileOpen, setMobileOpen] = useState(false);

  // Teacher authentication check
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    const checkTeacher = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/userinfo`,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        const data = await res.json();

        // Check authentication and teacher role
        if (!res.ok || !data.success || data.role !== "teacher") {
          router.replace("/");
          return;
        }

        setAuthChecking(false);
      } catch (error) {
        console.error("Teacher Authentication Error:", error);
        router.replace("/");
      }
    };

    checkTeacher();
  }, [router]);

  // Layout always renders children
  return (
    <div className="role-theme role-theme--teacher min-h-screen bg-[#f5f6fc]">
      {/* Authentication loading overlay */}
      {authChecking && (
        <div className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-[#f5f6fc]">
          <p className="font-medium text-indigo-600">
            Checking authentication...
          </p>
        </div>
      )}

      {/* Hide dashboard until authentication completes */}
      <div className={authChecking ? "invisible" : "visible"}>
        {/* Top Navbar */}
        <Navbar onMenuClick={() => setMobileOpen(!mobileOpen)} />

        {/* Sidebar + Page Content */}
        <div className="flex">
          <TeacherSidebar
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
