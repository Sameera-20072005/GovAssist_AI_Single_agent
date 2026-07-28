const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface Profile {
  user_id: string;
  age: number;
  gender: string;
  occupation: string;
  income: number;
  education: string;
  community: string;
  state: string;
  district: string;
  created_at?: string;
  updated_at?: string;
}

export interface SchemeRecommendation {
  scheme_id: string;
  scheme_name: string;
  category: string;
  type: string;
  eligible: boolean;
  reasons: string[];
  explanation: string;
  required_documents: string[];
  benefits: string;
  next_steps: string[];
  application_url: string;
}

export interface RecommendationResponse {
  user_id: string;
  query: string;
  profile_summary: string;
  recommendations: SchemeRecommendation[];
  total_eligible: number;
  total_schemes_checked: number;
  agent_message: string;
  created_at: string;
}

export interface RecommendationHistoryItem {
  id: string;
  user_id: string;
  query: string;
  total_eligible: number;
  recommendations: SchemeRecommendation[];
  created_at: string;
}

export interface Scheme {
  scheme_id: string;
  name: string;
  description: string;
  category: string;
  type: string;
  benefits: string;
  required_documents: string[];
  application_url: string;
}

class ApiClient {
  private baseUrl: string;
  private getToken: (() => Promise<string | null>) | null = null;
  private userId: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setAuth(getToken: () => Promise<string | null>, userId?: string) {
    this.getToken = getToken;
    this.userId = userId || null;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (this.getToken) {
      const token = await this.getToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
    }

    if (this.userId) {
      headers["X-User-Id"] = this.userId;
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: "Request failed" }));
      throw new Error(error.detail || `HTTP ${response.status}`);
    }

    return response.json();
  }

  getProfile() {
    return this.request<Profile>("/api/profile");
  }

  saveProfile(data: Omit<Profile, "user_id" | "created_at" | "updated_at">) {
    return this.request<Profile>("/api/profile", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  getSchemes() {
    return this.request<{ schemes: Scheme[]; total: number }>("/api/schemes");
  }

  getRecommendations(query: string = "") {
    return this.request<RecommendationResponse>("/api/recommendations", {
      method: "POST",
      body: JSON.stringify({ query, include_ai_explanation: true }),
    });
  }

  checkEligibility() {
    return this.request<{ results: SchemeRecommendation[]; total_eligible: number; total_checked: number }>(
      "/api/eligibility/check",
      { method: "POST" }
    );
  }

  getHistory() {
    return this.request<{ history: RecommendationHistoryItem[]; total: number }>(
      "/api/recommendations/history"
    );
  }

  getHistoryDetail(id: string) {
    return this.request<RecommendationHistoryItem>(`/api/recommendations/history/${id}`);
  }

  healthCheck() {
    return this.request<{ status: string; database: string }>("/health");
  }
}

export const api = new ApiClient(API_BASE);
