import { apiClient } from "./api";

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
}

export interface LoginCredentials {
  email?: string;
  username?: string;
  password: string;
}

export interface SignUpData extends LoginCredentials {
  email: string;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>("/auth/login", credentials);
  }

  async signup(data: SignUpData): Promise<{ message: string }> {
    return apiClient.post<{ message: string }>("/auth/signup", data);
  }

  async verifyEmail(email: string, code: string): Promise<{ message: string }> {
    return apiClient.post<{ message: string }>("/auth/verify-email", {
      email,
      code,
    });
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>("/auth/refresh", {
      refresh_token: refreshToken,
    });
  }

  async logout(): Promise<{ message: string }> {
    return apiClient.post<{ message: string }>("/auth/logout");
  }

  async resendVerificationCode(email: string): Promise<{ message: string }> {
    return apiClient.post<{ message: string }>("/auth/resend-verification", {
      email,
    });
  }
}

export const authService = new AuthService();
