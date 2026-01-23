"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type ErrorMessage = {
  username_or_email_required: "Insert username or email";
  password_required: "Insert password";
  invalid_credentials: "Incorrect username/email or password";
  user_not_found: "User not found";
  auth_error: "Authentication error. Please try again later";
  email_not_verified: "Please verify your email before logging in. Redirecting...";
  AccessDenied: "Access denied";
  OAuthSignin: "Error during OAuth login";
  OAuthCallback: "Error in OAuth callback";
  OAuthCreateAccount: "Unable to create account with OAuth";
  EmailCreateAccount: "Unable to create account with email";
  Callback: "Error in callback";
  OAuthAccountNotLinked: "Account not linked";
  EmailSignInError: "Error sending email";
  CredentialsSignin: "The provided credentials are not valid";
  SessionCallback: "Session error";
  Verification: "The verification link is not valid";
  Default: "Error during login. Please try again";
};

const errorMessages: ErrorMessage = {
  username_or_email_required: "Insert username or email",
  password_required: "Insert password",
  invalid_credentials: "Incorrect username/email or password",
  user_not_found: "User not found",
  auth_error: "Authentication error. Please try again later",
  email_not_verified: "Please verify your email before logging in. Redirecting...",
  AccessDenied: "Access denied",
  OAuthSignin: "Error during OAuth login",
  OAuthCallback: "Error in OAuth callback",
  OAuthCreateAccount: "Unable to create account with OAuth",
  EmailCreateAccount: "Unable to create account with email",
  Callback: "Error in callback",
  OAuthAccountNotLinked: "Account not linked",
  EmailSignInError: "Error sending email",
  CredentialsSignin: "The provided credentials are not valid",
  SessionCallback: "Session error",
  Verification: "The verification link is not valid",
  Default: "Error during login. Please try again",
};

async function LoginPage({ searchParams }: { searchParams: Promise<{ reason: string | null; error: string | null }> }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const callbackError = (await searchParams).error;
  const logoutReason = (await searchParams).reason;

  if (logoutReason === "session_expired" && !error) {
    setError("Your session has expired. Please log in again.");
  } else if (callbackError && !error) {
    const errorKey = callbackError as keyof typeof errorMessages;
    setError(errorMessages[errorKey] || errorMessages.Default);
  }

  const credentialsLogin = async (formData: FormData) => {
    setError(null);
    setIsLoading(true);

    try {
      const email = formData.get("email") as string;
      const username = formData.get("username") as string;
      const password = formData.get("password") as string;

      if (!email && !username) {
        setError("Inserisci username o email");
        setIsLoading(false);
        return;
      }

      if (!password) {
        setError("Inserisci la password");
        setIsLoading(false);
        return;
      }

      try {
        const result = await signIn("credentials", {
          email,
          username,
          password,
          redirect: false,
        });

        if (result?.error) {
          const errorKey = result.error as keyof typeof errorMessages;
          setError(errorMessages[errorKey] || errorMessages.Default);
          
          // If email not verified, redirect to verification page
          if (result.error === "email_not_verified") {
            setTimeout(() => {
              router.push(`/auth/verify-email?email=${encodeURIComponent(email || username)}`);
            }, 2000);
          }
          
          setIsLoading(false);
          return;
        }

        // Success - redirect to home
        if (result?.ok) {
          window.location.href = "/";
        }

      } catch (err) {
        console.error("SignIn error:", err);
        setError("Unknown error during login");
        setIsLoading(false);
        return;
      }
    } catch (err: any) {
      setError(err.message || "Unknown error during login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center bg-neutral-950 p-6 rounded-b-2xl">
      <h1 className="text-2xl font-bold">Login</h1>

      {error && (
        <div className="mt-4 w-full max-w-md bg-red-900/20 border border-red-500 text-red-100 px-4 py-3 rounded-lg flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-red-100 hover:text-red-50"
          >
            ✕
          </button>
        </div>
      )}

      <form action={credentialsLogin} className="mt-6 w-full p-6 rounded-lg">
        <div className="mb-4">
          <label
            className="block mb-2 text-sm font-medium"
            htmlFor="credentials-email"
          >
            Email
          </label>
          <input
            type="email"
            id="credentials-email"
            name="email"
            className="w-full p-2 rounded border border-neutral-600 text-white placeholder-neutral-400"
            placeholder="your@email.com"
            disabled={isLoading}
          />
        </div>

        <div className="mb-4">
          <label
            className="block mb-2 text-sm font-medium"
            htmlFor="credentials-username"
          >
            Username
          </label>
          <input
            type="text"
            id="credentials-username"
            name="username"
            className="w-full p-2 rounded border border-neutral-600 text-white placeholder-neutral-400"
            placeholder="yourusername"
            disabled={isLoading}
          />
        </div>

        <div className="mb-6">
          <label
            className="block mb-2 text-sm font-medium"
            htmlFor="credentials-password"
          >
            Password
          </label>
          <input
            type="password"
            id="credentials-password"
            name="password"
            className="w-full p-2 rounded border border-neutral-600 text-white placeholder-neutral-400"
            placeholder="••••••••"
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:opacity-50 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          {isLoading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="mt-4 text-neutral-400 text-sm">
        Don't have an account?{" "}
        <a href="/auth/register" className="text-blue-400 hover:text-blue-300">
          Register
        </a>
      </p>
    </div>
  );
}

export default LoginPage;
