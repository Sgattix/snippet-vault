import { getSession } from "next-auth/react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3333";
export interface ApiErrorResponse {
  message: string;
  statusCode: number;
}

class ApiClient {
  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const session = await getSession();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(typeof options.headers === "object" &&
      !Array.isArray(options.headers) &&
      !("append" in options.headers)
        ? (options.headers as Record<string, string>)
        : {}),
    };

    if (session?.accessToken) {
      headers["Authorization"] = `Bearer ${session.accessToken}`;
    }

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

        if (response.status === 401) {
          console.warn("Session expired, redirecting to logout...");
          if (typeof window !== "undefined") {
            sessionStorage.setItem("logoutReason", "session_expired");
            window.location.href = "/auth/logout";
          }
        }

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
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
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

  bulkDelete: (snippetIds: string[]) =>
    apiClient.delete("/snippets", { body: { snippetIds } } as any),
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
  deleteAccount: (password: string) =>
    apiClient.delete("/users/account", { body: { password } } as any),
  getStats: () => apiClient.get("/users/stats"),
};
