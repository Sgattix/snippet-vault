import { UserIcon } from "lucide-react";
import { Session } from "next-auth";
import Link from "next/link";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface UserMenuProps {
  session: Session | null;
}

export function UserMenu({ session }: UserMenuProps) {
  if (!session) return null;

  return (
    <Popover>
      <PopoverTrigger className="items-center gap-2 border border-neutral-300 dark:border-neutral-600 py-2 px-4 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer lg:flex hidden">
        <UserIcon className="w-4 h-4" />
        <span className="hidden sm:inline text-sm truncate max-w-30">
          {session.user?.name || "User"}
        </span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="dark:bg-neutral-800 bg-white border border-neutral-200 dark:border-neutral-700 shadow-lg rounded-lg w-48 dark:text-white text-black"
      >
        <div className="flex flex-col gap-3">
          <div className="pb-2 border-b border-neutral-200 dark:border-neutral-700">
            <p className="text-xs text-muted-foreground font-medium">Account</p>
            <p className="text-sm font-semibold truncate">
              {session.user?.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {session.user?.email}
            </p>
          </div>
          <Link
            href="/settings"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors py-1"
          >
            ⚙️ Settings
          </Link>
          <Link
            href="/auth/logout"
            className="text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors py-1"
          >
            🚪 Logout
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
