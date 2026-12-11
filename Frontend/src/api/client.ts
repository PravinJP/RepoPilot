const API_BASE_URL = 'http://127.0.0.1:8000';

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

export const apiClient = {
  // 1. Kick off ingestion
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

  // 2. Ask a question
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
  }
};