"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  BookOpen,
  GraduationCap,
  CalendarDays,
  Search,
  Plus,
  MoreHorizontal,
  Filter,
  X,
} from "lucide-react";

const tabs = [
  "Departments",
  "Programs",
  "Courses",
  "Semesters",
  "Sections",
  "Enrollments",
];

const headings = {
  name: "Name",
  code: "Code",
  office_location: "Office Location",
  created_at: "Created Date",
  department: "Department",
  department_code: "Department Code",
  credit: "Credit",
  description: "Description",
};

export default function AdminAcademic() {
  const [activeTab, setActiveTab] = useState("Departments");
  const [search, setSearch] = useState("");

  // Department states
  const [departments, setDepartments] = useState([]);
  const [totalDepartments, setTotalDepartments] = useState(0);

  // Course states
  const [courses, setCourses] = useState([]);
  const [totalCourses, setTotalCourses] = useState(0);

  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add Department modal state
  const [showAddModal, setShowAddModal] = useState(false);

  // Department form data
  const [departmentData, setDepartmentData] = useState({
    department_name: "",
    department_code: "",
    office_location: "",
  });

  // Load departments and courses when page opens
  useEffect(() => {
    // Fetch all departments
    const fetchDepartments = async () => {
      try {
        setIsLoading(true);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/display-departments`,
          {
            method: "GET",
            credentials: "include",
          },
        );

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch departments.");
        }

        setDepartments(data.allDepartments || []);
        setTotalDepartments((data.allDepartments || []).length);
      } catch (error) {
        console.error("Fetch Departments Error:", error);
        alert(error.message);
      } finally {
        setIsLoading(false);
      }
    };
    // Fetch courses with department details
    const fetchCourses = async () => {
      try {
        setIsLoading(true);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/display-courses`,
          {
            method: "GET",
            credentials: "include",
          },
        );

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch courses.");
        }

        setCourses(data.allCourses || []);
        setTotalCourses(Number(data.totalCourses) || 0);
      } catch (error) {
        console.error("Fetch Courses Error:", error);
        alert(error.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDepartments();
    fetchCourses();
  }, []);

  // Add new department
  const handleAddDepartment = async (e) => {
    e.preventDefault();

    if (
      !departmentData.department_name.trim() ||
      !departmentData.department_code.trim()
    ) {
      alert("Department name and code are required.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_ENDPOINT}/api/departments`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            department_name: departmentData.department_name.trim(),
            department_code: departmentData.department_code
              .trim()
              .toUpperCase(),
            office_location: departmentData.office_location.trim(),
          }),
        },
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to add department.");
      }

      alert(data.message);

      // Reset form
      setDepartmentData({
        department_name: "",
        department_code: "",
        office_location: "",
      });

      // Close modal
      setShowAddModal(false);

      // Fetch updated department list
      await fetchDepartments();
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Current tab data
  const currentData =
    activeTab === "Departments"
      ? departments
      : activeTab === "Courses"
        ? courses
        : [];

  // Table columns for each tab
  const columns = {
    Departments: ["name", "code", "office_location", "created_at"],

    Courses: [
      "name",
      "code",
      "department",
      "department_code",
      "credit",
      "description",
    ],

    Programs: [],
    Semesters: [],
    Sections: [],
    Enrollments: [],
  };

  // Search data
  const filteredData = currentData.filter((item) =>
    Object.values(item).some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(search.toLowerCase()),
    ),
  );

  // Statistics from database
  const stats = [
    {
      label: "Departments",
      value: totalDepartments,
      icon: Building2,
    },
    {
      label: "Programs",
      value: "—",
      icon: GraduationCap,
    },
    {
      label: "Courses",
      value: totalCourses,
      icon: BookOpen,
    },
    {
      label: "Active Semesters",
      value: "—",
      icon: CalendarDays,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f7fc] p-4 md:p-7">
      {/* Page Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Academic Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage departments, programs, courses and academic activities.
          </p>
        </div>

        <button
          onClick={() => {
            if (activeTab === "Departments") {
              setShowAddModal(true);
            } else {
              alert(`${activeTab} API is not connected yet.`);
            }
          }}
          className="role-primary-action flex items-center gap-2 rounded-xl bg-[#6d28d9] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#5b21b6]"
        >
          <Plus size={18} />
          Add{" "}
          {activeTab === "Enrollments" ? "Enrollment" : activeTab.slice(0, -1)}
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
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

                <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-gray-100 px-5 pt-4">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setSearch("");
              }}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition ${
                activeTab === tab
                  ? "border-purple-700 text-purple-700"
                  : "border-transparent text-gray-500 hover:text-purple-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search and Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{activeTab}</h2>

            <p className="text-sm text-gray-500">
              {activeTab === "Departments" || activeTab === "Courses"
                ? `Manage your university ${activeTab.toLowerCase()}.`
                : `${activeTab} data is not connected yet.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
              <Search size={17} className="text-gray-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${activeTab.toLowerCase()}...`}
                className="w-40 text-sm outline-none md:w-52"
              />
            </div>

            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
            >
              <Filter size={16} />
              Filter
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-gray-50">
              <tr>
                {columns[activeTab].map((column) => (
                  <th
                    key={column}
                    className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500"
                  >
                    {headings[column]}
                  </th>
                ))}

                {columns[activeTab].length > 0 && (
                  <th className="px-6 py-4 text-xs font-semibold uppercase text-gray-500">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {/* Loading */}
              {isLoading && (
                <tr>
                  <td
                    colSpan={columns[activeTab].length + 1}
                    className="py-12 text-center text-sm text-gray-500"
                  >
                    Loading {activeTab.toLowerCase()}...
                  </td>
                </tr>
              )}

              {/* Data */}
              {!isLoading &&
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-purple-50/30">
                    {columns[activeTab].map((column) => (
                      <td
                        key={column}
                        className="max-w-xs px-6 py-4 text-sm text-gray-700"
                      >
                        {column === "created_at" ? (
                          item[column] ? (
                            new Date(item[column]).toLocaleDateString()
                          ) : (
                            "—"
                          )
                        ) : column === "credit" ? (
                          (item[column] ?? "—")
                        ) : (
                          <span
                            className={
                              column === "description"
                                ? "block max-w-xs truncate"
                                : ""
                            }
                            title={item[column] ?? ""}
                          >
                            {item[column] ?? "—"}
                          </span>
                        )}
                      </td>
                    ))}

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          alert("Edit functionality will be connected later.")
                        }
                        className="rounded-lg p-2 text-gray-500 hover:bg-purple-100 hover:text-purple-700"
                      >
                        <MoreHorizontal size={20} />
                      </button>
                    </td>
                  </tr>
                ))}

              {/* Empty data */}
              {!isLoading && filteredData.length === 0 && (
                <tr>
                  <td
                    colSpan={Math.max(columns[activeTab].length + 1, 1)}
                    className="py-12 text-center text-sm text-gray-500"
                  >
                    {activeTab === "Departments" || activeTab === "Courses"
                      ? `No ${activeTab.toLowerCase()} found.`
                      : `${activeTab} API is not connected yet.`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-6 py-4 text-sm text-gray-500">
          Showing {filteredData.length} of {currentData.length}{" "}
          {activeTab.toLowerCase()}
        </div>
      </div>

      {/* Add Department Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Add New Department
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter the department information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                disabled={isSubmitting}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAddDepartment} className="space-y-5 p-6">
              {/* Department Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Department Name *
                </label>

                <input
                  type="text"
                  required
                  maxLength={100}
                  value={departmentData.department_name}
                  onChange={(e) =>
                    setDepartmentData({
                      ...departmentData,
                      department_name: e.target.value,
                    })
                  }
                  placeholder="Department Name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              {/* Department Code */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Department Code *
                </label>

                <input
                  type="text"
                  required
                  maxLength={10}
                  value={departmentData.department_code}
                  onChange={(e) =>
                    setDepartmentData({
                      ...departmentData,
                      department_code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="Department Code"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm uppercase outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              {/* Office Location */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Office Location
                </label>

                <input
                  type="text"
                  maxLength={100}
                  value={departmentData.office_location}
                  onChange={(e) =>
                    setDepartmentData({
                      ...departmentData,
                      office_location: e.target.value,
                    })
                  }
                  placeholder="Office Location"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  disabled={isSubmitting}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="role-primary-action flex items-center gap-2 rounded-xl bg-[#6d28d9] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5b21b6] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus size={17} />

                  {isSubmitting ? "Adding..." : "Add Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
