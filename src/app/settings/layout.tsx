import Header from "@/components/navigation/Header";
import { IconHome } from "@tabler/icons-react";
import Link from "next/link";

function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background items-center justify-center p-4 bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950 dark:text-white transition-all duration-500">
      <Header>
        <div className="text-end">
          <Link href="/">
            <IconHome className="inline mr-2" />
          </Link>
        </div>
      </Header>
      {children}
    </div>
  );
}

export default SettingsLayout;
