import axios from 'axios';
import { Amendement } from '../types/amendement';
import { ApiResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

class AmendementAPI {
  async getAmendementsByTexte(texteRef: string, limit = 100, offset = 0): Promise<Amendement[]> {
    try {
      const response = await api.get<ApiResponse<Amendement[]>>(`/amendements/texte/${texteRef}`, {
        params: { limit, offset },
      });
      return response.data.data || [];
    } catch (error) {
      console.error('⚠️ Error fetching amendements:', error);
      return [];
    }
  }

  async getAmendementByUid(uid: string): Promise<Amendement | null> {
    try {
      const response = await api.get<ApiResponse<Amendement>>(`/amendements/${uid}`);
      return response.data.data;
    } catch (error) {
      console.error('⚠️ Error fetching amendement:', error);
      return null;
    }
  }

  async getAmendementsByVote(voteId: number): Promise<Amendement[]> {
    try {
      const response = await api.get<ApiResponse<Amendement[]>>(`/amendements/vote/${voteId}`);
      return response.data.data || [];
    } catch (error) {
      console.error('⚠️ Error fetching amendements by vote:', error);
      return [];
    }
  }
}

export default new AmendementAPI();
