import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { SnippetsProvider } from "@/context/SnippetsContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SessionProvider } from "next-auth/react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SnippetVault - Your Code Snippet Manager",
  description: "Save, organize and retrieve your code snippets with ease",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider>
          <SnippetsProvider>
            <TooltipProvider>
              <Toaster position="bottom-right" richColors />
              {children}
            </TooltipProvider>
          </SnippetsProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
