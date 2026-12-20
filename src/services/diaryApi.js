/** @format */

import { requestJson } from './httpClient';

export function fetchSemuaDiary() {
  return requestJson('/diary');
}

export function createDiaryApi(payload) {
  return requestJson('/diary', {
    method: 'POST',
    body: payload,
    includeAuth: true,
  });
}

export function updateDiaryApi(id, payload) {
  return requestJson(`/diary/${id}`, {
    method: 'PATCH',
    body: payload,
    includeAuth: true,
  });
}

export function deleteDiaryApi(id) {
  return requestJson(`/diary/${id}`, {
    method: 'DELETE',
    includeAuth: true,
  });
}
