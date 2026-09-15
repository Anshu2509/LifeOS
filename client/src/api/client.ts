const API_BASE = ((import.meta as any).env?.VITE_API_URL ? `${(import.meta as any).env.VITE_API_URL}/api` : '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(public status: number, message: string, public data?: any) {
    super(message);
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('lifeos_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  let data: any = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const errorMsg =
      data.message ||
      data.error ||
      data.errors?.[0]?.message ||
      (typeof data === 'string' && data ? data : null) ||
      (response.status === 404 ? 'Requested item not found' :
       response.status === 409 ? (data.message || 'Item already exists') :
       response.status === 502 || response.status === 503 ? 'Server is warming up. Please wait a moment and try again.' :
       response.status === 500 ? (data.message || 'Server error occurred. Please try again.') :
       `Request failed with status ${response.status}`);

    throw new ApiError(response.status, errorMsg, data);
  }

  return data;
}

export const api = {
  get: <T>(url: string) => request<T>(url, { method: 'GET' }),
  post: <T>(url: string, body?: any) => request<T>(url, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(url: string, body?: any) => request<T>(url, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(url: string, body?: any) => request<T>(url, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(url: string) => request<T>(url, { method: 'DELETE' }),
};