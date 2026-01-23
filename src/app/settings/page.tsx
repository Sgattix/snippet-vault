"use client";
import { redirect } from "next/navigation";
import { UserSettings } from "@/components/UserSettings";
import { useSession } from "next-auth/react";
import { IconSettings } from "@tabler/icons-react";

export default function SettingsPage() {
  const session = useSession();

  if (session.status === "unauthenticated") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background lg:w-2/3 w-full bg-neutral-50 dark:bg-neutral-900 rounded-b-2xl shadow-md p-10">
      <div className="container">
        <div className="flex items-center">
          <IconSettings className="inline mr-4 mb-2" size={32} />
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>
        </div>
        <UserSettings />
      </div>
    </div>
  );
}
