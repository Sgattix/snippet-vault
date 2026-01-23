import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { SnippetsProvider } from "@/context/SnippetsContext";
import { FolderProvider } from "@/context/FolderContext";
import { UIStateProvider } from "@/context/UIStateContext";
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('theme');
                const isDark = theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
                if (isDark) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className={inter.className}>
        <SessionProvider>
          <SnippetsProvider>
            <FolderProvider>
              <UIStateProvider>
                <TooltipProvider>
                  <Toaster position="bottom-right" richColors />
                  {children}
                </TooltipProvider>
              </UIStateProvider>
            </FolderProvider>
          </SnippetsProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
