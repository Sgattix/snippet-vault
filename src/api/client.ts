import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";

export interface ApiConfig {
  baseUrl: string;
  timeout?: number;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface RefreshTokenRequest {
  refresh_token: string | null;
}

export interface OriginalRequest {
  _retry?: boolean;
  headers: Record<string, string>;
  [key: string]: any;
}

export class ApiClient {
  private client: AxiosInstance;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private tokenRefreshPromise: Promise<AuthTokens> | null = null;

  constructor(config: ApiConfig) {
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout || 10000,
    });

    // Response interceptor for handling token refresh
    this.client.interceptors.response.use(
      (response: AxiosResponse): AxiosResponse => response,
      async (error: AxiosError): Promise<AxiosResponse | AxiosError> => {
        const originalRequest = error.config as OriginalRequest;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          if (!this.tokenRefreshPromise && this.refreshToken) {
            this.tokenRefreshPromise = this.refreshAccessToken();
          }

          if (this.tokenRefreshPromise) {
            try {
              const tokens: AuthTokens = await this.tokenRefreshPromise;
              this.setTokens(tokens);
              originalRequest.headers.Authorization = `Bearer ${tokens.access_token}`;
              this.tokenRefreshPromise = null;
              return this.client(originalRequest);
            } catch (refreshError: any) {
              this.tokenRefreshPromise = null;
              throw refreshError;
            }
          }
        }

        return Promise.reject(error);
      },
    );
  }

  setTokens(tokens: AuthTokens): void {
    this.accessToken = tokens.access_token;
    this.refreshToken = tokens.refresh_token;
    this.client.defaults.headers.common["Authorization"] =
      `Bearer ${tokens.access_token}`;
  }

  getTokens(): AuthTokens | null {
    if (!this.accessToken || !this.refreshToken) {
      return null;
    }
    return {
      access_token: this.accessToken,
      refresh_token: this.refreshToken,
    };
  }

  clearTokens(): void {
    this.accessToken = null;
    this.refreshToken = null;
    delete this.client.defaults.headers.common["Authorization"];
  }

  private async refreshAccessToken(): Promise<AuthTokens> {
    const response: AxiosResponse<AuthTokens> = await axios.post<AuthTokens>(
      `${this.client.defaults.baseURL}/auth/refresh`,
      {
        refresh_token: this.refreshToken,
      } as RefreshTokenRequest,
    );
    return response.data;
  }

  async post<T = any>(url: string, data?: any): Promise<T> {
    console.log(`[API] POST ${url}`, data);
    try {
      const response: AxiosResponse<T> = await this.client.post<T>(url, data);
      console.log(`[API] POST ${url} SUCCESS`, response.data);
      return response.data;
    } catch (error: any) {
      console.error(
        `[API] POST ${url} ERROR`,
        error.response?.data || error.message,
      );
      throw error;
    }
  }

  async get<T = any>(url: string, params?: any): Promise<T> {
    console.log(`[API] GET ${url}`, { params });
    try {
      const response: AxiosResponse<T> = await this.client.get<T>(url, {
        params,
      });
      console.log(`[API] GET ${url} SUCCESS`, response.data);
      return response.data;
    } catch (error: any) {
      console.error(
        `[API] GET ${url} ERROR`,
        error.response?.data || error.message,
      );
      throw error;
    }
  }

  async put<T = any>(url: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put<T>(url, data);
    return response.data;
  }

  async patch<T = any>(url: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.patch<T>(url, data);
    return response.data;
  }

  async delete<T = any>(url: string): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete<T>(url);
    return response.data;
  }
}
