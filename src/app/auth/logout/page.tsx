"use client";
import Header from "@/components/navigation/Header";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";

function LogoutPage() {
  const [reason, setReason] = useState<string | null>(null);

  useEffect(() => {
    const logoutReason = sessionStorage.getItem("logoutReason");
    setReason(logoutReason);

    sessionStorage.removeItem("logoutReason");

    signOut({
      redirect: true,
      callbackUrl: "/auth/login?reason=" + (logoutReason || "manual"),
    });
  }, []);

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen flex flex-col items-center justify-center">
      <Header />
      <main className="w-full max-w-2xl p-6 block mx-auto -mt-10">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg">
          <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
            You have been logged out
          </h1>
          <p className="text-gray-700 dark:text-gray-300">
            Thank you for using our service. You have successfully logged out.
          </p>
        </div>
      </main>
    </div>
  );
}

export default LogoutPage;
