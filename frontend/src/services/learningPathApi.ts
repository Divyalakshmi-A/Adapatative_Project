import { api } from './apiClient';

export interface LearningPathPayload {
  name: string;
  jsonData: string;
}

export interface LearningPathResponse {
  id: number;
  name: string;
  jsonData: string;
}

export const createLearningPath = async (payload: LearningPathPayload) => {
  const response = await api.post<LearningPathResponse>('/learning-paths', payload);
  return response.data;
};

export const updateLearningPath = async (id: number, payload: LearningPathPayload) => {
  const response = await api.put<LearningPathResponse>(`/learning-paths/${id}`, payload);
  return response.data;
};

export const loadLatestLearningPath = async () => {
  const response = await api.get<LearningPathResponse>('/learning-paths/latest');
  return response.data;
};
