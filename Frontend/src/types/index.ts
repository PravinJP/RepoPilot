export interface Repo {
  id: string;
  name: string;
  files: number;
  chunks: number;
  status: 'pending' | 'ready' | 'failed';
}

export interface EvidenceChunk {
  id: string;
  filePath: string;
  lines: string;
  content: string;
  distance: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: EvidenceChunk[];
}

export interface RepoMetadata {
  id: number;
  name: string;
  url: string;
}