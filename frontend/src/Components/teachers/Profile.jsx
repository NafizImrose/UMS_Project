"use client";

import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  Building2,
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";

const API = (
  process.env.NEXT_PUBLIC_API_ENDPOINT || "http://localhost:8000"
).replace(/\/$/, "");

export default function TeacherProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    teacherId: "",
    phone: "",
    department: "",
    designation: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // Load authenticated teacher profile
  useEffect(() => {
    const controller = new AbortController();

    async function fetchProfile() {
      try {
        const response = await fetch(`${API}/teacher-profile`, {
          method: "GET",
          credentials: "include",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load profile");
        }

        setProfile({
          name: data.profile?.name || "",
          email: data.profile?.email || "",
          teacherId: data.profile?.teacherId || "",
          phone: data.profile?.phone || "",
          department: data.profile?.department || "",
          designation: data.profile?.designation || "",
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          setMessage(error.message || "Failed to load profile");
          setMessageType("error");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProfile();

    return () => controller.abort();
  }, []);

  // Handle password input changes
  const handlePasswordInput = (e) => {
    const { name, value } = e.target;

    setPassword((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Change password
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (
      !password.currentPassword ||
      !password.newPassword ||
      !password.confirmPassword
    ) {
      setMessage("Please fill in all password fields.");
      setMessageType("error");
      return;
    }

    if (password.newPassword.length < 8) {
      setMessage("New password must be at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (password.newPassword.length > 72) {
      setMessage("New password is too long.");
      setMessageType("error");
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      setMessage("New password and confirm password do not match.");
      setMessageType("error");
      return;
    }

    if (password.currentPassword === password.newPassword) {
      setMessage("New password must be different from current password.");
      setMessageType("error");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API}/change-password`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
          confirmPassword: password.confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update password");
      }

      setMessage(data.message || "Password updated successfully.");
      setMessageType("success");
      alert(data.message);
      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch (error) {
      setMessage(error.message || "Something went wrong");
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  const inputFields = [
    {
      label: "Full Name",
      value: profile.name,
      icon: UserRound,
    },
    {
      label: "Teacher ID",
      value: profile.teacherId,
      icon: ShieldCheck,
    },
    {
      label: "Email Address",
      value: profile.email,
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: profile.phone,
      icon: Phone,
    },
    {
      label: "Department",
      value: profile.department,
      icon: Building2,
    },
    {
      label: "Designation",
      value: profile.designation,
      icon: GraduationCap,
    },
  ];

  const passwordFields = [
    {
      name: "currentPassword",
      label: "Current Password",
      visible: showCurrent,
      toggle: () => setShowCurrent((previous) => !previous),
    },
    {
      name: "newPassword",
      label: "New Password",
      visible: showNew,
      toggle: () => setShowNew((previous) => !previous),
    },
    {
      name: "confirmPassword",
      label: "Confirm New Password",
      visible: showConfirm,
      toggle: () => setShowConfirm((previous) => !previous),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7FD] p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="mb-7">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
          <UserRound size={17} />
          Teacher Portal
        </div>

        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          View your personal information and manage account security.
        </p>
      </div>

      {/* Messages */}
      {message && (
        <div
          className={`mb-5 rounded-xl border p-3 text-sm ${
            messageType === "success"
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <p className="text-sm text-gray-500">Loading teacher profile...</p>
        </div>
      ) : (
        <>
          {/* Profile Header */}
          <div className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 to-purple-600 p-6 text-white shadow-lg shadow-indigo-100 sm:p-8">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                <UserRound size={38} />
              </div>

              <div className="text-center sm:text-left">
                <h2 className="text-xl font-bold">
                  {profile.name || "Teacher Profile"}
                </h2>

                <p className="mt-1 text-sm text-indigo-100">
                  {profile.email || "Teacher email"}
                </p>

                <span className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                  Teacher Account
                </span>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h2 className="font-bold text-gray-900">Personal Information</h2>

              <p className="mt-1 text-sm text-gray-500">
                Your registered teacher account information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {inputFields.map((field) => {
                const Icon = field.icon;

                return (
                  <div key={field.label}>
                    <label className="mb-2 block text-sm font-medium text-gray-600">
                      {field.label}
                    </label>

                    <div className="flex min-h-[48px] items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                      <Icon size={18} className="shrink-0 text-indigo-500" />

                      <span className="break-all text-sm text-gray-700">
                        {field.value || "--"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Change Password */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <LockKeyhole size={23} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">Change Password</h2>

                <p className="mt-1 text-sm text-gray-500">
                  Update your account password securely.
                </p>
              </div>
            </div>

            <form
              onSubmit={handlePasswordChange}
              className="max-w-xl space-y-5"
            >
              {passwordFields.map((field) => (
                <div key={field.name}>
                  <label
                    htmlFor={field.name}
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    {field.label}
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      id={field.name}
                      name={field.name}
                      type={field.visible ? "text" : "password"}
                      value={password[field.name]}
                      onChange={handlePasswordInput}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      autoComplete="new-password"
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-12 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />

                    <button
                      type="button"
                      onClick={field.toggle}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-600"
                      aria-label={
                        field.visible ? "Hide password" : "Show password"
                      }
                    >
                      {field.visible ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>
              ))}

              {/* Password Security */}
              <div className="rounded-xl bg-indigo-50 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-indigo-600"
                  />

                  <div>
                    <p className="text-sm font-semibold text-indigo-800">
                      Password Security
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-indigo-700">
                      Use at least 8 characters and choose a password that is
                      difficult to guess.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Save size={17} />
                {saving ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
