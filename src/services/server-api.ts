/**
 * Server-side API client
 * Usato nel backend (authorize callback, etc)
 * NON usa getSession() perché è lato server
 */

const API_BASE_URL = process.env.BACKEND_URL || "http://localhost:3333";

export interface ApiErrorResponse {
  message: string;
  statusCode: number;
}

class ServerApiClient {
  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    const url = `${API_BASE_URL}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const error: ApiErrorResponse = await response.json().catch(() => ({
          message: response.statusText,
          statusCode: response.status,
        }));
        const errorWithStatus = new Error(
          error.message || "API request failed",
        );
        (errorWithStatus as any).statusCode = error.statusCode;
        throw errorWithStatus;
      }

      return await response.json();
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  post<T>(
    endpoint: string,
    body?: unknown,
    options: RequestInit = {},
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });
  }
}

export const serverApiClient = new ServerApiClient();
