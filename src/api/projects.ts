import type { Project, ProjectPayload } from '../types'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, init)

  if (response.status === 204) {
    return undefined as T
  }

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message =
      payload.message ||
      (payload.errors && Object.values(payload.errors).flat().join(' ')) ||
      `Erro HTTP ${response.status}`
    throw new Error(message)
  }

  return payload as T
}

export async function listProjects(): Promise<Project[]> {
  const result = await request<{ data: Project[] }>('/projects')
  return result.data
}

export async function getProject(id: number): Promise<Project> {
  const result = await request<{ data: Project }>(`/projects/${id}`)
  return result.data
}

export async function createProject(payload: ProjectPayload): Promise<Project> {
  const result = await request<{ data: Project }>('/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  return result.data
}

export async function updateProject(
  id: number,
  payload: Partial<ProjectPayload>,
): Promise<Project> {
  const result = await request<{ data: Project }>(`/projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  return result.data
}

export async function deleteProject(id: number): Promise<void> {
  await request<void>(`/projects/${id}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  })
}

export async function uploadProjectModel(
  id: number,
  file: File,
): Promise<Project> {
  const form = new FormData()
  form.append('model', file)
  const result = await request<{ data: Project }>(`/projects/${id}/model`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: form,
  })
  return result.data
}

export async function uploadProjectPreview(
  id: number,
  blob: Blob,
): Promise<Project> {
  const form = new FormData()
  form.append('preview', blob, 'preview.png')
  const result = await request<{ data: Project }>(`/projects/${id}/preview`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: form,
  })
  return result.data
}
