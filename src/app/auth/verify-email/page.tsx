import { Suspense } from "react";
import VerifyEmailClient from "./VerifyEmailClient";

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: { email?: string };
}) {
  const emailFromUrl = searchParams?.email || "";
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <VerifyEmailClient emailFromUrl={emailFromUrl} />
    </Suspense>
  );
}
