import React from "react";

const teacherPage = () => {
  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-white bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-700">
          Teacher portal
        </p>
        <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
          Welcome to Teacher dashboard
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
          Your teaching workspace and academic tools, all in one place.
        </p>
      </header>
    </div>
  );
};

export default teacherPage;
