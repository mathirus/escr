import { CaseFile } from '../types';

const API_BASE = '/api';

export const api = {
  async getCases(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/cases`);
    return res.json();
  },

  async getCase(id: string): Promise<any> {
    const res = await fetch(`${API_BASE}/cases/${id}`);
    if (!res.ok) throw new Error('Case not found');
    return res.json();
  },

  async createCase(caseData: { id: string, title: string, jurisdiction: string, status: string, data: any }): Promise<{ id: string }> {
    const res = await fetch(`${API_BASE}/cases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(caseData),
    });
    return res.json();
  },

  async updateCase(id: string, caseData: { title: string, jurisdiction: string, status: string, data: any }): Promise<void> {
    await fetch(`${API_BASE}/cases/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(caseData),
    });
  },

  async deleteCase(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/cases/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to delete case');
    }
  },
};
