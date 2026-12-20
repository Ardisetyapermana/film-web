/** @format */

import { requestJson } from './httpClient';

export function fetchSemuaFilm() {
  return requestJson('/film');
}

export function createFilmApi(payload) {
  return requestJson('/film', {
    method: 'POST',
    body: payload,
    includeAuth: true,
  });
}

export function updateFilmApi(id, payload) {
  return requestJson(`/film/${id}`, {
    method: 'PATCH',
    body: payload,
    includeAuth: true,
  });
}

export function deleteFilmApi(id) {
  return requestJson(`/film/${id}`, {
    method: 'DELETE',
    includeAuth: true,
  });
}
