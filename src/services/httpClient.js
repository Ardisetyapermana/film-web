/** @format */

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const AUTH_STORAGE_KEY = 'cinelist_auth_token';

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getStoredAuthToken() {
  try {
    return sessionStorage.getItem(AUTH_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

async function parseJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function requestJson(
  path,
  { method = 'GET', body, token, includeAuth = false, networkErrorMessage } = {},
) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const activeToken =
    token !== undefined ? token : includeAuth ? getStoredAuthToken() : '';
  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(
      networkErrorMessage ||
        `Tidak dapat terhubung ke server backend (${API_BASE_URL}). Pastikan backend NestJS sedang berjalan.`,
      0,
    );
  }

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const pesan = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message;
    throw new ApiError(
      pesan || `Permintaan gagal (HTTP ${response.status}).`,
      response.status,
    );
  }

  return data;
}
