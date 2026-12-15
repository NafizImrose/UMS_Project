"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Award,
  GraduationCap,
  BookOpen,
  TrendingUp,
  FileText,
  Download,
  LoaderCircle,
} from "lucide-react";

export default function StudentResults() {
  const [courses, setCourses] = useState([]);
  const [semester, setSemester] = useState("");
  const [attendance, setAttendance] = useState(0);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch student dashboard data
  useEffect(() => {
    const fetchResults = async () => {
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

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to load results.");
        }

        setCourses(data.allCourse || []);
        setSemester(data.semester || "Not available");
        setAttendance(Number(data.attendance) || 0);
      } catch (err) {
        console.error("Student Results Error:", err);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  // Search courses
  const filteredResults = useMemo(() => {
    return courses.filter((course) => {
      const searchValue = search.toLowerCase();

      return (
        course.course_name?.toLowerCase().includes(searchValue) ||
        course.course_code?.toLowerCase().includes(searchValue)
      );
    });
  }, [courses, search]);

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
            Student Portal / Results
          </p>

          <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
            Academic Results
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Track your academic performance and course-wise results.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="text-center">
              <LoaderCircle
                size={35}
                className="mx-auto animate-spin text-purple-600"
              />
              <p className="mt-3 text-sm text-gray-500">
                Loading your results...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
            <p className="font-semibold text-red-700">Unable to load results</p>
            <p className="mt-1 text-sm text-red-600">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Academic Overview */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* Total Courses */}
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      Courses with Results
                    </p>
                    <h2 className="mt-2 text-3xl font-bold text-gray-800">
                      {courses.length}
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                      Results available
                    </p>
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
                    <p className="mt-1 text-xs text-gray-400">
                      Credits from listed courses
                    </p>
                  </div>

                  <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                    <GraduationCap size={24} />
                  </div>
                </div>
              </div>

              {/* Attendance */}
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Attendance</p>
                    <h2 className="mt-2 text-3xl font-bold text-gray-800">
                      {attendance.toFixed(1)}%
                    </h2>
                    <p className="mt-1 text-xs text-green-600">
                      <TrendingUp size={13} className="mr-1 inline" />
                      Overall attendance
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
                    <Award size={24} />
                  </div>
                </div>
              </div>

              {/* Active Semester */}
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Current Semester</p>
                    <h2 className="mt-2 text-xl font-bold text-gray-800">
                      {semester}
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                      Active semester
                    </p>
                  </div>

                  <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
                    <FileText size={24} />
                  </div>
                </div>
              </div>
            </div>

            {/* Course Results */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-800">
                  Course-wise Results
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  View your marks, grades and course credits.
                </p>
              </div>

              {/* Search */}
              <div className="mb-5">
                <div className="relative w-full md:max-w-sm">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    placeholder="Search course..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-purple-400 focus:bg-white"
                  />
                </div>
              </div>

              {/* Results Table */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">
                      <th className="px-4 py-4 font-semibold">Course</th>
                      <th className="px-4 py-4 font-semibold">Credits</th>
                      <th className="px-4 py-4 font-semibold">Marks</th>
                      <th className="px-4 py-4 font-semibold">Grade</th>
                      <th className="px-4 py-4 font-semibold">Grade Point</th>
                      <th className="px-4 py-4 font-semibold">Semester</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredResults.map((course) => (
                      <tr
                        key={course.course_id}
                        className="border-b border-gray-50 last:border-0 hover:bg-gray-50"
                      >
                        <td className="px-4 py-4">
                          <p className="text-sm font-semibold text-gray-800">
                            {course.course_name}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {course.course_code}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-600">
                          {course.credit}
                        </td>

                        <td className="px-4 py-4 text-sm font-medium text-gray-700">
                          {course.marks ?? "—"}
                        </td>

                        <td className="px-4 py-4">
                          {course.grade ? (
                            <span className="rounded-lg bg-green-50 px-3 py-1.5 text-sm font-bold text-green-700">
                              {course.grade}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-400">—</span>
                          )}
                        </td>

                        <td className="px-4 py-4 text-sm font-semibold text-gray-700">
                          —
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-500">
                          {semester || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredResults.length === 0 && (
                  <div className="py-12 text-center">
                    <FileText
                      size={40}
                      className="mx-auto mb-3 text-gray-300"
                    />
                    <p className="font-semibold text-gray-700">
                      No Results Found
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Try another course name or course code.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Footer Note */}
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <Download size={19} className="mt-0.5 shrink-0 text-blue-600" />

              <p className="text-sm text-blue-800">
                Official transcripts and downloadable grade sheets will be
                available here when the university publishes them.
              </p>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
