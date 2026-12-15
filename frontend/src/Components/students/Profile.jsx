"use client";

import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  BookOpen,
  CalendarDays,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Pencil,
  Save,
  X,
  Camera,
  KeyRound,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function StudentProfile() {
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Profile loading and error states
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  // Profile information from database
  const [profile, setProfile] = useState({
    name: "",
    studentId: "",
    email: "",
    phone: "",
    department: "",
    program: "",
    semester: "",
    admissionYear: "",
    address: "",
    status: "",
  });

  // [NEW] Store original profile for cancel operation
  const [originalProfile, setOriginalProfile] = useState(null);

  // Password states
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordLoading, setPasswordLoading] = useState(false);

  // =====================================
  // Fetch Student Profile
  // =====================================

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setProfileError("");

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/student-profile`,
          {
            method: "GET",
            credentials: "include",
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load profile.");
        }

        const student = data.profile;

        const profileData = {
          name: student.name || "",
          studentId: student.studentNumber || student.studentId || "",
          email: student.email || "",
          phone: student.phone || "",
          department: student.department || "",
          program: student.program || "",
          semester: student.semester || "Not available",
          admissionYear: student.admissionYear || "",
          address: student.address || "",
          status: student.status || "Unknown",
        };

        setProfile(profileData);
        setOriginalProfile(profileData);
      } catch (error) {
        setProfileError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // =====================================
  // Handle Profile Input
  // =====================================

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================
  // Handle Profile Cancel
  // =====================================

  const handleCancelProfile = () => {
    if (originalProfile) {
      setProfile(originalProfile);
    }

    setIsEditing(false);
  };

  // =====================================
  // Handle Password Input
  // [UPDATED] Separate input handler
  // =====================================

  const handlePasswordInput = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================
  // Handle Change Password API
  // =====================================

  const handleChangePassword = async (e) => {
    e.preventDefault();

    const { currentPassword, newPassword, confirmPassword } = passwordData;

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert("Please fill in all fields.");
      return;
    }

    if (newPassword.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      alert("New password must be different from current password.");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_ENDPOINT}/change-password`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Password update failed.");
      }

      alert("Password changed successfully!");

      // Clear password fields
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch (error) {
      alert(error.message || "Something went wrong.");
    } finally {
      setPasswordLoading(false);
    }
  };

  // =====================================
  // Save Profile
  // Profile update API not connected yet
  // =====================================

  const handleSaveProfile = (e) => {
    e.preventDefault();

    alert("Profile update API is not connected yet.");
  };

  // =====================================
  // Password Input Component
  // =====================================

  const passwordInput = (
    label,
    name,
    value,
    visible,
    setVisible,
    placeholder,
  ) => (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>

      <div className="relative">
        <Lock
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type={visible ? "text" : "password"}
          name={name}
          value={value}
          onChange={handlePasswordInput}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-purple-400 focus:bg-white"
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-purple-600"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  // =====================================
  // Loading Screen
  // =====================================

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f7fc]">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-purple-600" />

          <p className="mt-3 text-sm font-medium text-gray-500">
            Loading student profile...
          </p>
        </div>
      </div>
    );
  }

  // =====================================
  // Error Screen
  // =====================================

  if (profileError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f7fc] p-5">
        <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />

          <h2 className="mt-4 text-lg font-bold text-gray-800">
            Unable to Load Profile
          </h2>

          <p className="mt-2 text-sm text-gray-500">{profileError}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // =====================================
  // Main UI
  // =====================================

  return (
    <main className="min-h-screen bg-[#f8f7fc] p-5 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Page Heading */}

        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-purple-600">
            Student Portal / Profile
          </p>

          <h1 className="text-2xl font-bold text-gray-800 md:text-3xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your personal information and account security.
          </p>
        </div>

        {/* Profile Header Card */}

        <section className="mb-7 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="h-32 bg-gradient-to-r from-indigo-600 to-violet-600" />

          <div className="px-6 pb-6">
            <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-purple-100 text-purple-700 shadow-sm">
                  <UserRound size={42} />

                  <button
                    type="button"
                    className="absolute -right-2 -bottom-2 rounded-full border-2 border-white bg-purple-600 p-2 text-white"
                    title="Change profile picture"
                  >
                    <Camera size={14} />
                  </button>
                </div>

                <div className="pb-1">
                  <h2 className="text-3xl mt-3 font-bold text-green-400">
                    {profile.name}
                  </h2>

                  <p className="mt-1 font-bold text-sm text-green-600">
                    {profile.studentId}
                  </p>

                  <span className="mt-2 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    {profile.status} Student
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("profile");

                  if (isEditing) {
                    handleCancelProfile();
                  } else {
                    setOriginalProfile(profile);
                    setIsEditing(true);
                  }
                }}
                className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
              >
                {isEditing ? <X size={17} /> : <Pencil size={17} />}

                {isEditing ? "Cancel Editing" : "Edit Profile"}
              </button>
            </div>
          </div>
        </section>

        {/* Tabs */}

        <div className="mb-6 flex flex-wrap gap-2 border-b border-gray-200">
          {/* Personal Information Tab */}

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "profile"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-gray-500 hover:text-purple-600"
            }`}
          >
            <UserRound size={17} />
            Personal Information
          </button>

          {/* Academic Information Tab */}

          <button
            type="button"
            onClick={() => {
              setActiveTab("academic");
              setIsEditing(false);
            }}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "academic"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-gray-500 hover:text-purple-600"
            }`}
          >
            <GraduationCap size={17} />
            Academic Information
          </button>

          {/* Change Password Tab */}

          <button
            type="button"
            onClick={() => {
              setActiveTab("password");
              setIsEditing(false);
            }}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "password"
                ? "border-purple-600 text-purple-700"
                : "border-transparent text-gray-500 hover:text-purple-600"
            }`}
          >
            <ShieldCheck size={17} />
            Change Password
          </button>
        </div>

        {/* ================================= */}
        {/* Personal Information */}
        {/* ================================= */}

        {activeTab === "profile" && (
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-800">
                Personal Information
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Your basic personal and contact details.
              </p>
            </div>

            <form onSubmit={handleSaveProfile}>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Full Name */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Full Name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      name="name"
                      value={profile.name}
                      disabled
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-500"
                    />
                  </div>
                </div>

                {/* Student ID */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Student ID
                  </label>

                  <div className="relative">
                    <GraduationCap
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      value={profile.studentId}
                      disabled
                      className="w-full rounded-xl border border-gray-200 bg-gray-100 py-3 pl-11 pr-4 text-sm text-gray-500"
                    />
                  </div>
                </div>

                {/* Email */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="email"
                      name="email"
                      value={profile.email}
                      disabled
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-500"
                    />
                  </div>
                </div>

                {/* Phone */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Phone Number
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      name="phone"
                      value={profile.phone}
                      onChange={handleProfileChange}
                      disabled={!isEditing}
                      placeholder="Not available"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none disabled:cursor-not-allowed disabled:text-gray-500 focus:border-purple-400 focus:bg-white"
                    />
                  </div>
                </div>

                {/* Address */}

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Address
                  </label>

                  <div className="relative">
                    <MapPin
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      name="address"
                      value={profile.address}
                      onChange={handleProfileChange}
                      disabled={!isEditing}
                      placeholder="Not available"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none disabled:cursor-not-allowed disabled:text-gray-500 focus:border-purple-400 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="mt-7 flex justify-end gap-3 border-t border-gray-100 pt-5">
                  <button
                    type="button"
                    onClick={handleCancelProfile}
                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-700"
                  >
                    <Save size={17} />
                    Save Changes
                  </button>
                </div>
              )}
            </form>
          </section>
        )}

        {/* ================================= */}
        {/* Academic Information */}
        {/* ================================= */}

        {activeTab === "academic" && (
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-800">
                Academic Information
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Your university enrollment information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {[
                {
                  label: "Student ID",
                  value: profile.studentId,
                  icon: GraduationCap,
                },
                {
                  label: "Department",
                  value: profile.department,
                  icon: BookOpen,
                },
                {
                  label: "Program",
                  value: profile.program,
                  icon: GraduationCap,
                },
                {
                  label: "Current Semester",
                  value: profile.semester,
                  icon: CalendarDays,
                },
                {
                  label: "Admission Year",
                  value: profile.admissionYear || "Not available",
                  icon: CalendarDays,
                },
                {
                  label: "Student Status",
                  value: profile.status,
                  icon: ShieldCheck,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-4 rounded-xl border border-gray-100 bg-gray-50 p-4"
                  >
                    <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">{item.label}</p>

                      <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                        {item.value || "Not available"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================= */}
        {/* Change Password */}
        {/* ================================= */}

        {activeTab === "password" && (
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-7 flex items-center gap-4">
              <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
                <KeyRound size={25} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  Change Password
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Update your password to keep your account secure.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleChangePassword}
              className="max-w-xl space-y-5"
            >
              {passwordInput(
                "Current Password",
                "currentPassword",
                passwordData.currentPassword,
                showCurrent,
                setShowCurrent,
                "Enter your current password",
              )}

              {passwordInput(
                "New Password",
                "newPassword",
                passwordData.newPassword,
                showNew,
                setShowNew,
                "Enter your new password",
              )}

              {passwordInput(
                "Confirm New Password",
                "confirmPassword",
                passwordData.confirmPassword,
                showConfirm,
                setShowConfirm,
                "Re-enter your new password",
              )}

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <p className="mb-2 text-sm font-semibold text-blue-800">
                  Password Requirements
                </p>

                <ul className="space-y-1 text-xs text-blue-700">
                  <li>• Minimum 8 characters.</li>
                  <li>• New password and confirmation must match.</li>
                  <li>• New password must differ from current password.</li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={passwordLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {passwordLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Lock size={17} />
                    Update Password
                  </>
                )}
              </button>
            </form>
          </section>
        )}

        {/* Footer */}

        <p className="mt-6 text-center text-xs text-gray-400">
          SEUportal Student Portal
        </p>
      </div>
    </main>
  );
}
