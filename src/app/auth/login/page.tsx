import { Suspense } from "react";
import LoginClient from "./LoginClient";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reason?: string }>;
}) {
  const param = await searchParams;
  const callbackError = param?.error;
  const logoutReason = param?.reason;

  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <LoginClient callbackError={callbackError} logoutReason={logoutReason} />
    </Suspense>
  );
}
