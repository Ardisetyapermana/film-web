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

export async function fetchSemuaFilm() {
  const response = await fetch(`${API_BASE_URL}/film`);
  if (!response.ok) {
    throw new Error(`Gagal memuat daftar film (HTTP ${response.status}).`);
  }
  return response.json();
}

export async function createFilmApi(payload) {
  const response = await fetch(`${API_BASE_URL}/film`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(data?.message || `Gagal menyimpan film (HTTP ${response.status}).`);
  }
  return data;
}

export async function updateFilmApi(id, payload) {
  const response = await fetch(`${API_BASE_URL}/film/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(data?.message || `Gagal memperbarui film (HTTP ${response.status}).`);
  }
  return data;
}

export async function deleteFilmApi(id) {
  const response = await fetch(`${API_BASE_URL}/film/${id}`, {
    method: 'DELETE',
  });
  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(data?.message || `Gagal menghapus film (HTTP ${response.status}).`);
  }
  return data;
}
