"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Search,
  GraduationCap,
  Filter,
  RefreshCw,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_ENDPOINT || "http://localhost:8000"
).replace(/\/$/, "");

export default function TeacherCourses() {
  const [search, setSearch] = useState("");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchCourses = async () => {
      try {
        const response = await fetch(`${API}/teacher-courses`, {
          method: "GET",
          credentials: "include",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load courses.");
        }

        setCourses(result.courses || []);
        setError("");
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Teacher Courses Error:", err);
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCourses();

    return () => controller.abort();
  }, [refresh]);

  const filteredCourses = courses.filter((course) =>
    `${course.course_code || ""} ${course.course_name || ""} ${
      course.department_name || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#F7F7FD] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-7">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
          <BookOpen size={17} />
          Teacher Portal
        </div>

        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          My Courses
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          View all courses assigned to you.
        </p>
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
            className="inline-flex items-center gap-2 text-sm font-semibold text-red-700"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Courses</p>
            <BookOpen className="text-indigo-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            {loading ? "..." : courses.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Assigned Courses</p>
            <GraduationCap className="text-purple-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            {loading ? "..." : courses.length}
          </h2>
        </div>
      </div>

      {/* Course List */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-900">Course List</h2>

            <p className="mt-1 text-sm text-gray-500">
              Your assigned academic courses.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

              <p className="text-sm text-gray-500">Loading your courses...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <BookOpen size={32} className="mb-3 text-gray-300" />

            <h3 className="font-semibold text-gray-800">
              Unable to load courses
            </h3>

            <p className="mt-2 text-sm text-gray-500">Please try again.</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-gray-50 px-4 text-center">
            <div className="mb-4 rounded-2xl bg-indigo-100 p-4 text-indigo-600">
              <BookOpen size={30} />
            </div>

            <h3 className="font-semibold text-gray-800">No courses assigned</h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              No courses have been assigned to your teacher account yet.
            </p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-gray-50 px-4 text-center">
            <Search size={30} className="mb-3 text-gray-300" />

            <h3 className="font-semibold text-gray-800">No matching courses</h3>

            <p className="mt-2 text-sm text-gray-500">
              Try searching with another course name or code.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-indigo-50 text-gray-600">
                <tr>
                  <th className="rounded-l-lg px-4 py-3">Course Code</th>

                  <th className="px-4 py-3">Course Name</th>

                  <th className="px-4 py-3">Credit</th>

                  <th className="rounded-r-lg px-4 py-3">Department</th>
                </tr>
              </thead>

              <tbody>
                {filteredCourses.map((course) => (
                  <tr
                    key={course.course_id}
                    className="border-b border-gray-100 transition hover:bg-gray-50"
                  >
                    <td className="px-4 py-4 font-semibold text-indigo-600">
                      {course.course_code}
                    </td>

                    <td className="px-4 py-4 text-gray-800">
                      {course.course_name}
                    </td>

                    <td className="px-4 py-4 text-gray-600">{course.credit}</td>

                    <td className="px-4 py-4 text-gray-600">
                      {course.department_name || "Not assigned"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        {!loading && !error && courses.length > 0 && (
          <div className="mt-4 border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-500">
              Showing {filteredCourses.length} of {courses.length} courses
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
