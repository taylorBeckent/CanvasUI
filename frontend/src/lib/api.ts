const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  avatar: string | null;
  bio: string | null;
  created_at: string;
}

export interface Article {
  id: number;
  title: string;
  content: string;
  summary: string | null;
  cover_image: string | null;
  tags: string | null;
  is_published: boolean;
  author_id: number;
  author_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArticleListItem {
  id: number;
  title: string;
  summary: string | null;
  cover_image: string | null;
  tags: string | null;
  is_published: boolean;
  author_name: string | null;
  created_at: string;
}

export interface PaginatedArticles {
  items: ArticleListItem[];
  total: number;
  page: number;
  page_size: number;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 204) return undefined as T;

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  register: (data: { username: string; email: string; password: string }) =>
    request<{ access_token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { username: string; password: string }) =>
    request<{ access_token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getMe: () => request<User>("/api/auth/me"),

  updateMe: (data: { avatar?: string; bio?: string }) =>
    request<User>("/api/auth/me", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  getArticles: (page = 1, pageSize = 10, tag?: string) => {
    let url = `/api/articles?page=${page}&page_size=${pageSize}`;
    if (tag) url += `&tag=${encodeURIComponent(tag)}`;
    return request<PaginatedArticles>(url);
  },

  getArticle: (id: number) => request<Article>(`/api/articles/${id}`),

  createArticle: (data: {
    title: string;
    content: string;
    summary?: string;
    cover_image?: string;
    tags?: string;
    is_published?: boolean;
  }) =>
    request<Article>("/api/articles", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateArticle: (
    id: number,
    data: Partial<{
      title: string;
      content: string;
      summary: string;
      cover_image: string;
      tags: string;
      is_published: boolean;
    }>
  ) =>
    request<Article>(`/api/articles/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteArticle: (id: number) =>
    request<void>(`/api/articles/${id}`, { method: "DELETE" }),

  getUserArticles: (userId: number) =>
    request<ArticleListItem[]>(`/api/articles/author/${userId}`),
};
