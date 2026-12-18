"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  ClipboardCheck,
  GraduationCap,
  UserRound,
  X,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    href: "/teachers",
    icon: LayoutDashboard,
  },
  {
    name: "My Courses",
    href: "/teachers/courses",
    icon: BookOpen,
  },
  {
    name: "My Sections",
    href: "/teachers/sections",
    icon: Layers,
  },
  {
    name: "Attendance",
    href: "/teachers/attendance",
    icon: ClipboardCheck,
  },
  {
    name: "Student Results",
    href: "/teachers/results",
    icon: GraduationCap,
  },
  {
    name: "My Profile",
    href: "/teachers/profile",
    icon: UserRound,
  },
];

export default function TeacherSidebar({ mobileOpen, onClose }) {
  const pathname = usePathname();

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
        className={`fixed left-0 top-16 z-50 flex h-[calc(100vh-64px)] w-64 flex-col border-r border-indigo-100 bg-white transition-transform duration-300 lg:sticky lg:top-16 lg:z-30 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
          <div>
            <h2 className="text-sm font-bold tracking-wide text-indigo-700">
              TEACHER PANEL
            </h2>
            <p className="mt-1 text-xs text-gray-400">Academic Management</p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {menuItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/teachers"
                ? pathname === "/teachers"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                    : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-gray-100 p-5">
          <p className="text-center text-xs font-medium text-gray-400">
            SEUportal
          </p>
          <p className="mt-1 text-center text-[10px] text-gray-400">
            Southeast University Management System
          </p>
        </div>
      </aside>
    </>
  );
}
