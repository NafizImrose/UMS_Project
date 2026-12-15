"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  CalendarDays,
  ClipboardList,
  Bell,
  Search,
  ArrowUpRight,
  Clock,
  MapPin,
  ChevronRight,
  Award,
  TrendingUp,
  Megaphone,
} from "lucide-react";

const schedule = [
  {
    time: "09:00 AM",
    course: "Database Management",
    code: "CSE 301",
    room: "Room 502",
    color: "bg-purple-100 text-purple-700",
  },
  {
    time: "11:00 AM",
    course: "Data Structures",
    code: "CSE 303",
    room: "Room 304",
    color: "bg-blue-100 text-blue-700",
  },
  {
    time: "02:00 PM",
    course: "Engineering Mathematics",
    code: "MAT 201",
    room: "Room 201",
    color: "bg-emerald-100 text-emerald-700",
  },
];

const results = [
  { course: "Database Management", code: "CSE 301", grade: "A", point: "3.75" },
  { course: "Data Structures", code: "CSE 303", grade: "A-", point: "3.50" },
  { course: "Mathematics", code: "MAT 201", grade: "B+", point: "3.25" },
];

export default function StudentDashboard() {
  const [search, setSearch] = useState("");
  const [courseCount, setCourseCount] = useState(0);
  const [department, setDepartment] = useState("");
  const [studentName, setStudentName] = useState("");
  const [attendance, setAttendance] = useState(0);
  const [semester, setSemester] = useState("");

  const [courses, setCourses] = useState([]);

  useEffect(() => {
    try {
      const fetchDashboard = async () => {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/student-dashboard`,
          {
            method: "GET",
            credentials: "include",
          },
        );

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "failed to load data");
        }
        //
        setCourseCount(data.courseCount);
        setDepartment(data.departmentCode);
        setCourses(data.allCourse);
        setStudentName(data.studentName);
        setAttendance(data.attendance);
        setSemester(data.semester);
      };
      fetchDashboard();
    } catch (error) {
      console.error(error);
    }
  });

  return (
    <div className="min-h-screen bg-[#f8f7fc] text-gray-800">
      {/* Top Navbar */}
      <header className="sticky top-16 z-20 flex h-16 items-center justify-between border-b border-gray-100 bg-white/90 px-4 backdrop-blur-md md:px-8">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Dashboard</h2>
          <p className="hidden text-xs text-gray-400 sm:block">
            Southeast University
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 md:flex">
            <Search size={17} className="text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-36 text-sm outline-none"
            />
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <div className="p-4 md:p-8">
        {/* Welcome Banner */}
        <section className="relative mb-7 overflow-hidden rounded-2xl bg-gradient-to-r from-purple-800 to-purple-600 p-6 text-white md:p-8">
          <div className="relative z-10 max-w-xl">
            <p className="mb-2 text-sm text-purple-200">
              Tuesday, December 09, 2026
            </p>

            <h1 className="text-2xl font-bold md:text-3xl">
              Welcome back, {studentName}! 👋
            </h1>

            <p className="mt-3 text-sm leading-6 text-purple-100">
              Keep learning, stay organized, and track your academic progress
              from your student dashboard.
            </p>
          </div>

          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-24 right-32 h-52 w-52 rounded-full bg-white/5" />

          <GraduationCap
            size={150}
            className="absolute bottom-4 right-8 hidden text-white/10 md:block"
          />
        </section>

        {/* Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Enrolled Courses",
              value: courseCount,
              icon: BookOpen,
              color: "bg-purple-100 text-purple-700",
              note: "Current semester",
            },
            {
              label: "My Department",
              value: department,
              icon: GraduationCap,
              color: "bg-blue-100 text-blue-700",
              note: "",
            },
            {
              label: "Current Semester",
              value: semester,
              icon: Award,
              color: "bg-emerald-100 text-emerald-700",
              note: "",
            },
            {
              label: "Avarage Present",
              value: `${attendance}%`,
              icon: TrendingUp,
              color: "bg-orange-100 text-orange-700",
              note: "This semester",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <h2 className="mt-2 text-2xl font-bold text-gray-800">
                      {stat.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-gray-400">{stat.note}</p>
              </div>
            );
          })}
        </section>

        {/* Courses and Schedule */}
        <section className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* My Courses */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2 md:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-800">My Courses</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Your current semester courses
                </p>
              </div>

              <button className="flex items-center gap-1 text-sm font-semibold text-purple-700 hover:text-purple-900">
                View All <ArrowUpRight size={16} />
              </button>
            </div>

            <div className="space-y-5">
              {courses.map((course) => (
                <div
                  key={course.course_id}
                  className="rounded-xl border border-gray-100 p-4 transition hover:border-purple-200 hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-purple-700">
                        {course.course_code}
                      </span>

                      <h3 className="mt-1 font-semibold text-gray-800">
                        {course.course_name}
                      </h3>

                      <p className="mt-1 text-xs text-gray-400">
                        Instructor: {course.instructor_name}
                      </p>
                    </div>

                    <span className="rounded-lg bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-600">
                      Credit: {course.credit}
                    </span>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={"h-full rounded-full bg-green-700"}
                      style={{ width: `${course.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Schedule */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-6 h-fit">
              <h2 className="text-lg font-bold text-gray-800">
                Class Schedule
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Your upcoming classes
              </p>
            </div>

            <div className="space-y-5">
              {courses.map((item, index) => (
                <div key={item.course_id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="h-2.5 w-2.5 rounded-full bg-purple-600" />
                    {index !== schedule.length - 1 && (
                      <div className="mt-2 h-14 w-px bg-gray-200" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-purple-700">
                      {item.schedule}
                    </p>

                    <h3 className="mt-1 text-sm font-semibold text-gray-800">
                      {item.course_name}
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      {item.course_code}
                    </p>

                    <span
                      className={`mt-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs ${item.color}`}
                    >
                      <MapPin size={12} />
                      {item.room}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-purple-200 py-2.5 text-sm font-semibold text-purple-700 hover:bg-purple-50">
              Full Schedule <ChevronRight size={16} />
            </button>
          </div>
        </section>

        {/* Results and Announcements */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Recent Results */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2 md:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  Recent Results
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  Your latest academic performance
                </p>
              </div>

              <button className="text-sm font-semibold text-purple-700">
                View All
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[450px] text-left">
                <thead>
                  <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">
                    <th className="pb-3 font-semibold">Course</th>
                    <th className="pb-3 font-semibold">Code</th>
                    <th className="pb-3 text-center font-semibold">Grade</th>
                    <th className="pb-3 text-right font-semibold">Marks</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-50">
                  {courses.map((result) => (
                    <tr key={result.course_id}>
                      <td className="py-4 text-sm font-medium text-gray-700">
                        {result.course_name}
                      </td>
                      <td className="py-4 text-xs text-gray-400">
                        {result.course_code}
                      </td>
                      <td className="py-4 text-center">
                        <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                          {result.grade}
                        </span>
                      </td>
                      <td className="py-4 text-right text-sm font-semibold text-gray-700">
                        {result.marks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Announcements */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 flex items-center gap-2">
              <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
                <Megaphone size={19} />
              </div>

              <h2 className="text-lg font-bold text-gray-800">Announcements</h2>
            </div>

            <div className="space-y-5">
              <div>
                <span className="text-xs font-semibold text-purple-700">
                  Academic Notice
                </span>

                <h3 className="mt-1 text-sm font-semibold text-gray-800">
                  Midterm Examination Schedule
                </h3>

                <p className="mt-1 text-xs leading-5 text-gray-400">
                  The midterm examination schedule will be published soon.
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  <Clock size={12} className="mr-1 inline" />
                  December 08, 2026
                </p>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <span className="text-xs font-semibold text-blue-700">
                  General Notice
                </span>

                <h3 className="mt-1 text-sm font-semibold text-gray-800">
                  Course Registration
                </h3>

                <p className="mt-1 text-xs leading-5 text-gray-400">
                  Please check your course registration information.
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  <Clock size={12} className="mr-1 inline" />
                  December 05, 2026
                </p>
              </div>
            </div>

            <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50">
              All Announcements <ChevronRight size={16} />
            </button>
          </div>
        </section>

        <footer className="py-7 text-center text-xs text-gray-400">
          © 2026 SEUportal. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
