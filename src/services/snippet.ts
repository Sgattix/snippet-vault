import { apiClient } from "./api";

export interface SnippetData {
  title: string;
  description?: string;
  code: string;
  language: string;
  category: string;
  isFavourite: boolean;
  tags?: string[];
}

export interface Snippet extends SnippetData {
  id: string; // UUID string
  createdAt: string;
  updatedAt: string;
  authorId: number;
}

export interface SnippetFilters {
  search?: string;
  tags?: string[];
  languages?: string[];
  sortBy?:
    | "newest"
    | "oldest"
    | "last-updated"
    | "first-updated"
    | "title-asc"
    | "title-desc"
    | "language";
  favoritesOnly?: boolean;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

class SnippetService {
  async getAll(filters?: SnippetFilters): Promise<PaginatedResponse<Snippet>> {
    const params = new URLSearchParams();

    if (filters?.search) params.append("search", filters.search);
    if (filters?.tags && filters.tags.length > 0) {
      params.append("tags", filters.tags.join(","));
    }
    if (filters?.languages && filters.languages.length > 0) {
      params.append("languages", filters.languages.join(","));
    }
    if (filters?.sortBy) params.append("sortBy", filters.sortBy);
    if (filters?.favoritesOnly) params.append("favoritesOnly", "true");
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const query = params.toString();
    const url = query ? `/snippets?${query}` : "/snippets";

    return apiClient.get<PaginatedResponse<Snippet>>(url);
  }

  async getById(id: string): Promise<Snippet> {
    return apiClient.get<Snippet>(`/snippets/${id}`);
  }

  async create(data: SnippetData): Promise<Snippet> {
    return apiClient.post<Snippet>("/snippets", data);
  }

  async update(id: string, data: Partial<SnippetData>): Promise<Snippet> {
    return apiClient.put<Snippet>(`/snippets/${id}`, data);
  }

  async delete(id: string): Promise<{ message: string }> {
    return apiClient.delete<{ message: string }>(`/snippets/${id}`);
  }

  async toggleFavourite(id: string): Promise<Snippet> {
    return apiClient.post<Snippet>(`/snippets/${id}/favourite`, {});
  }
}

export const snippetService = new SnippetService();
