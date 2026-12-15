"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Search,
  CalendarDays,
  BookOpen,
  AlertCircle,
  Loader2,
} from "lucide-react";

export default function AttendancePage() {
  const [attendanceData, setAttendanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Fetch attendance data from backend
  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/student-dashboard`,
          {
            method: "GET",
            credentials: "include",
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load attendance.");
        }

        setAttendanceData(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  const attendance = attendanceData || {};

  const total = Number(attendance.totalAttendance || 0);
  const present = Number(attendance.present || 0);
  const absent = Number(attendance.absent || 0);
  const late = Number(attendance.late || 0);
  const percentage = Number(attendance.attendance || 0);

  const courseAttendance = attendance.courseAttendance || [];

  // Attendance history will show when backend provides it
  const attendanceHistory = attendance.attendanceHistory || [];

  // Search and filter history
  const filteredHistory = useMemo(() => {
    return attendanceHistory.filter((item) => {
      const matchesSearch =
        item.course_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.course_code?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [attendanceHistory, searchTerm, statusFilter]);

  const stats = [
    {
      title: "Total Classes",
      value: total,
      icon: CalendarCheck,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Present",
      value: present,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Absent",
      value: absent,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Late",
      value: late,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-9 h-9 text-violet-600 animate-spin mx-auto" />
          <p className="mt-3 text-slate-500">Loading attendance...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-red-100 p-8 text-center max-w-md w-full">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-800 mt-3">
            Unable to load attendance
          </h2>
          <p className="text-sm text-slate-500 mt-2">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 px-5 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-7">
        {/* Page Heading */}
        <div>
          <p className="text-sm text-violet-600 font-semibold mb-1">
            STUDENT PORTAL / ATTENDANCE
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            My Attendance
          </h1>
          <p className="text-slate-500 mt-2">
            Track your class attendance and monitor your academic participation.
          </p>
        </div>

        {/* Overall Attendance */}
        <div className="bg-gradient-to-r from-violet-700 to-indigo-600 rounded-2xl p-6 sm:p-8 text-white shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-7">
            <div>
              <div className="flex items-center gap-2 text-violet-100">
                <TrendingUp size={20} />
                <span className="text-sm font-medium">Overall Attendance</span>
              </div>

              <h2 className="text-5xl font-bold mt-4">
                {percentage.toFixed(1)}%
              </h2>

              <p className="text-violet-100 text-sm mt-3">
                {present + late} attended out of {total} total classes
              </p>

              <div className="mt-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm">
                  {percentage >= 75 ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <AlertCircle size={16} />
                  )}
                  {percentage >= 75
                    ? "Attendance requirement achieved"
                    : "Attendance below 75%"}
                </span>
              </div>
            </div>

            {/* Circular Progress */}
            <div className="flex justify-center">
              <div
                className="w-36 h-36 rounded-full flex items-center justify-center"
                style={{
                  background: `conic-gradient(#ffffff ${Math.min(
                    percentage,
                    100,
                  )}%, rgba(255,255,255,0.2) 0)`,
                }}
              >
                <div className="w-28 h-28 rounded-full bg-indigo-600 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold">
                    {percentage.toFixed(0)}%
                  </span>
                  <span className="text-xs text-violet-100">Attendance</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{stat.title}</p>
                    <h3 className="text-3xl font-bold text-slate-800 mt-2">
                      {stat.value}
                    </h3>
                  </div>

                  <div className={`p-3 rounded-xl ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Course-wise Attendance */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="p-5 sm:p-6 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <BookOpen className="text-violet-600" size={21} />
              <h2 className="text-lg font-bold text-slate-800">
                Course-wise Attendance
              </h2>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Attendance breakdown for each enrolled course.
            </p>
          </div>

          <div className="p-5 sm:p-6">
            {courseAttendance.length === 0 ? (
              <p className="text-center text-slate-500 py-8">
                No course attendance records available.
              </p>
            ) : (
              <div className="space-y-7">
                {courseAttendance.map((course) => {
                  const courseTotal = Number(course.total || 0);
                  const coursePresent = Number(course.present || 0);
                  const courseLate = Number(course.late || 0);
                  const courseAbsent = Number(course.absent || 0);

                  const coursePercentage =
                    courseTotal > 0
                      ? ((coursePresent + courseLate) / courseTotal) * 100
                      : 0;

                  return (
                    <div key={course.course_id}>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                        <div>
                          <h3 className="font-semibold text-slate-800">
                            {course.course_name}
                          </h3>
                          <p className="text-sm text-slate-500">
                            {course.course_code}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <p className="text-xl font-bold text-slate-800">
                            {coursePercentage.toFixed(1)}%
                          </p>
                          <p className="text-xs text-slate-500">
                            {coursePresent + courseLate}/{courseTotal} classes
                            attended
                          </p>
                        </div>
                      </div>

                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            coursePercentage >= 75
                              ? "bg-emerald-500"
                              : "bg-amber-500"
                          }`}
                          style={{
                            width: `${Math.min(coursePercentage, 100)}%`,
                          }}
                        />
                      </div>

                      <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          Present: {coursePresent}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-red-500" />
                          Absent: {courseAbsent}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                          Late: {courseLate}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Attendance History */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="p-5 sm:p-6 border-b border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <CalendarDays className="text-violet-600" size={21} />
                  <h2 className="text-lg font-bold text-slate-800">
                    Attendance History
                  </h2>
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  Review your previous class attendance records.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Search course..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-48 pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-violet-500"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-violet-500 bg-white"
                >
                  <option value="All">All Status</option>
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                </select>
              </div>
            </div>
          </div>

          {attendanceHistory.length === 0 ? (
            <div className="py-14 text-center">
              <CalendarDays size={40} className="mx-auto text-slate-300" />
              <h3 className="font-semibold text-slate-700 mt-3">
                No attendance history available
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Attendance history will appear here when the backend API is
                connected.
              </p>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="py-10 text-center text-slate-500">
              No matching attendance records found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Course</th>
                    <th className="px-6 py-4 font-semibold">Class Time</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.map((item, index) => (
                    <tr
                      key={item.attendance_id || index}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                        {item.date
                          ? new Date(item.date).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {item.course_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.course_code}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                        {item.classTime || "—"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                            item.status === "Present"
                              ? "bg-emerald-50 text-emerald-700"
                              : item.status === "Absent"
                                ? "bg-red-50 text-red-700"
                                : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
