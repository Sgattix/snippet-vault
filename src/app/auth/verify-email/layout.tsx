import Header from "@/components/navigation/Header";
import { HomeIcon } from "lucide-react";
import Link from "next/dist/client/link";

export const metadata = {
  title: "Verify Email - SnippetVault",
  description: "Create an account to manage your code snippets.",
};

function VerifyEmailLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-neutral-900 text-white w-full flex flex-col justify-center">
      <main className="w-full max-w-2xl p-6 block mx-auto">
        <Header>
          <div className="flex gap-2">
            <Link href="/" className="hover:underline">
              <HomeIcon />
            </Link>
          </div>
        </Header>
        {children}
      </main>
    </div>
  );
}

export default VerifyEmailLayout;
