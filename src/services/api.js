const API_URL = 'http://localhost:3000';

function getToken() {
  return localStorage.getItem('rotine_token');
}

export function setToken(token) {
  localStorage.setItem('rotine_token', token);
}

export function clearToken() {
  localStorage.removeItem('rotine_token');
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
  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    clearToken();
    window.location.reload();
    return;
  }

  if (!response.ok) {
    throw new Error(data.error || data.message || 'Erro na requisição à API.');
  }

  return data;
}