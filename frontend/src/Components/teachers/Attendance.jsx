"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ClipboardCheck,
  CalendarDays,
  Users,
  Save,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_ENDPOINT || "http://localhost:8000"
).replace(/\/$/, "");

const attendanceOptions = ["Present", "Absent", "Late", "Excused"];

// External store subscription.
// Today's date is read only after hydration.
function subscribe() {
  return () => {};
}

function getTodayDate() {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}

function getServerDate() {
  return "";
}

export default function TeacherAttendance() {
  // Hydration-safe today's date.
  const todayDate = useSyncExternalStore(
    subscribe,
    getTodayDate,
    getServerDate,
  );

  // User-selected date overrides today's date.
  const [selectedDate, setSelectedDate] = useState("");
  const date = selectedDate || todayDate;

  const [section, setSection] = useState("");

  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});

  const [loadingSections, setLoadingSections] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [sectionError, setSectionError] = useState("");
  const [saved, setSaved] = useState(false);

  // Track latest student request to prevent stale responses.
  const [requestVersion, setRequestVersion] = useState(0);

  // Load teacher's assigned sections.
  useEffect(() => {
    const controller = new AbortController();

    const loadSections = async () => {
      try {
        const response = await fetch(`${API}/teacher-sections`, {
          credentials: "include",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load sections");
        }

        setSections(data.sections || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setSectionError(err.message || "Failed to load sections");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSections(false);
        }
      }
    };

    loadSections();

    return () => controller.abort();
  }, []);

  // Load students and previously saved attendance.
  const loadStudents = async (sectionId, selectedDate) => {
    if (!sectionId || !selectedDate) return;

    const currentVersion = requestVersion + 1;
    setRequestVersion(currentVersion);

    try {
      setLoadingStudents(true);
      setError("");
      setSaved(false);
      setStudents([]);
      setAttendance({});

      const response = await fetch(
        `${API}/teacher-attendance/${sectionId}?date=${encodeURIComponent(
          selectedDate,
        )}`,
        {
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load students");
      }

      if (currentVersion !== requestVersion + 1) return;

      const studentList = data.students || [];

      setStudents(studentList);

      const existingAttendance = {};

      studentList.forEach((student) => {
        if (student.attendance_status) {
          existingAttendance[student.student_id] = student.attendance_status;
        }
      });

      setAttendance(existingAttendance);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoadingStudents(false);
    }
  };

  // Section selection.
  const handleSectionChange = (value) => {
    setSection(value);
    setStudents([]);
    setAttendance({});
    setSaved(false);
    setError("");

    if (value && date) {
      loadStudents(value, date);
    } else {
      setLoadingStudents(false);
    }
  };

  // Date selection.
  const handleDateChange = (value) => {
    setSelectedDate(value);
    setSaved(false);
    setError("");

    if (section && value) {
      loadStudents(section, value);
    } else {
      setStudents([]);
      setAttendance({});
      setLoadingStudents(false);
    }
  };

  // Update individual attendance.
  const updateAttendance = (studentId, status) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: status,
    }));

    setSaved(false);
  };

  // Mark all students present.
  const markAllPresent = () => {
    const updated = {};

    students.forEach((student) => {
      updated[student.student_id] = "Present";
    });

    setAttendance(updated);
    setSaved(false);
    setError("");
  };

  // Save attendance to database.
  const saveAttendance = async () => {
    if (!section || !date || students.length === 0) {
      setError("Please select a section and date.");
      return;
    }

    const hasUnmarkedStudent = students.some(
      (student) => !attendance[student.student_id],
    );

    if (hasUnmarkedStudent) {
      setError("Please select attendance status for every student.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSaved(false);

      const records = students.map((student) => ({
        enrollment_id: student.enrollment_id,
        status: attendance[student.student_id],
      }));

      const response = await fetch(`${API}/teacher-attendance`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sectionId: Number(section),
          attendanceDate: date,
          records,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save attendance");
      }

      setSaved(true);
    } catch (err) {
      setError(err.message || "Failed to save attendance");
    } finally {
      setSaving(false);
    }
  };

  // Attendance statistics.
  const presentCount = students.filter(
    (student) => attendance[student.student_id] === "Present",
  ).length;

  const absentCount = students.filter(
    (student) => attendance[student.student_id] === "Absent",
  ).length;

  const markedCount = students.filter(
    (student) => attendance[student.student_id],
  ).length;

  return (
    <div className="min-h-screen bg-[#F7F7FD] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-7">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
          <ClipboardCheck size={17} />
          Teacher Portal
        </div>

        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Student Attendance
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Take and manage attendance for your assigned sections.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Students</p>
            <Users className="text-indigo-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            {loadingStudents ? "--" : students.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Present</p>
            <CheckCircle2 className="text-green-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            {presentCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Absent</p>
            <ClipboardCheck className="text-red-600" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-gray-900">
            {absentCount}
          </h2>
        </div>
      </div>

      {/* Attendance Form */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-5 font-bold text-gray-900">Take Attendance</h2>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Section Selection */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Select Section
            </label>

            <select
              value={section}
              onChange={(e) => handleSectionChange(e.target.value)}
              disabled={loadingSections}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-50"
            >
              <option value="">
                {loadingSections ? "Loading sections..." : "Choose a section"}
              </option>

              {sections.map((item) => (
                <option key={item.section_id} value={item.section_id}>
                  {item.course_code} - Section {item.section_id}
                </option>
              ))}
            </select>

            {sectionError && (
              <p className="mt-2 text-xs text-red-600">{sectionError}</p>
            )}
          </div>

          {/* Date Selection */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Attendance Date
            </label>

            <div className="relative">
              <CalendarDays
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />

              <input
                type="date"
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>
        </div>

        {/* Student List Header */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold text-gray-800">Student List</h3>

            <p className="mt-1 text-xs text-gray-500">
              Select an attendance status for each student.
            </p>
          </div>

          <button
            type="button"
            onClick={markAllPresent}
            disabled={!section || students.length === 0 || loadingStudents}
            className="rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Mark All Present
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Student Table */}
        {!section ? (
          <div className="rounded-xl bg-gray-50 px-4 py-12 text-center text-sm text-gray-500">
            Please select a section to view its students.
          </div>
        ) : loadingStudents ? (
          <div className="flex min-h-64 items-center justify-center text-sm text-gray-500">
            <RefreshCw size={18} className="mr-2 animate-spin" />
            Loading students...
          </div>
        ) : students.length === 0 ? (
          <div className="rounded-xl bg-gray-50 px-4 py-12 text-center">
            <Users className="mx-auto mb-3 text-indigo-400" size={30} />

            <h3 className="font-semibold text-gray-800">
              No students available
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              No enrolled students were found in this section.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-indigo-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Attendance Status</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr
                    key={student.student_id}
                    className="border-b border-gray-100"
                  >
                    <td className="px-4 py-4 font-medium text-gray-700">
                      {student.student_number}
                    </td>

                    <td className="px-4 py-4 text-gray-800">
                      {student.student_name}
                    </td>

                    <td className="px-4 py-4">
                      <select
                        value={attendance[student.student_id] || ""}
                        onChange={(e) =>
                          updateAttendance(student.student_id, e.target.value)
                        }
                        className="rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-indigo-500"
                      >
                        <option value="">Choose status</option>

                        {attendanceOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-500">
            {markedCount} of {students.length} students marked
          </p>

          <button
            type="button"
            onClick={saveAttendance}
            disabled={
              !section ||
              !date ||
              loadingStudents ||
              saving ||
              students.length === 0 ||
              students.some((student) => !attendance[student.student_id])
            }
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {saving ? "Saving..." : "Save Attendance"}
          </button>
        </div>

        {/* Success Message */}
        {saved && (
          <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle2 size={16} className="mr-2 inline" />
            Attendance saved successfully!
          </p>
        )}
      </div>
    </div>
  );
}
