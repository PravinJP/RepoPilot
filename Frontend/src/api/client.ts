const API_BASE_URL = 'https://repopilot-anfk.onrender.com';

export interface RepoResponse {
  id: number;
  url: string;
  status: string;
  file_count: number;
  local_path: string;
}

export interface QueryResponse {
  question: string;
  answer: string;
  sources: { file: string; lines: string }[];
}
export interface AuthResponse {
  access_token: string;
  token_type: string;
  email: string;
  user_id: number;
}

export const apiClient = {
  
  async ingestRepo(url: string): Promise<RepoResponse> {
    const response = await fetch(`${API_BASE_URL}/repos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Ingestion failed');
    }
    return response.json();
  },

  
  async queryRepo(repoId: number, question: string): Promise<QueryResponse> {
    const response = await fetch(`${API_BASE_URL}/repos/${repoId}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Query failed');
    }
    return response.json();
  },
  async signup(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Signup failed');
    }
    return response.json();
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Login failed');
    }
    return response.json();
  },

  async forgotPassword(email: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Request failed');
    }
  },
};