
import { Injectable } from '@angular/core';
import { getAuth } from 'firebase/auth';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  private readonly apiUrl =
  'https://huestudio-ai-wall-paint-visualizer.onrender.com/api/projects';

  private async getHeaders(): Promise<HeadersInit> {
    const user = getAuth().currentUser;

    if (!user) {
      throw new Error('Please login first');
    }

    const token = await user.getIdToken();

    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  // Save project
  async saveProject(name: string, projectData: unknown) {
    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: await this.getHeaders(),
      body: JSON.stringify({ name, projectData })
    });

    return this.handleResponse(response);
  }

  // Get saved projects
  async getProjects() {
    const response = await fetch(this.apiUrl, {
      method: 'GET',
      headers: await this.getHeaders()
    });

    return this.handleResponse(response);
  }

  // Update project
  async updateProject(
    id: string,
    name: string,
    projectData: unknown
  ) {
    const response = await fetch(`${this.apiUrl}/${id}`, {
      method: 'PUT',
      headers: await this.getHeaders(),
      body: JSON.stringify({ name, projectData })
    });

    return this.handleResponse(response);
  }

  // Delete project
  async deleteProject(id: string) {
    const response = await fetch(`${this.apiUrl}/${id}`, {
      method: 'DELETE',
      headers: await this.getHeaders()
    });

    return this.handleResponse(response);
  }

  // Handle API responses
  private async handleResponse(response: Response) {
    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || 'Something went wrong'
      );
    }

    return data;
  }
}
