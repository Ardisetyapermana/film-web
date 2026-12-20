/** @format */

import { requestJson } from './httpClient';

export function loginAkun(username, password) {
  return requestJson('/auth/login', {
    method: 'POST',
    body: { username, password },
  });
}

export function ekstrakFilmDenganAi(teks, accessToken) {
  return requestJson('/ai/ekstrak-film', {
    method: 'POST',
    body: { teks },
    token: accessToken,
    includeAuth: true,
  });
}

export function rekomendasiFilmDenganAi(preferensi, accessToken) {
  return requestJson('/ai/rekomendasi', {
    method: 'POST',
    body: { preferensi },
    token: accessToken,
    includeAuth: true,
  });
}
