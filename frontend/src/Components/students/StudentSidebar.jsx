"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  CalendarCheck,
  UserRound,
  X,
  GraduationCap,
} from "lucide-react";

export default function StudentSidebar({ mobileOpen, onClose }) {
  const pathname = usePathname();

  // Student sidebar navigation items
  const menuItems = [
    {
      name: "Dashboard",
      href: "/students",
      icon: LayoutDashboard,
    },
    {
      name: "My Courses",
      href: "/students/courses",
      icon: BookOpen,
    },
    {
      name: "My Results",
      href: "/students/results",
      icon: ClipboardList,
    },
    {
      name: "My Attendance",
      href: "/students/attendance",
      icon: CalendarCheck,
    },
    {
      name: "My Profile",
      href: "/students/profile",
      icon: UserRound,
    },
  ];

  // Check active route
  const isActive = (href) => {
    // Dashboard শুধু exact URL-এ active থাকবে
    if (href === "/students") {
      return pathname === "/students";
    }

    // Other menu items তাদের নিজস্ব route এবং nested route-এ active থাকবে
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-50 w-64 border-r border-indigo-100 bg-white transition-transform duration-300 lg:sticky lg:top-16 lg:z-30 lg:h-[calc(100vh-4rem)] lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-indigo-50 px-5 py-5">
          <div>
            <h2 className="text-sm font-bold tracking-wide text-gray-800">
              STUDENT PANEL
            </h2>
            <p className="mt-1 text-xs text-gray-400">Manage your academics</p>
          </div>

          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1 px-3 py-5">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Menu
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200"
                    : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
                }`}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="absolute right-0 bottom-0 left-0 border-t border-indigo-50 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
              <GraduationCap size={21} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-gray-800">SEUportal</h3>
              <p className="text-xs text-gray-400">Student Portal</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
