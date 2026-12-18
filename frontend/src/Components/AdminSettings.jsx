"use client";

import React, { useEffect, useState } from "react";
import {
  Mail,
  Lock,
  UserPlus,
  ShieldCheck,
  Eye,
  EyeOff,
  Users,
  UserMinus,
  ShieldAlert,
} from "lucide-react";

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState("email");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [userEmail, setUserEmail] = useState("N/A");
  const [superAdmin, setSuperAdmin] = useState(0);

  // Email change form
  const [emailData, setEmailData] = useState({
    currentEmail: userEmail,
    newEmail: "",
    password: "",
  });
  // Password change form
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // New admin form
  const [adminData, setAdminData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  //remove admin
  const [removeAdminData, setRemoveAdminData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    const fetchInfoData = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}/userinfo`,
          {
            method: "GET",
            credentials: "include",
          },
        );

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "failed to load data");
        }

        setUserEmail(data.user_name);
        setSuperAdmin(data.userId);
        setEmailData((prev) => ({
          ...prev,
          currentEmail: data.user_name,
        }));
      } catch (error) {
        console.error(error);
      }
    };
    fetchInfoData();
  }, []);

  const handleEmailChange = async (e) => {
    e.preventDefault();

    if (!emailData.newEmail || !emailData.password) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_ENDPOINT}/change-email`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            newEmail: emailData.newEmail,
            password: emailData.password,
          }),
        },
      );

      const data = await res.json();

      // API error হলে success ধরে নেবে না
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Email update failed");
      }

      // সফল হলে email update
      setUserEmail(data.newEmail);

      setEmailData({
        currentEmail: data.newEmail,
        newEmail: "",
        password: "",
      });

      alert(data.message);
    } catch (error) {
      console.error("Email Change Error:", error);
      alert(error.message);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      alert("Please fill in all fields.");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("New passwords do not match.");
      return;
    }
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_ENDPOINT}/change-password`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
          confirmPassword: passwordData.confirmPassword,
        }),
      },
    );
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "failed changed password");
    }

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    alert(data.message);
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();

    if (!adminData.email || !adminData.password || !adminData.confirmPassword) {
      alert("Please fill in all fields.");
      return;
    }

    if (adminData.password.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }

    if (adminData.password !== adminData.confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_ENDPOINT}/add-admin`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: adminData.email,
          password: adminData.password,
          confirmPassword: adminData.confirmPassword,
        }),
      },
    );
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "failed to add admin");
    }
    setAdminData({
      email: "",
      password: "",
      confirmPassword: "",
    });
    alert(data.message);
  };

  const handleRemoveAdmin = async (e) => {
    e.preventDefault();

    if (!removeAdminData.email || !removeAdminData.password) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_ENDPOINT}/remove-admin`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: removeAdminData.email,
            password: removeAdminData.password,
          }),
        },
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to remove admin");
      }
      setRemoveAdminData({
        email: "",
        password: "",
      });

      alert(data.message);
    } catch (error) {
      alert(error.message); // Backend error হলেও এখানে alert আসবে
    }
  };

  const inputStyle =
    "w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition";

  const labelStyle = "block text-sm font-semibold text-gray-700 mb-2";

  const tabs = [
    { id: "email", label: "Change Email", icon: Mail },
    { id: "password", label: "Change Password", icon: Lock },
    { id: "admin", label: "Add New Admin", icon: UserPlus },
    { id: "removeAdmin", label: "Remove Admin", icon: UserMinus },
  ];

  const isSuperAdmin = Number(superAdmin) === 1;
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Admin Settings
          </h1>
          <p className="text-gray-500 mt-2">
            Manage your admin account and administrator access.
          </p>
        </div>

        {/* Current Admin Info */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-7 flex items-center gap-4 shadow-sm">
          <div className="w-14 h-14 rounded-xl bg-purple-100 flex items-center justify-center">
            <ShieldCheck className="text-purple-700" size={28} />
          </div>

          <div>
            <h2 className="font-bold text-gray-800">Administrator</h2>
            <p className="text-sm text-gray-500">{userEmail}</p>
          </div>

          <div className="ml-auto">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold">
              {isSuperAdmin ? "Super Admin" : "Admin"}
            </span>
          </div>
        </div>

        {/* Settings Layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Sidebar Tabs */}
          <div className="bg-white rounded-2xl border border-gray-100 p-3 h-fit shadow-sm">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 text-sm font-medium transition ${
                    activeTab === tab.id
                      ? "bg-purple-100 text-purple-700"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={19} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Main Content */}
          <div className="md:col-span-3 bg-white rounded-2xl border border-gray-100 p-5 md:p-8 shadow-sm">
            {/* Change Email */}
            {activeTab === "email" && (
              <form onSubmit={handleEmailChange}>
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-800">
                    Change Admin Email
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Update the email address associated with your account.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelStyle}>Current Email</label>
                    <input
                      type="email"
                      value={emailData.currentEmail}
                      readOnly
                      className={`${inputStyle} bg-gray-100 cursor-not-allowed`}
                    />
                  </div>

                  <div>
                    <label className={labelStyle}>New Email Address</label>
                    <input
                      type="email"
                      placeholder="Enter new email address"
                      value={emailData.newEmail}
                      onChange={(e) =>
                        setEmailData({
                          ...emailData,
                          newEmail: e.target.value,
                        })
                      }
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className={labelStyle}>Confirm with Password</label>
                    <input
                      type="password"
                      placeholder="Enter your current password"
                      value={emailData.password}
                      onChange={(e) =>
                        setEmailData({
                          ...emailData,
                          password: e.target.value,
                        })
                      }
                      className={inputStyle}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-7 cursor-pointer px-6 py-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold transition"
                >
                  Update Email
                </button>
              </form>
            )}

            {/* Change Password */}
            {activeTab === "password" && (
              <form onSubmit={handlePasswordChange}>
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-800">
                    Change Password
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Create a strong password to secure your admin account.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelStyle}>Current Password</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        placeholder="Enter current password"
                        value={passwordData.currentPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            currentPassword: e.target.value,
                          })
                        }
                        className={inputStyle}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                        className="absolute cursor-pointer right-4 top-3.5 text-gray-400"
                      >
                        {showCurrentPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className={labelStyle}>New Password</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        placeholder="Enter new password"
                        value={passwordData.newPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            newPassword: e.target.value,
                          })
                        }
                        className={inputStyle}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute cursor-pointer right-4 top-3.5 text-gray-400"
                      >
                        {showNewPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      Password must contain at least 8 characters.
                    </p>
                  </div>

                  <div>
                    <label className={labelStyle}>Confirm New Password</label>
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          confirmPassword: e.target.value,
                        })
                      }
                      className={inputStyle}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-7 cursor-pointer px-6 py-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold transition"
                >
                  Update Password
                </button>
              </form>
            )}

            {/* Add New Admin */}
            {activeTab === "admin" && (
              <form onSubmit={handleAddAdmin}>
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-800">
                    Add New Administrator
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Create a new admin account for SEUportal.
                  </p>
                </div>
                {isSuperAdmin ? (
                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mb-6 flex gap-3">
                    <Users className="text-purple-700 shrink-0" size={21} />
                    <p className="text-sm text-purple-800">
                      The new administrator will get access to the admin panel.
                      Only create accounts for trusted people.
                    </p>
                  </div>
                ) : (
                  <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-6 flex gap-3">
                    <ShieldAlert className="text-red-600 shrink-0" size={21} />

                    <p className="text-sm text-red-800">
                      Only Super Admin can access this process
                    </p>
                  </div>
                )}
                ;
                <div className="space-y-5">
                  <div>
                    <label className={labelStyle}>Admin Email</label>
                    <input
                      type="email"
                      disabled={!isSuperAdmin}
                      placeholder="newadmin@seu.edu.bd"
                      value={adminData.email}
                      onChange={(e) =>
                        setAdminData({
                          ...adminData,
                          email: e.target.value,
                        })
                      }
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className={labelStyle}>Temporary Password</label>
                    <div className="relative">
                      <input
                        disabled={!isSuperAdmin}
                        type={showAdminPassword ? "text" : "password"}
                        placeholder="Set temporary password"
                        value={adminData.password}
                        onChange={(e) =>
                          setAdminData({
                            ...adminData,
                            password: e.target.value,
                          })
                        }
                        className={inputStyle}
                      />
                      <button
                        type="button"
                        disabled={!isSuperAdmin}
                        onClick={() => setShowAdminPassword(!showAdminPassword)}
                        className="absolute cursor-pointer right-4 top-3.5 text-gray-400"
                      >
                        {showAdminPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className={labelStyle}>Confirm Password</label>
                    <input
                      type="password"
                      disabled={!isSuperAdmin}
                      placeholder="Confirm temporary password"
                      value={adminData.confirmPassword}
                      onChange={(e) =>
                        setAdminData({
                          ...adminData,
                          confirmPassword: e.target.value,
                        })
                      }
                      className={inputStyle}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={!isSuperAdmin}
                  className="mt-7 cursor-pointer px-6 py-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold transition"
                >
                  <span className="flex items-center gap-2">
                    <UserPlus size={18} />
                    Create Admin Account
                  </span>
                </button>
              </form>
            )}
            {/* Add remove Admin */}
            {activeTab === "removeAdmin" && (
              <form onSubmit={handleRemoveAdmin}>
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-800">
                    Remove Administrator
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Remove an existing administrator account from SEUportal.
                  </p>
                </div>

                {/* Warning Message */}
                <div className="bg-red-50 border border-red-100 rounded-xl p-4 mb-6 flex gap-3">
                  <ShieldAlert className="text-red-600 shrink-0" size={21} />

                  <p className="text-sm text-red-800">
                    {!isSuperAdmin
                      ? "Only Super Admin can access this process."
                      : "This action will revoke the selected administrator's access. Please verify your identity before proceeding."}
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Admin Email */}
                  <div>
                    <label className={labelStyle}>Admin Email</label>
                    <input
                      type="email"
                      disabled={!isSuperAdmin}
                      placeholder="admin@seu.edu.bd"
                      value={removeAdminData.email}
                      onChange={(e) =>
                        setRemoveAdminData({
                          ...removeAdminData,
                          email: e.target.value,
                        })
                      }
                      className={inputStyle}
                      required
                    />
                  </div>

                  {/* Your Password */}
                  <div>
                    <label className={labelStyle}>Varify Your Password</label>
                    <input
                      type="password"
                      disabled={!isSuperAdmin}
                      placeholder="Enter your password to confirm"
                      value={removeAdminData.password}
                      onChange={(e) =>
                        setRemoveAdminData({
                          ...removeAdminData,
                          password: e.target.value,
                        })
                      }
                      className={inputStyle}
                      required
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Enter your own password to verify that you are authorized
                      to remove this administrator.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!isSuperAdmin}
                  className="mt-7 cursor-pointer px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition"
                >
                  <span className="flex items-center gap-2">
                    <UserMinus size={18} />
                    Remove Admin Account
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
