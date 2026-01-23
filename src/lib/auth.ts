import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Credentials from "next-auth/providers/credentials";
import { serverAuthService } from "@/services/server-auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
      redirectProxyUrl: process.env.NEXTAUTH_URL,
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        username: {
          label: "Username",
          type: "text",
          placeholder: "yourusername",
        },
        password: {
          label: "Password",
          type: "password",
          placeholder: "********",
        },
      },
      authorize: async (credentials) => {
        const { email, username, password } = credentials as {
          email: string;
          username: string;
          password: string;
        };

        if (!username && !email) {
          throw new Error("username_or_email_required");
        }

        if (!password) {
          throw new Error("password_required");
        }

        try {
          const response = await serverAuthService.login({
            email,
            username,
            password,
          });

          if (response.access_token) {
            return {
              id: email || username || Math.random().toString(),
              email: email || username,
              name: username,
              access_token: response.access_token,
              refresh_token: response.refresh_token,
            };
          }
          throw new Error("invalid_credentials");
        } catch (error: any) {
          console.error("Auth error:", error);

          // Check for email not verified (403 status + specific message)
          if (
            error.statusCode === 403 &&
            error.message?.toLowerCase().includes("not verified")
          ) {
            throw new Error("email_not_verified");
          }

          // Check for invalid credentials (401 or 403 with incorrect credentials)
          if (
            error.message?.includes("401") ||
            error.statusCode === 401 ||
            error.message?.toLowerCase().includes("incorrect")
          ) {
            throw new Error("invalid_credentials");
          }

          // Check for user not found (404)
          if (
            error.message?.includes("not found") ||
            error.statusCode === 404
          ) {
            throw new Error("user_not_found");
          }

          throw new Error("auth_error");
        }
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/auth/login" },
  callbacks: {
    async jwt({ token, user, account, trigger }) {
      // Initial sign in
      if (user) {
        token.accessToken = (user as any).access_token;
        token.refreshToken = (user as any).refresh_token;
        token.accessTokenExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
        token.error = undefined;
        return token;
      }

      if (account?.provider === "github") {
        token.accessToken = account.access_token;
        token.accessTokenExpires = Date.now() + 60 * 60 * 1000; // 1 hour for GitHub
        token.error = undefined;
        return token;
      }

      // Check for tokens from the API client's refresh
      if (typeof window !== "undefined") {
        const tempAccessToken = localStorage.getItem("__temp_access_token");
        const tempRefreshToken = localStorage.getItem("__temp_refresh_token");

        if (tempAccessToken && tempRefreshToken) {
          localStorage.removeItem("__temp_access_token");
          localStorage.removeItem("__temp_refresh_token");

          token.accessToken = tempAccessToken;
          token.refreshToken = tempRefreshToken;
          token.accessTokenExpires = Date.now() + 15 * 60 * 1000;
          token.error = undefined;
          return token;
        }
      }

      // Refresh token if it expires in less than 5 minutes (increased from 1 minute)
      const timeUntilExpiry = (token.accessTokenExpires as number) - Date.now();
      const shouldRefresh = timeUntilExpiry < 5 * 60 * 1000; // 5 minute buffer

      if (!shouldRefresh) {
        return token;
      }

      if (!token.refreshToken) {
        return { ...token, error: "RefreshAccessTokenError" };
      }

      try {
        const response = await serverAuthService.refreshToken(
          token.refreshToken as string,
        );

        return {
          ...token,
          accessToken: response.access_token,
          refreshToken: response.refresh_token, // Use the new refresh token from backend
          accessTokenExpires: Date.now() + 15 * 60 * 1000,
          error: undefined, // Clear any previous errors
        };
      } catch (error: any) {
        console.error("Token refresh failed:", error);
        if (
          error?.statusCode === 401 ||
          error?.statusCode === 403 ||
          error?.message?.toLowerCase().includes("invalid refresh token")
        ) {
          return {
            ...token,
            accessToken: undefined,
            refreshToken: undefined,
            accessTokenExpires: 0,
            error: "RefreshAccessTokenError",
          };
        }

        return { ...token, error: "RefreshAccessTokenError" };
      }
    },

    async session({ session, token }) {
      if (token.error === "RefreshAccessTokenError") {
        return {
          ...session,
          accessToken: undefined,
          error: "RefreshAccessTokenError",
        };
      }

      session.accessToken = token.accessToken as string | undefined;
      (session as any).refreshToken = token.refreshToken as string | undefined;

      return session;
    },
  },
});

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    refreshToken?: string;
    error?: string;
  }

  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    error?: string;
  }
}
