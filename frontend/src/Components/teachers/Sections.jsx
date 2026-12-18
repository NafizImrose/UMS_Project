"use client";

import { useEffect, useState } from "react";
import {
  Layers3,
  Search,
  Users,
  BookOpen,
  CalendarDays,
  MapPin,
  Clock,
  RefreshCw,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_ENDPOINT || "http://localhost:8000"
).replace(/\/$/, "");

export default function TeacherSections() {
  const [search, setSearch] = useState("");
  const [sections, setSections] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchSections = async (signal) => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API}/teacher-sections`, {
          method: "GET",
          credentials: "include",
          signal,
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load sections");
        }

        setSections(data.sections || []);
        setTotalStudents(Number(data.totalStudents) || 0);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong");
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    };

    fetchSections(controller.signal);

    return () => controller.abort();
  }, []);

  const filteredSections = sections.filter((section) =>
    `${section.section_id} ${section.course_code} ${section.course_name}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#F7F7FD] p-4 sm:p-6 lg:p-8">
      <div className="mb-7">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
          <Layers3 size={17} />
          Teacher Portal
        </div>

        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          My Sections
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage and view your assigned class sections.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex justify-between">
            <span className="text-sm text-gray-500">Total Sections</span>
            <Layers3 className="text-indigo-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            {loading ? "--" : sections.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex justify-between">
            <span className="text-sm text-gray-500">Total Students</span>
            <Users className="text-purple-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            {loading ? "--" : totalStudents}
          </h2>
        </div>
      </div>

      {/* Sections */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-900">Assigned Sections</h2>
            <p className="mt-1 text-sm text-gray-500">
              Your current teaching sections.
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
              placeholder="Search sections..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center text-sm text-gray-500">
            <RefreshCw size={18} className="mr-2 animate-spin" />
            Loading your sections...
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={() => fetchSections(new AbortController().signal)}
              className="mt-4 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredSections.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-gray-50 px-4 text-center">
            <div className="mb-4 rounded-2xl bg-purple-100 p-4 text-purple-600">
              <Layers3 size={30} />
            </div>

            <h3 className="font-semibold text-gray-800">
              {search ? "No matching sections" : "No sections available"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              {search
                ? "Try searching with another keyword."
                : "Your assigned sections will appear here once available."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredSections.map((section) => (
              <div
                key={section.section_id}
                className="rounded-xl border border-gray-100 p-5 transition hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <BookOpen size={22} />
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                    Section #{section.section_id}
                  </span>
                </div>

                <h3 className="mt-4 font-bold text-gray-900">
                  {section.course_code} - Section {section.section_id}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {section.course_name}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                  <div>
                    <p className="text-xs text-gray-400">Students</p>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Users size={15} />
                      {section.student_count}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Credit</p>
                    <p className="mt-1 text-sm font-semibold text-gray-700">
                      {section.credit}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Schedule</p>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Clock size={15} />
                      {section.schedule || "Not assigned"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Room</p>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <MapPin size={15} />
                      {section.room || "Not assigned"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
