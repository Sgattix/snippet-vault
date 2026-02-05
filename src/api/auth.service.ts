import { ApiClient, AuthTokens } from "./client";

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: number;
    email: string;
    username: string;
  };
}

export interface User {
  id: number;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
}

export class AuthApiService {
  constructor(private api: ApiClient) {}

  async signUp(email: string, password: string, username: string) {
    const response = await this.api.post<AuthResponse>("/auth/signup", {
      email,
      password,
      username,
    });
    return response;
  }

  async verifyEmail(email: string, code: string) {
    const response = await this.api.post<{ success: boolean }>(
      "/auth/verify-email",
      {
        email,
        code,
      },
    );
    return response;
  }

  async signIn(email: string, password: string, username?: string) {
    const response = await this.api.post<AuthResponse>("/auth/signin", {
      email,
      password,
      username,
    });
    return response;
  }

  async refreshToken(refreshToken: string) {
    const response = await this.api.post<AuthTokens>("/auth/refresh", {
      refresh_token: refreshToken,
    });
    return response;
  }

  async logout() {
    try {
      await this.api.post("/auth/logout");
    } catch (error) {
      // Logout error is not critical
      console.error("Logout error:", error);
    }
  }

  async getDevices() {
    return this.api.post<any[]>("/auth/devices");
  }

  async revokeDevice(deviceId: string) {
    return this.api.post(`/auth/devices/${deviceId}/revoke`, { deviceId });
  }
}
