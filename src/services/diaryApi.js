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

export async function fetchSemuaDiary() {
  const response = await fetch(`${API_BASE_URL}/diary`);
  if (!response.ok) {
    throw new Error(`Gagal memuat diary tontonan (HTTP ${response.status}).`);
  }
  return response.json();
}

export async function createDiaryApi(payload) {
  const response = await fetch(`${API_BASE_URL}/diary`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(
      data?.message || `Gagal mencatat entri diary (HTTP ${response.status}).`,
    );
  }
  return data;
}

export async function updateDiaryApi(id, payload) {
  const response = await fetch(`${API_BASE_URL}/diary/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(
      data?.message || `Gagal memperbarui entri diary (HTTP ${response.status}).`,
    );
  }
  return data;
}

export async function deleteDiaryApi(id) {
  const response = await fetch(`${API_BASE_URL}/diary/${id}`, {
    method: 'DELETE',
  });
  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(
      data?.message || `Gagal menghapus entri diary (HTTP ${response.status}).`,
    );
  }
  return data;
}
