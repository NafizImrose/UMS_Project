"use client";

import { useEffect, useState } from "react";
import {
  Search,
  BookOpen,
  GraduationCap,
  Users,
  ArrowUpRight,
  Filter,
  LoaderCircle,
} from "lucide-react";

export default function StudentCourses() {
  const [search, setSearch] = useState("");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch student courses from backend
  useEffect(() => {
    const fetchInfo = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/student-dashboard`,
          {
            method: "GET",
            credentials: "include",
          },
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load courses.");
        }

        // Backend response property: allCourse
        setCourses(data.allCourse || []);
      } catch (error) {
        console.error("Course Fetch Error:", error);
        setError(error.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchInfo();
  }, []);

  // Search filter
  const filteredCourses = courses.filter((course) => {
    const searchValue = search.toLowerCase();

    return (
      course.course_name?.toLowerCase().includes(searchValue) ||
      course.course_code?.toLowerCase().includes(searchValue) ||
      course.instructor_name?.toLowerCase().includes(searchValue)
    );
  });

  // Calculate total credits
  const totalCredits = courses.reduce(
    (total, course) => total + Number(course.credit || 0),
    0,
  );

  return (
    <main className="min-h-screen bg-[#f8f7fc] p-5 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Page Heading */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-purple-600">
            Student Portal / Courses
          </p>

          <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
            My Courses
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View all your enrolled courses.
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Enrolled Courses */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Enrolled Courses</p>

                <h2 className="mt-2 text-3xl font-bold text-gray-800">
                  {courses.length}
                </h2>
              </div>

              <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
                <BookOpen size={24} />
              </div>
            </div>
          </div>

          {/* Total Credits */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Credits</p>

                <h2 className="mt-2 text-3xl font-bold text-gray-800">
                  {totalCredits}
                </h2>
              </div>

              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <GraduationCap size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row md:items-center">
          <div className="relative w-full">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search by course name, code or instructor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-purple-400 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Filter size={18} />
            <span>Search Courses</span>
          </div>
        </div>

        {/* Course Heading */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800">Enrolled Courses</h2>

          <span className="text-sm text-gray-500">
            {filteredCourses.length} courses found
          </span>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center rounded-2xl bg-white py-16">
            <LoaderCircle className="animate-spin text-purple-600" size={30} />
            <span className="ml-3 text-gray-500">Loading courses...</span>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-white py-12 text-center">
            <p className="font-semibold text-red-600">{error}</p>
          </div>
        )}

        {/* Course Cards */}
        {!loading && !error && filteredCourses.length > 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => (
              <div
                key={course.course_code}
                className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Card Header */}
                <div className="mb-5 flex items-start justify-between">
                  <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
                    <BookOpen size={23} />
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Enrolled
                  </span>
                </div>

                {/* Course Information */}
                <p className="mb-1 text-sm font-semibold text-purple-600">
                  {course.course_code}
                </p>

                <h3 className="mb-3 min-h-14 text-lg font-bold text-gray-800">
                  {course.course_name}
                </h3>

                <p className="mb-4 min-h-10 text-sm text-gray-500">
                  {course.description || "No course description available."}
                </p>

                <div className="space-y-3 border-t border-gray-100 pt-4">
                  {/* Instructor */}
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Users size={16} />
                    <span>
                      {course.instructor_name || "Instructor not assigned"}
                    </span>
                  </div>

                  {/* Credit */}
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <GraduationCap size={16} />
                    <span>{course.credit} Credits</span>
                  </div>
                </div>

                {/* Details Button */}
                <button
                  type="button"
                  onClick={() =>
                    alert(
                      `${course.course_name}\n\n${course.description || "No description available."}`,
                    )
                  }
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-purple-200 py-3 text-sm font-semibold text-purple-700 transition hover:bg-purple-600 hover:text-white"
                >
                  View Course Details
                  <ArrowUpRight size={17} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredCourses.length === 0 && (
          <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center">
            <BookOpen className="mx-auto mb-4 text-gray-300" size={45} />

            <h3 className="text-lg font-semibold text-gray-700">
              No Courses Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {courses.length === 0
                ? "You have not enrolled in any courses yet."
                : "Try searching with a different keyword."}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
