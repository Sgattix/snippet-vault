"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function MobileSettings() {
  const { data: session, status } = useSession();
  const isAuthenticated = !!session && status === "authenticated";

  return (
    <div className="p-4 pb-24 md:pb-0 space-y-4">
      {isAuthenticated && session.user && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="font-medium">{session.user.name || "User"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="font-medium text-sm">{session.user.email}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link
                href="/settings"
                className="flex items-center justify-between p-3 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <span className="font-medium">Full Settings</span>
                <span className="text-muted-foreground">→</span>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => signOut({ redirect: true, callbackUrl: "/" })}
              >
                🚪 Logout
              </Button>
            </CardContent>
          </Card>
        </>
      )}

      {!isAuthenticated && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground mb-4">
              Sign in to sync your snippets
            </p>
            <Link href="/auth/login" className="block">
              <Button className="w-full">Sign In</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
