"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UsersRound,
  BookOpen,
  UserCog,
  Settings,
  X,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    name: "Students",
    href: "/admin/students",
    icon: Users,
  },
  {
    name: "Teachers",
    href: "/admin/teachers",
    icon: UsersRound,
  },
  {
    name: "Academic Management",
    href: "/admin/academic-managements",
    icon: BookOpen,
  },
  {
    name: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export default function AdminSidebar({ mobileOpen, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed left-0 top-16 z-50 h-[calc(100vh-64px)]
          w-72 border-r border-gray-200 bg-white
          transition-transform duration-300
          lg:sticky lg:top-16 lg:z-0
          lg:h-[calc(100vh-64px)]
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="text-sm font-bold tracking-wide text-gray-800">
              ADMIN PANEL
            </h2>
            <p className="mt-1 text-xs text-gray-400">Manage your university</p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 px-4 py-5">
          {menuItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`
                  flex items-center gap-3 rounded-xl px-4 py-3
                  text-sm font-medium transition-all duration-200
                  ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-700 to-violet-800 text-white shadow-md shadow-indigo-200"
                      : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-700"
                  }
                `}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="absolute bottom-5 left-4 right-4 rounded-xl bg-indigo-50 p-4">
          <p className="text-xs font-semibold text-indigo-800">SEUportal</p>
          <p className="mt-1 text-[11px] text-indigo-500">
            Southeast University Management System
          </p>
        </div>
      </aside>
    </>
  );
}
