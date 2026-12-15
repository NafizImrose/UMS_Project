"use client";

import {
  Users,
  GraduationCap,
  BookOpen,
  Building2,
  Wallet,
  UserCheck,
  UserX,
  TrendingUp,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";
import { useState, useEffect } from "react";

// Demo statistics (পরে Backend API থেকে আনবে)

// Demo enrollment data
const enrollmentData = [
  { month: "Jan", value: 35 },
  { month: "Feb", value: 50 },
  { month: "Mar", value: 42 },
  { month: "Apr", value: 65 },
  { month: "May", value: 55 },
  { month: "Jun", value: 80 },
  { month: "Jul", value: 68 },
  { month: "Aug", value: 90 },
  { month: "Sep", value: 72 },
  { month: "Oct", value: 85 },
  { month: "Nov", value: 60 },
  { month: "Dec", value: 95 },
];

// Demo department distribution
const departments = [
  { name: "CSE", students: 850, color: "bg-indigo-500" },
  { name: "EEE", students: 520, color: "bg-violet-500" },
  { name: "BBA", students: 430, color: "bg-blue-500" },
  { name: "English", students: 350, color: "bg-emerald-500" },
  { name: "Others", students: 300, color: "bg-amber-500" },
];

export default function AdminDashboard() {
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalTeachers, setTotalTeachers] = useState(0);
  const [totalDepartments, setTotalDepartments] = useState(0);
  const [totalCourses, setTotalCourses] = useState(0);
  const [totalActiveUsers, setTotalActiveUsers] = useState(0);
  const [totalEnrollments, setTotalEnrollments] = useState(0);
  const [currentSemester, setCurrentSemester] = useState("N/A");

  //   const totalStudents = departments.reduce(
  //     (total, department) => total + department.students,
  //     0,
  //   );
  useEffect(() => {
    const dashboardSummary = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/dashboard-summary`,
          {
            method: "GET",
            credentials: "include",
          },
        );

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message);
        }

        setTotalStudents(data.totalStudents);
        setTotalTeachers(data.totalTeachers);
        setTotalCourses(data.totalCourses);
        setTotalDepartments(data.totalDepartments);
        setTotalActiveUsers(data.totalActive);
        setTotalEnrollments(data.totalEnrollments);
        setCurrentSemester(data.currentSemester);
      } catch (error) {
        console.error("Total Students Error:", error);
      }
    };

    // Call all four functions
    dashboardSummary();
  }, []);

  // Calculate Total Inactive Users
  const totalInactiveUsers = totalStudents - totalActiveUsers;
  const statistics = [
    {
      title: "Total Students",
      value: totalStudents,
      change: "+12.5%",
      icon: Users,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Total Teachers",
      value: totalTeachers,
      change: "+4.2%",
      icon: GraduationCap,
      color: "bg-violet-100 text-violet-600",
    },
    {
      title: "Total Courses",
      value: totalCourses,
      change: "+8.1%",
      icon: BookOpen,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Departments",
      value: totalDepartments,
      change: "+2.0%",
      icon: Building2,
      color: "bg-emerald-100 text-emerald-600",
    },
  ];
  return (
    <div className="space-y-6">
      {/* Page Heading */}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here is what is happening at your university.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-white px-4 py-2.5 text-sm text-gray-600 shadow-sm">
          <CalendarDays size={17} className="text-indigo-600" />
          Academic Overview - 2026
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={23} />
                </div>

                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <TrendingUp size={14} />
                  {item.change}
                </span>
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                {item.title}
              </p>

              <h2 className="mt-1 text-2xl font-bold text-gray-800">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Account Status + Revenue */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Account Status */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-gray-800">Account Status</h2>
          <p className="mt-1 text-sm text-gray-500">
            Overview of registered user accounts
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-emerald-600">
                <UserCheck size={20} />
                <span className="text-sm font-medium">Active</span>
              </div>
              <h3 className="mt-3 text-2xl font-bold text-gray-800">
                {totalActiveUsers}
              </h3>
              <p className="mt-1 text-xs text-gray-500">Active accounts</p>
            </div>

            <div className="rounded-xl bg-red-50 p-4">
              <div className="flex items-center gap-2 text-red-500">
                <UserX size={20} />
                <span className="text-sm font-medium">Inactive</span>
              </div>
              <h3 className="mt-3 text-2xl font-bold text-gray-800">
                {totalInactiveUsers.toLocaleString()}
              </h3>
              <p className="mt-1 text-xs text-gray-500">Inactive accounts</p>
            </div>
          </div>
        </div>

        {/* Revenue Overview */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Revenue Overview
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                University fee collection summary
              </p>
            </div>

            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
              <Wallet size={22} />
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm text-gray-500">Total Collected</p>
            <h2 className="mt-1 text-3xl font-bold text-gray-800">
              ৳ 45,80,000
            </h2>
            <p className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-600">
              <ArrowUpRight size={15} />
              12.5% compared to last semester
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
            <div>
              <p className="text-xs text-gray-500">Collected Fees</p>
              <h3 className="mt-1 text-lg font-bold text-emerald-600">
                ৳ 45.8 L
              </h3>
            </div>
            <div>
              <p className="text-xs text-gray-500">Pending Fees</p>
              <h3 className="mt-1 text-lg font-bold text-amber-600">৳ 8.2 L</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Enrollment Bar Chart */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Enrollment Statistics
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Monthly student enrollment overview
              </p>
            </div>

            <span className="w-fit rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
              Yearly Report
            </span>
          </div>

          <div className="mt-8 flex h-56 items-end justify-between gap-2 border-b border-gray-100 px-1">
            {enrollmentData.map((item) => (
              <div
                key={item.month}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="relative flex h-full w-full items-end justify-center">
                  <div
                    style={{ height: `${item.value}%` }}
                    className="w-full max-w-9 rounded-t-md bg-indigo-500 transition-all duration-300 group-hover:bg-violet-500"
                    title={`${item.value}%`}
                  />
                </div>

                <span className="pb-2 text-[10px] text-gray-500 sm:text-xs">
                  {item.month}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Department Pie Chart */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-gray-800">
            Student Distribution
          </h2>
          <p className="mt-1 text-sm text-gray-500">Students by department</p>

          <div className="mt-6 flex justify-center">
            <div
              className="relative flex h-44 w-44 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(
                  #6366f1 0% 34.69%,
                  #8b5cf6 34.69% 55.92%,
                  #3b82f6 55.92% 73.47%,
                  #10b981 73.47% 87.76%,
                  #f59e0b 87.76% 100%
                )`,
              }}
            >
              <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                <span className="text-2xl font-bold text-gray-800">
                  {totalInactiveUsers.toLocaleString()}
                </span>
                <span className="text-xs text-gray-500">Students</span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {departments.map((department) => (
              <div
                key={department.name}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-sm ${department.color}`} />
                  <span className="text-gray-600">{department.name}</span>
                </div>

                <span className="font-semibold text-gray-800">
                  {department.students}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Quick Summary</h2>
            <p className="mt-1 text-sm text-gray-500">
              Current university overview
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-indigo-50 p-4">
            <p className="text-sm text-indigo-600">Total Enrollments</p>
            <h3 className="mt-2 text-2xl font-bold text-gray-800">
              {totalEnrollments}
            </h3>
          </div>

          <div className="rounded-xl bg-violet-50 p-4">
            <p className="text-sm text-violet-600">Active Semester</p>
            <h3 className="mt-2 text-lg font-bold text-gray-800">
              {currentSemester}
            </h3>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-sm text-emerald-600">Available Courses</p>
            <h3 className="mt-2 text-2xl font-bold text-gray-800">
              {totalCourses}
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
}
