import { getSession, signOut } from "next-auth/react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3333";
export interface ApiErrorResponse {
  message: string;
  statusCode: number;
}

class ApiClient {
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (reason?: any) => void;
  }> = [];

  private processQueue(error: any = null, token: string | null = null) {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });
    this.failedQueue = [];
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    let session = await getSession();

    const makeRequest = async (accessToken?: string) => {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(typeof options.headers === "object" &&
        !Array.isArray(options.headers) &&
        !("append" in options.headers)
          ? (options.headers as Record<string, string>)
          : {}),
      };

      if (accessToken || session?.accessToken) {
        headers["Authorization"] =
          `Bearer ${accessToken || session?.accessToken}`;
      }

      const url = `${API_BASE_URL}${endpoint}`;

      const response = await fetch(url, {
        ...options,
        headers,
      });

      return response;
    };

    try {
      let response = await makeRequest();

      // Handle 401 - Unauthorized
      if (response.status === 401) {
        if (!this.isRefreshing) {
          this.isRefreshing = true;

          try {
            const currentSession = await getSession();
            const refreshToken = (currentSession as any)?.refreshToken;

            if (!refreshToken) {
              throw new Error("No refresh token available");
            }

            // Call backend refresh endpoint
            const refreshResponse = await fetch(
              `${API_BASE_URL}/auth/refresh`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refresh_token: refreshToken }),
              },
            );

            if (!refreshResponse.ok) {
              throw new Error("Token refresh failed");
            }

            const { access_token, refresh_token } =
              await refreshResponse.json();

            // Force NextAuth to update the session by calling the update session endpoint
            // This is a workaround - ideally use session.update() from useSession hook
            if (typeof window !== "undefined") {
              // Store in localStorage temporarily for the jwt callback to pick up
              localStorage.setItem("__temp_access_token", access_token);
              localStorage.setItem("__temp_refresh_token", refresh_token);
            }

            this.isRefreshing = false;
            this.processQueue(null, access_token);

            // Retry with new token
            session = await getSession();
            response = await makeRequest(access_token);
          } catch (error) {
            this.isRefreshing = false;
            this.processQueue(error, null);

            // Refresh failed - sign out
            console.warn("Token refresh failed, signing out...");
            if (typeof window !== "undefined") {
              sessionStorage.setItem("logoutReason", "session_expired");
              await signOut({ callbackUrl: "/auth/login" });
            }
            throw new Error("Session expired");
          }
        } else {
          // Queue the request while refresh is in progress
          const retryOriginalRequest = new Promise((resolve, reject) => {
            this.failedQueue.push({ resolve, reject });
          });

          const newAccessToken = await retryOriginalRequest;
          response = await makeRequest(newAccessToken as string);
        }
      }

      if (!response.ok) {
        const error: ApiErrorResponse = await response.json().catch(() => ({
          message: response.statusText,
          statusCode: response.status,
        }));

        throw new Error(error.message || "API request failed");
      }

      return await response.json();
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  get<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: "GET" });
  }

  post<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  put<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  patch<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(endpoint: string, options: RequestInit = {}) {
    const requestOptions = { ...options, method: "DELETE" as const };
    // Handle body properly for DELETE requests
    if (options.body && typeof options.body === "object") {
      requestOptions.body = JSON.stringify(options.body);
    }
    return this.request<T>(endpoint, requestOptions);
  }
}

export const apiClient = new ApiClient();

export const snippetApi = {
  getAll: (filters: {
    search?: string;
    tags?: string[];
    languages?: string[];
    sortBy?: string;
    favoritesOnly?: boolean;
    page?: number;
    limit?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters.search) params.append("search", filters.search);
    if (filters.tags?.length) params.append("tags", filters.tags.join(","));
    if (filters.languages?.length)
      params.append("languages", filters.languages.join(","));
    if (filters.sortBy) params.append("sortBy", filters.sortBy);
    if (filters.favoritesOnly) params.append("favoritesOnly", "true");
    if (filters.page) params.append("page", filters.page.toString());
    if (filters.limit) params.append("limit", filters.limit.toString());

    return apiClient.get(`/snippets?${params.toString()}`);
  },

  getById: (id: string) => apiClient.get(`/snippets/${id}`),
  create: (data: any) => apiClient.post("/snippets", data),
  update: (id: string, data: any) => apiClient.put(`/snippets/${id}`, data),
  delete: (id: string) => apiClient.delete(`/snippets/${id}`),
  toggleFavorite: (id: string) =>
    apiClient.patch(`/snippets/${id}/favorite`, {}),

  // Version endpoints
  getVersionHistory: (id: string) => apiClient.get(`/snippets/${id}/versions`),
  getVersion: (versionId: string) =>
    apiClient.get(`/snippets/versions/${versionId}`),
  createVersion: (id: string) => apiClient.post(`/snippets/${id}/versions`, {}),
  restoreVersion: (id: string, versionId: string) =>
    apiClient.post(`/snippets/${id}/versions/${versionId}/restore`, {}),

  // Sync endpoints
  sync: (
    id: string,
    data: {
      code: string;
      title: string;
      description?: string;
      clientVersion: number;
      lastModifiedAt: Date;
    },
  ) => apiClient.post(`/snippets/${id}/sync`, data),
  getSyncStatus: (id: string) => apiClient.get(`/snippets/${id}/sync-status`),
  resolveConflict: (
    id: string,
    data: {
      resolution: "client" | "server" | "merge";
      mergedCode?: string;
      mergedTitle?: string;
      mergedDescription?: string;
    },
  ) => apiClient.post(`/snippets/${id}/resolve-conflict`, data),

  // Share endpoints
  createShare: (
    id: string,
    data: {
      isPublic?: boolean;
      accessLevel?: "read" | "write";
      expiresAt?: Date;
    },
  ) => apiClient.post(`/snippets/${id}/share`, data),
  listShares: (id: string) => apiClient.get(`/snippets/${id}/shares`),
  deleteShare: (shareId: string) =>
    apiClient.delete(`/snippets/share/${shareId}`),
  revokeAllShares: (id: string) =>
    apiClient.post(`/snippets/${id}/shares/revoke-all`, {}),
  getSharedSnippet: (shareToken: string) =>
    apiClient.get(`/public/snippets/${shareToken}`),

  bulkDelete: (snippetIds: string[]) => {
    return apiClient.request("/snippets", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ snippetIds }),
    });
  },
  export: (snippetIds?: string[], format?: "json" | "markdown") =>
    apiClient.post("/snippets/export", { snippetIds, format }),
  import: (snippets: any[], mergeDuplicates?: boolean) =>
    apiClient.post("/snippets/import", { snippets, mergeDuplicates }),
};

export const userApi = {
  getProfile: () => apiClient.get("/users/profile"),
  updateProfile: (data: {
    firstName?: string;
    lastName?: string;
    username?: string;
  }) => apiClient.patch("/users/profile", data),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiClient.post("/users/change-password", {
      currentPassword,
      newPassword,
    }),
  exportData: () => apiClient.get("/users/export"),
  deleteAccount: (password: string) => {
    return apiClient.request("/users/account", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
  },
  getStats: () => apiClient.get("/users/stats"),
};
