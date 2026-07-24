import { api } from './apiClient';
import { LearningComponent } from '../models/LearningComponent';

interface ComponentResponse {
  items: LearningComponent[];
  totalCount: number;
}

export const fetchComponents = async (): Promise<LearningComponent[]> => {
  const response = await api.get<ComponentResponse>('/components');
  return response.data.items;
};
