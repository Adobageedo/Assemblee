import axios from 'axios';
import { Vote, VoteDetail, ApiResponse } from '../types';
import { mockVotes, mockVoteDetail, mockDates } from '../data/mockData';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

class VoteAPI {
  async getAllVotes(limit = 100, offset = 0): Promise<Vote[]> {
    try {
      const response = await api.get<ApiResponse<Vote[]>>(`/votes`, {
        params: { limit, offset },
      });
      // Si pas de données, utiliser les mock
      if (!response.data.data || response.data.data.length === 0) {
        console.warn('⚠️ No votes from API, using mock data');
        return mockVotes;
      }
      return response.data.data;
    } catch (error) {
      console.warn('⚠️ API error, using mock data:', error);
      return mockVotes;
    }
  }

  async getAvailableDates(): Promise<string[]> {
    try {
      const response = await api.get<ApiResponse<string[]>>(`/votes/dates`);
      // Si pas de données, utiliser les mock
      if (!response.data.data || response.data.data.length === 0) {
        console.warn('⚠️ No dates from API, using mock data');
        return mockDates;
      }
      return response.data.data;
    } catch (error) {
      console.warn('⚠️ API error, using mock data:', error);
      return mockDates;
    }
  }

  async getVotesByDate(date: string): Promise<Vote[]> {
    try {
      const response = await api.get<ApiResponse<Vote[]>>(`/votes/by-date/${date}`);
      // Si pas de données, utiliser les mock
      if (!response.data.data || response.data.data.length === 0) {
        console.warn('⚠️ No votes for this date, using mock data');
        return mockVotes;
      }
      return response.data.data;
    } catch (error) {
      console.warn('⚠️ API error, using mock data:', error);
      return mockVotes;
    }
  }

  async getVoteDetail(voteId: number): Promise<VoteDetail> {
    try {
      const response = await api.get<ApiResponse<VoteDetail>>(`/votes/${voteId}`);
      return response.data.data;
    } catch (error) {
      console.warn('⚠️ API error, using mock data:', error);
      return { ...mockVoteDetail, id: voteId };
    }
  }
}

export default new VoteAPI();
