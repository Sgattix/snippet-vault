import { Suspense } from "react";
import LoginClient from "./LoginClient";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string; reason?: string };
}) {
  const callbackError = searchParams?.error;
  const logoutReason = searchParams?.reason;

  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <LoginClient callbackError={callbackError} logoutReason={logoutReason} />
    </Suspense>
  );
}
