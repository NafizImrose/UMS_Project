"use client";

import { useEffect, useState } from "react";

const API = (
  process.env.NEXT_PUBLIC_API_ENDPOINT || "http://localhost:8000"
).replace(/\/$/, "");

export default function TeacherResults() {
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState("");

  const [students, setStudents] = useState([]);
  const [loadingSections, setLoadingSections] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  // Load assigned sections
  useEffect(() => {
    const controller = new AbortController();

    async function fetchSections() {
      try {
        const response = await fetch(`${API}/teacher-sections`, {
          credentials: "include",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load sections");
        }

        const sectionList = data.sections || [];

        setSections(sectionList);

        if (sectionList.length > 0) {
          setLoadingResults(true);
          setSelectedSection(String(sectionList[0].section_id));
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Failed to load sections");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSections(false);
        }
      }
    }

    fetchSections();

    return () => controller.abort();
  }, []);

  // Load students and existing results
  useEffect(() => {
    if (!selectedSection) return;

    const controller = new AbortController();

    async function fetchResults() {
      try {
        const response = await fetch(
          `${API}/teacher-results/${selectedSection}`,
          {
            credentials: "include",
            signal: controller.signal,
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load results");
        }

        setStudents(
          (data.students || []).map((student) => ({
            ...student,
            marks:
              student.marks === null || student.marks === undefined
                ? ""
                : String(student.marks),
            grade: student.grade || "",
            remarks: student.remarks || "",
          })),
        );

        setError("");
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Failed to load results");
          setStudents([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingResults(false);
        }
      }
    }

    fetchResults();

    return () => controller.abort();
  }, [selectedSection]);

  // Handle section change
  const handleSectionChange = (value) => {
    setStudents([]);
    setLoadingResults(true);
    setError("");
    setMessage("");
    setSelectedSection(value);
  };

  // Update student result
  const handleChange = (enrollmentId, field, value) => {
    setStudents((previous) =>
      previous.map((student) =>
        student.enrollment_id === enrollmentId
          ? { ...student, [field]: value }
          : student,
      ),
    );
  };

  // Save results
  const handleSave = async () => {
    setError("");
    setMessage("");

    const records = students
      .filter(
        (student) =>
          student.marks !== "" &&
          student.marks !== null &&
          student.marks !== undefined,
      )
      .map((student) => ({
        enrollment_id: student.enrollment_id,
        marks: Number(student.marks),
        grade: student.grade.trim(),
        remarks: student.remarks.trim(),
      }));

    if (records.length === 0) {
      setError("Please enter marks for at least one student.");
      return;
    }

    const invalidMarks = records.some(
      (record) =>
        !Number.isFinite(record.marks) ||
        record.marks < 0 ||
        record.marks > 100,
    );

    if (invalidMarks) {
      setError("Marks must be between 0 and 100.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API}/teacher-results`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sectionId: Number(selectedSection),
          records,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save results");
      }

      setMessage(data.message || "Results saved successfully.");

      // Refresh saved results
      const refreshResponse = await fetch(
        `${API}/teacher-results/${selectedSection}`,
        {
          credentials: "include",
        },
      );

      const refreshData = await refreshResponse.json();

      if (!refreshResponse.ok || !refreshData.success) {
        throw new Error(
          refreshData.message || "Results saved, but refresh failed",
        );
      }

      setStudents(
        (refreshData.students || []).map((student) => ({
          ...student,
          marks:
            student.marks === null || student.marks === undefined
              ? ""
              : String(student.marks),
          grade: student.grade || "",
          remarks: student.remarks || "",
        })),
      );
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // Search students
  const filteredStudents = students.filter((student) => {
    const query = search.toLowerCase();

    return (
      String(student.student_name || "")
        .toLowerCase()
        .includes(query) ||
      String(student.student_number || "")
        .toLowerCase()
        .includes(query)
    );
  });

  if (loadingSections) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-gray-500">Loading sections...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Student Results</h1>
        <p className="mt-1 text-sm text-gray-500">
          Add and update student&apos;s marks, grades and remarks.
        </p>
      </div>

      {/* Section and Search */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Select Section
          </label>

          <select
            value={selectedSection}
            onChange={(e) => handleSectionChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            {sections.map((section) => (
              <option key={section.section_id} value={section.section_id}>
                {section.course_code || section.course_name || "Course"} -{" "}
                Section {section.section_id}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Search Student
          </label>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or student ID..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Success */}
      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Results Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4">
          <div>
            <h2 className="font-semibold text-gray-800">Results List</h2>

            <p className="mt-1 text-xs text-gray-500">
              {students.length} students in this section
            </p>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={
              saving ||
              loadingResults ||
              students.length === 0 ||
              !selectedSection
            }
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Results"}
          </button>
        </div>

        {loadingResults ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading students and results...
          </div>
        ) : students.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            {selectedSection
              ? "No students found in this section."
              : "No sections assigned to you."}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No matching students found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Marks / 100</th>
                  <th className="px-4 py-3">Grade</th>
                  <th className="px-4 py-3">Remarks</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredStudents.map((student) => (
                  <tr key={student.enrollment_id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {student.student_name}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {student.student_number}
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={student.marks}
                        onChange={(e) =>
                          handleChange(
                            student.enrollment_id,
                            "marks",
                            e.target.value,
                          )
                        }
                        placeholder="0 - 100"
                        className="w-28 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
                      />
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="text"
                        maxLength={5}
                        value={student.grade}
                        onChange={(e) =>
                          handleChange(
                            student.enrollment_id,
                            "grade",
                            e.target.value,
                          )
                        }
                        placeholder="A+"
                        className="w-20 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
                      />
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="text"
                        maxLength={100}
                        value={student.remarks}
                        onChange={(e) =>
                          handleChange(
                            student.enrollment_id,
                            "remarks",
                            e.target.value,
                          )
                        }
                        placeholder="Optional remarks"
                        className="w-48 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500"
                      />
                    </td>

                    <td className="px-4 py-3">
                      {student.result_id ? (
                        <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
                          Saved
                        </span>
                      ) : (
                        <span className="rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-700">
                          Not saved
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-gray-200 p-4 text-xs text-gray-500">
          Only students with entered marks will be saved. Existing results will
          be updated when you save again.
        </div>
      </div>
    </div>
  );
}
