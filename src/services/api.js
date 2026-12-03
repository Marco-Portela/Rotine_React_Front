const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function getToken() {
  return localStorage.getItem('rotine_token');
}

export function setToken(token) {
  localStorage.setItem('rotine_token', token);
}

export function setUserName(name) {
  if (name) {
    localStorage.setItem('rotine_user_name', name);
  }
}

export function getUserName() {
  return localStorage.getItem('rotine_user_name') || '';
}

export function clearToken() {
  localStorage.removeItem('rotine_token');
  localStorage.removeItem('rotine_user_name');
}

export async function apiRequest(endpoint, { method = 'GET', body } = {}) {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (response.status === 401 && token) {
    clearToken();
    window.location.reload();
    return;
  }

  if (!response.ok) {
    throw new Error(data.error || data.message || `Erro ${response.status} na requisição à API.`);
  }

  return data;
}