import { serverApiClient } from "./server-api";

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
}

export interface LoginCredentials {
  email?: string;
  username?: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  username: string;
  password: string;
}

class ServerAuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return serverApiClient.post<AuthResponse>("/auth/login", credentials);
  }

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    return serverApiClient.post<AuthResponse>("/auth/signup", credentials);
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    return serverApiClient.post<AuthResponse>("/auth/refresh", {
      refresh_token: refreshToken,
    });
  }

  async verifyEmail(email: string, code: string): Promise<{ message: string }> {
    const url = `/auth/verify-email?email=${encodeURIComponent(email)}&code=${encodeURIComponent(code)}`;
    return serverApiClient.post<{ message: string }>(url, null);
  }

  async resendVerificationCode(email: string): Promise<{ message: string }> {
    return serverApiClient.post<{ message: string }>(
      "/auth/resend-verification",
      {
        email,
      },
    );
  }
}

export const serverAuthService = new ServerAuthService();
