import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface ProviderConfig {
  provider: string;
  model: string;
  api_key?: string;
  endpoint_url?: string;
  region?: string;
  aws_access_key_id?: string;
  aws_secret_access_key?: string;
  aws_session_token?: string;
  bedrock_api_key?: string;
}

export interface IngestRequest {
  source: 'text' | 'file' | 'jira' | 'jira_cached';
  payload: Record<string, unknown>;
  provider_config?: ProviderConfig;
}

export interface IngestResponse {
  session_id: string;
}

export interface StatusResponse {
  phase: string;
  progress: number;
  missing_fields: string[];
  requirements?: Record<string, unknown>;
}

export interface RecommendResponse {
  feasibility: string;
  recommendations: Array<{
    pattern_id: string;
    reasoning: string;
  }>;
  tech_stack: string[];
  reasoning: string;
}

export const ingestRequirements = async (data: IngestRequest) => {
  const response = await apiClient.post<IngestResponse>('/ingest', data);
  return response.data;
};

export const getSessionStatus = async (sessionId: string) => {
  const response = await apiClient.get<StatusResponse>(`/status/${sessionId}`);
  return response.data;
};

export const getRecommendations = async (sessionId: string, topK = 3) => {
  const response = await apiClient.post<RecommendResponse>('/recommend', {
    session_id: sessionId,
    top_k: topK,
  });
  return response.data;
};

export const testProvider = async (config: ProviderConfig) => {
  const response = await apiClient.post<{ ok: boolean; message: string }>('/providers/test', config);
  return response.data;
};

export interface ModelInfo {
  id: string;
  name: string;
  description?: string;
  capabilities?: string[];
}

export const getAvailableModels = async (config: ProviderConfig) => {
  const response = await apiClient.post<{ ok: boolean; message: string; models: ModelInfo[] }>('/providers/models', config);
  return response.data;
};

export default apiClient;
