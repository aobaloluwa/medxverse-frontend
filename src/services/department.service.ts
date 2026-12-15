import { API_BASE_URL, getAuthHeaders } from './appointment.service';

export interface Department {
  _id: string;
  hospitalId: string;
  name: string;
  code?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const departmentService = {
  async getDepartments(): Promise<Department[]> {
    const res = await fetch(`${API_BASE_URL}/departments`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Failed to fetch departments');
    }
    return json.data || [];
  },

  async createDepartment(data: { name: string; code?: string; description?: string }): Promise<Department> {
    const res = await fetch(`${API_BASE_URL}/departments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Failed to create department');
    }
    return json.data;
  },

  async updateDepartment(id: string, data: { name?: string; code?: string; description?: string; isActive?: boolean }): Promise<Department> {
    const res = await fetch(`${API_BASE_URL}/departments/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Failed to update department');
    }
    return json.data;
  },

  async deleteDepartment(id: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/departments/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Failed to delete department');
    }
  },
};
