/** @format */

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function parseJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function loginAkun(username, password) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke server backend (http://localhost:3000). Pastikan backend NestJS sedang berjalan.',
    );
  }

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(data?.message || `Login gagal (HTTP ${response.status}).`);
  }
  return data;
}

export async function ekstrakFilmDenganAi(teks, accessToken) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/ai/ekstrak-film`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify({ teks }),
    });
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke server backend AI (http://localhost:3000). Pastikan backend NestJS sedang berjalan.',
    );
  }

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const pesan = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message;
    throw new Error(
      pesan || `Permintaan ekstraksi AI gagal (HTTP ${response.status}).`,
    );
  }

  return data;
}

export async function rekomendasiFilmDenganAi(preferensi, accessToken) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/ai/rekomendasi`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify({ preferensi }),
    });
  } catch {
    throw new Error(
      'Tidak dapat terhubung ke server backend AI (http://localhost:3000). Pastikan backend NestJS sedang berjalan.',
    );
  }

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const pesan = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message;
    throw new Error(
      pesan || `Permintaan rekomendasi AI gagal (HTTP ${response.status}).`,
    );
  }

  return data;
}
