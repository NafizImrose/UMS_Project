"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Users,
  Layers3,
  CalendarDays,
  ClipboardCheck,
  FileText,
  ArrowUpRight,
  Clock3,
  GraduationCap,
  CalendarCheck,
  ChevronRight,
  Sparkles,
  BookMarked,
  MapPin,
  RefreshCw,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_ENDPOINT || "http://localhost:8000"
).replace(/\/$/, "");

const quickActions = [
  {
    title: "My Courses",
    description: "View your assigned courses",
    href: "/teacher/courses",
    icon: BookOpen,
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    title: "My Sections",
    description: "Manage your class sections",
    href: "/teacher/sections",
    icon: Layers3,
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Take Attendance",
    description: "Manage student attendance",
    href: "/teacher/attendance",
    icon: ClipboardCheck,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Student Results",
    description: "View and manage results",
    href: "/teacher/results",
    icon: FileText,
    color: "bg-pink-100 text-pink-600",
  },
];

export default function TeacherDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchDashboard = async () => {
      try {
        const response = await fetch(`${API}/teacher-dashboard`, {
          method: "GET",
          credentials: "include",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load dashboard information.",
          );
        }

        setDashboard(result);
        setError("");
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Teacher Dashboard Error:", err);
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => controller.abort();
  }, [refresh]);

  const statistics = dashboard?.statistics;

  const stats = [
    {
      title: "My Courses",
      value: statistics?.totalCourses,
      description: "Assigned courses",
      icon: BookOpen,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Total Sections",
      value: statistics?.totalSections,
      description: "Your assigned sections",
      icon: Layers3,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Total Students",
      value: statistics?.totalStudents,
      description: "Across your sections",
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Today's Classes",
      value: statistics?.todayClasses,
      description: "Scheduled for today",
      icon: CalendarDays,
      color: "bg-pink-50 text-pink-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7FD] p-4 sm:p-6 lg:p-8">
      {/* Welcome Section */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <Sparkles size={16} />
            Teacher Portal
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Teacher Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            {dashboard?.teacherName
              ? `Welcome back, ${dashboard.teacherName}.`
              : "Manage your courses, sections, attendance and student results."}
          </p>
        </div>

        <Link
          href="/teacher/profile"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <GraduationCap size={18} />
          My Profile
          <ArrowUpRight size={16} />
        </Link>
      </div>

      {/* Welcome Banner */}
      <div className="relative mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-purple-600 p-6 text-white shadow-lg shadow-indigo-100 sm:p-8">
        <div className="relative z-10 max-w-xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-indigo-50">
            <Sparkles size={14} />
            SEUportal Academic Management
          </div>

          <h2 className="text-xl font-bold sm:text-2xl">
            Welcome to Your Teaching Space!
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-indigo-100 sm:text-base">
            Everything you need to manage your teaching activities is available
            here. Stay organized and keep track of your classes.
          </p>
        </div>

        <div className="pointer-events-none absolute -right-8 -top-12 h-56 w-56 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-white/10 blur-2xl" />

        <BookMarked
          size={115}
          className="absolute bottom-4 right-8 hidden text-white/15 sm:block"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              setRefresh((prev) => prev + 1);
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:text-red-900"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-8">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-900">Overview</h2>
          <p className="mt-1 text-sm text-gray-500">
            Your academic activities at a glance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${item.color}`}>
                    <Icon size={22} />
                  </div>

                  <ArrowUpRight size={18} className="text-gray-300" />
                </div>

                <div className="mt-5">
                  <p className="text-sm font-medium text-gray-500">
                    {item.title}
                  </p>

                  <h3 className="mt-1 text-3xl font-bold text-gray-900">
                    {loading ? (
                      <span className="text-gray-300">...</span>
                    ) : (
                      (item.value ?? 0).toLocaleString()
                    )}
                  </h3>

                  <p className="mt-2 text-xs text-gray-400">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Quick Actions */}
        <div className="xl:col-span-2">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-gray-900">Quick Actions</h2>
            <p className="mt-1 text-sm text-gray-500">
              Quickly access your teaching activities.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
                >
                  <div className={`shrink-0 rounded-xl p-3 ${action.color}`}>
                    <Icon size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-800 transition group-hover:text-indigo-600">
                      {action.title}
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-gray-500">
                      {action.description}
                    </p>
                  </div>

                  <ChevronRight
                    size={19}
                    className="shrink-0 text-gray-300 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                  />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Today's Schedule */}
        <div>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-gray-900">
              Today&apos;s Schedule
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {dashboard?.today
                ? `Your classes for ${dashboard.today}.`
                : "Your classes for today."}
            </p>
          </div>

          <div className="min-h-[250px] rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            {loading ? (
              <div className="flex min-h-[210px] items-center justify-center">
                <p className="text-sm text-gray-400">Loading schedule...</p>
              </div>
            ) : error ? (
              <div className="flex min-h-[210px] items-center justify-center text-center">
                <p className="text-sm text-gray-500">
                  Schedule could not be loaded.
                </p>
              </div>
            ) : dashboard?.todayClasses?.length > 0 ? (
              <div className="space-y-4">
                {dashboard.todayClasses.map((item) => (
                  <div
                    key={item.section_id}
                    className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-indigo-600">
                          {item.course_code}
                        </p>

                        <h3 className="mt-1 font-semibold text-gray-800">
                          {item.course_name}
                        </h3>
                      </div>

                      <span className="shrink-0 rounded-lg bg-white px-2 py-1 text-xs font-medium text-gray-600">
                        Section {item.section_id}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2 text-xs text-gray-600">
                      <p className="flex items-center gap-2">
                        <Clock3 size={14} className="text-indigo-500" />
                        {item.schedule || "Time not available"}
                      </p>

                      <p className="flex items-center gap-2">
                        <MapPin size={14} className="text-indigo-500" />
                        {item.room || "Room not available"}
                      </p>

                      <p className="flex items-center gap-2">
                        <Users size={14} className="text-indigo-500" />
                        {Number(item.student_count)} students
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[210px] flex-col items-center justify-center text-center">
                <div className="mb-4 rounded-2xl bg-indigo-50 p-4">
                  <CalendarCheck size={32} className="text-indigo-600" />
                </div>

                <h3 className="font-semibold text-gray-800">
                  No Classes Today
                </h3>

                <p className="mt-2 max-w-xs text-sm leading-relaxed text-gray-500">
                  No scheduled classes were found for today.
                </p>

                <Link
                  href="/teacher/sections"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View My Sections
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Information */}
      <div className="mt-8 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-white p-3 text-indigo-600 shadow-sm">
            <Clock3 size={22} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-800">
              Stay on top of your academic activities
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-gray-600">
              Keep your attendance records updated, manage your sections and
              maintain student results through SEUportal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
