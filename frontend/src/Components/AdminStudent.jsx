"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Eye,
  Pencil,
  Filter,
  Mail,
  X,
  EyeOff,
  KeyRound,
  ShieldCheck,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_ENDPOINT;

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Existing student account activation states
  const [showActivateModal, setShowActivateModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [activationPassword, setActivationPassword] = useState("");
  const [showActivationPassword, setShowActivationPassword] = useState(false);
  const [isActivating, setIsActivating] = useState(false);

  const [isLoading, setIsLoading] = useState(true);

  // Fetch students and departments

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setIsLoading(true);

        const res = await fetch(`${API}/display-students`, {
          method: "GET",
          credentials: "include",
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch students.");
        }

        const departmentList = data.allDepartments || [];
        setDepartments(departmentList);

        const formattedStudents = (data.allStudents || []).map((student) => {
          const department = departmentList.find(
            (dept) => Number(dept.id) === Number(student.department),
          );

          return {
            ...student,
            department: department ? department.code : "Unknown",
            hasAccount:
              Number(student.hasAccount) === 1 || student.hasAccount === true,
          };
        });

        setStudents(formattedStudents);
      } catch (error) {
        console.error("Student Fetch Error:", error);
        alert(error.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStudents();
  }, []);

  // Student statistics
  const totalStudents = students.length;

  const activeStudents = students.filter(
    (student) => student.status === "Active",
  ).length;

  const inactiveStudents = students.filter(
    (student) => student.status === "Inactive",
  ).length;

  // Filter students
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      String(student.name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      String(student.studentId || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      String(student.email || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesDepartment =
      departmentFilter === "All" || student.department === departmentFilter;

    const matchesStatus =
      statusFilter === "All" || student.status === statusFilter;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // Add new student
  const handleAddStudent = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const student_number = formData.get("studentId")?.trim();
    const student_name = formData.get("name")?.trim();
    const email = formData.get("email")?.trim();
    const password = formData.get("password");
    const department_id = Number(formData.get("department"));
    const semester = formData.get("semester");

    if (
      !student_number ||
      !student_name ||
      !email ||
      !password ||
      !semester ||
      !Number.isInteger(department_id) ||
      department_id <= 0
    ) {
      alert("All input fields should be filled correctly!");
      return;
    }

    if (password.trim().length < 8) {
      alert("Temporary password must be at least 8 characters.");
      return;
    }

    const selectedDepartment = departments.find(
      (department) => Number(department.id) === department_id,
    );

    if (!selectedDepartment) {
      alert("Please select a valid department.");
      return;
    }

    setIsSubmitting(true);

    try {
      // STEP 1: Create student academic record
      const studentResponse = await fetch(`${API}/api/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          student_number,
          student_name,
          email,
          department_id,
          admission_year: new Date().getFullYear(),
        }),
      });

      const studentData = await studentResponse.json();

      if (!studentResponse.ok || !studentData.success) {
        throw new Error(studentData.message || "Student creation failed.");
      }

      const newStudentId =
        studentData.student?.student_id ?? studentData.student_id;

      if (!newStudentId) {
        throw new Error(
          "Student record created, but student ID was not returned.",
        );
      }

      // STEP 2: Create student login account
      const accountResponse = await fetch(
        `${API}/api/auth/create-student-account`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            student_id: newStudentId,
            password,
          }),
        },
      );

      const accountData = await accountResponse.json();

      if (!accountResponse.ok || !accountData.success) {
        throw new Error(
          `Student record created, but account creation failed: ${
            accountData.message || "Unknown error"
          }`,
        );
      }

      // Refresh from database so the account status stays accurate
      await fetchStudents();

      form.reset();
      setShowPassword(false);
      setShowAddModal(false);

      alert("Student and login account created successfully!");
    } catch (error) {
      console.error("Add Student Error:", error);
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open account activation modal
  const openActivateModal = (student) => {
    setSelectedStudent(student);
    setActivationPassword("");
    setShowActivationPassword(false);
    setShowActivateModal(true);
  };

  // Activate account for an existing student
  const handleActivateStudent = async (event) => {
    event.preventDefault();

    if (!selectedStudent) return;

    if (activationPassword.trim().length < 8) {
      alert("Temporary password must be at least 8 characters.");
      return;
    }

    setIsActivating(true);

    try {
      const response = await fetch(`${API}/api/auth/create-student-account`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          student_id: selectedStudent.id,
          password: activationPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to activate student account.");
      }

      // Update account status immediately
      setStudents((previousStudents) =>
        previousStudents.map((student) =>
          Number(student.id) === Number(selectedStudent.id)
            ? { ...student, hasAccount: true }
            : student,
        ),
      );

      setShowActivateModal(false);
      setSelectedStudent(null);
      setActivationPassword("");

      alert("Student login account activated successfully!");
    } catch (error) {
      console.error("Student Account Activation Error:", error);
      alert(error.message);
    } finally {
      setIsActivating(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Student Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage student records and academic information.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-purple-700"
        >
          <Plus size={19} />
          Add Student
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Students
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-800">
                {totalStudents.toLocaleString()}
              </h2>
            </div>
            <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
              <Users size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Active Students
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-800">
                {activeStudents.toLocaleString()}
              </h2>
            </div>
            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <UserCheck size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Inactive Students
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-800">
                {inactiveStudents.toLocaleString()}
              </h2>
            </div>
            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <UserX size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* Student Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-800">All Students</h2>
              <p className="mt-1 text-sm text-gray-500">
                View and manage all registered students.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search student..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Filter size={17} />
              Filters:
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 outline-none focus:border-purple-500"
            >
              <option value="All">All Departments</option>
              {departments.map((department) => (
                <option key={department.id} value={department.code}>
                  {department.code}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 outline-none focus:border-purple-500"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Student</th>
                <th className="px-6 py-4 font-semibold">Student ID</th>
                <th className="px-6 py-4 font-semibold">Department</th>
                <th className="px-6 py-4 font-semibold">Admission Year</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Account</th>
                <th className="px-6 py-4 text-center font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-14 text-center text-sm text-gray-500"
                  >
                    Loading students...
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="transition hover:bg-purple-50/40"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-700">
                          {student.name?.charAt(0) || "S"}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            {student.name}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                            <Mail size={12} />
                            {student.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-gray-600">
                      {student.studentId}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700">
                        {student.department}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {student.admission_year}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          student.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>

                    {/* Account Status */}
                    <td className="px-6 py-4">
                      {student.hasAccount ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
                          <ShieldCheck size={14} />
                          Created
                        </span>
                      ) : (
                        <span className="rounded-full bg-orange-100 px-3 py-1.5 text-xs font-semibold text-orange-700">
                          Not Created
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {!student.hasAccount && student.status === "Active" && (
                          <button
                            title="Activate Student Account"
                            onClick={() => openActivateModal(student)}
                            className="flex items-center gap-1 rounded-lg bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 transition hover:bg-purple-100"
                          >
                            <KeyRound size={15} />
                            Activate
                          </button>
                        )}

                        <button
                          title="View Student"
                          onClick={() =>
                            alert(
                              `Student: ${student.name}\nID: ${student.studentId}\nEmail: ${student.email}`,
                            )
                          }
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit Student"
                          onClick={() =>
                            alert("Edit Student UI will be added next.")
                          }
                          className="rounded-lg p-2 text-purple-600 transition hover:bg-purple-50"
                        >
                          <Pencil size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {!isLoading && filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-14 text-center">
                    <div className="flex flex-col items-center">
                      <Users size={35} className="text-gray-300" />
                      <p className="mt-3 font-semibold text-gray-600">
                        No students found
                      </p>
                      <p className="mt-1 text-sm text-gray-400">
                        Try changing your search or filters.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-gray-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Showing {filteredStudents.length} of {totalStudents} students
          </p>
          <p className="text-xs text-gray-400">SEUportal Student Management</p>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Add New Student
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the student academic information.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  setShowPassword(false);
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Student ID
                </label>
                <input
                  name="studentId"
                  required
                  placeholder="e.g. SEU2024007"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Student Name
                </label>
                <input
                  name="name"
                  required
                  placeholder="Enter student name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="student@example.com"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Temporary Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Set temporary password"
                    minLength={8}
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-500"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Minimum 8 characters. The backend hashes this password.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Department
                  </label>
                  <select
                    name="department"
                    required
                    defaultValue=""
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-purple-500"
                  >
                    <option value="" disabled>
                      Select Department
                    </option>
                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.code} - {department.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Semester
                  </label>
                  <select
                    name="semester"
                    required
                    defaultValue=""
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-purple-500"
                  >
                    <option value="" disabled>
                      Select Semester
                    </option>
                    <option value="1st Semester">1st Semester</option>
                    <option value="2nd Semester">2nd Semester</option>
                    <option value="3rd Semester">3rd Semester</option>
                    <option value="4th Semester">4th Semester</option>
                    <option value="5th Semester">5th Semester</option>
                    <option value="6th Semester">6th Semester</option>
                    <option value="7th Semester">7th Semester</option>
                    <option value="8th Semester">8th Semester</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setShowAddModal(false);
                    setShowPassword(false);
                  }}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Creating..." : "Add Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Activate Existing Student Account Modal */}
      {showActivateModal && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Activate Student Account
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Create a login account for an existing student.
                </p>
              </div>
              <button
                type="button"
                disabled={isActivating}
                onClick={() => setShowActivateModal(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-5 rounded-xl bg-purple-50 p-4">
              <p className="text-sm font-semibold text-gray-800">
                {selectedStudent.name}
              </p>
              <p className="mt-1 text-xs text-gray-600">
                {selectedStudent.studentId} · {selectedStudent.email}
              </p>
            </div>

            <form onSubmit={handleActivateStudent} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Temporary Password
                </label>
                <div className="relative">
                  <input
                    type={showActivationPassword ? "text" : "password"}
                    value={activationPassword}
                    onChange={(e) => setActivationPassword(e.target.value)}
                    minLength={8}
                    required
                    placeholder="Enter temporary password"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 text-sm outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowActivationPassword(!showActivationPassword)
                    }
                    className="absolute right-3 top-3 text-gray-500"
                  >
                    {showActivationPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Minimum 8 characters. The password will be securely hashed.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isActivating}
                  onClick={() => setShowActivateModal(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isActivating}
                  className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isActivating ? "Activating..." : "Activate Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
