"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Bell,
  UserRound,
  ChevronDown,
  Settings,
  LogOut,
  Menu,
} from "lucide-react";

export default function Navbar({ onMenuClick }) {
  const router = useRouter();

  // User information state
  const [userName, setUserName] = useState("");
  const [role, setRole] = useState("");

  // Profile dropdown state
  const [profileOpen, setProfileOpen] = useState(false);

  // Logout loading state
  const [loggingOut, setLoggingOut] = useState(false);

  // Fetch logged-in user information
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/userinfo`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          },
        );

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch user information.");
        }

        setUserName(data.user_name);
        setRole(data.role);
      } catch (error) {
        console.error("User Info Error:", error);
      }
    };

    fetchUserInfo();
  }, []);

  // CHANGED: Logout function এখন Navbar-এর ভিতরে
  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_ENDPOINT}/api/auth/logout`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Logout failed.");
      }

      window.location.replace("/");
    } catch (error) {
      console.error("Logout Error:", error);
      alert(error.message || "Something went wrong.");
      setLoggingOut(false);
    }
  };

  // Format role name
  const formattedRole = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <nav className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-indigo-100 bg-white px-4 shadow-sm sm:px-6">
      {/* Left Side: Logo + Mobile Menu */}
      <div className="flex items-center gap-3">
        {/* Mobile Menu Button */}
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 transition hover:bg-indigo-50 hover:text-indigo-600 lg:hidden"
        >
          <Menu size={22} />
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200">
            <GraduationCap size={24} />
          </div>

          <div>
            <h1 className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-xl font-extrabold text-transparent">
              SEUportal
            </h1>

            <p className="hidden text-[10px] font-medium tracking-wide text-gray-400 sm:block">
              Southeast University Management System
            </p>
          </div>
        </div>
      </div>

      {/* Right Side: Notification + Profile */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Notification Button */}
        <button className="relative rounded-full p-2 text-gray-500 transition hover:bg-indigo-50 hover:text-indigo-600">
          <Bell size={21} />

          {/* Notification Indicator */}
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
        </button>

        {/* Profile Dropdown */}
        <div className="relative">
          {/* Profile Button */}
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-indigo-50 sm:px-3"
          >
            {/* Avatar */}
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
              <UserRound size={20} />
            </div>

            {/* User Information */}
            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-sm font-semibold text-gray-800">
                {userName || "Loading..."}
              </p>

              <p className="text-xs capitalize text-gray-500">
                {role || "User"}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`hidden text-gray-500 transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {profileOpen && (
            <>
              {/* Outside Click Overlay */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setProfileOpen(false)}
              />

              <div className="absolute top-14 right-0 z-50 w-56 overflow-hidden rounded-xl border border-indigo-100 bg-white py-2 shadow-xl">
                {/* User Details */}
                <div className="border-b border-gray-100 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {userName}
                  </p>

                  <p className="mt-1 text-xs capitalize text-indigo-600">
                    {formattedRole}
                  </p>
                </div>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut size={17} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
