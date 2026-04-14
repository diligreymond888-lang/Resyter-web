/**
 * Netlify Function: profile
 * Handles saving and loading profiles via Netlify Blobs.
 *
 * Routes (via netlify.toml redirects):
 *   POST /api/profile          → create/update profile, returns { id }
 *   GET  /api/profile/:id      → load profile by ID
 */

import { getStore } from '@netlify/blobs';

/* ── helpers ── */
function generateId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 16; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

function jsonResponse(statusCode, body, headers = {}) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      ...headers,
    },
    body: JSON.stringify(body),
  };
}

/* ── size guard: ~4 MB JSON limit ── */
const MAX_BYTES = 4 * 1024 * 1024;

export const handler = async (event) => {
  /* Handle CORS preflight */
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' }, body: '' };
  }

  const store = getStore('profiles');

  /* ══════════════════════════════════════
     POST /api/profile  — Save profile
  ══════════════════════════════════════ */
  if (event.httpMethod === 'POST') {
    let data;
    try {
      data = JSON.parse(event.body || '{}');
    } catch {
      return jsonResponse(400, { error: 'invalid JSON' });
    }

    /* Size check */
    const bodySize = Buffer.byteLength(event.body || '', 'utf8');
    if (bodySize > MAX_BYTES) {
      return jsonResponse(413, { error: 'profile too large (max 4MB). try smaller images.' });
    }

    /* Use existing ID or generate a new one */
    let id = data._id && /^[A-Za-z0-9]{16}$/.test(data._id) ? data._id : generateId();
    delete data._id; /* don't store the _id field inside the blob */

    data._savedAt = new Date().toISOString();

    try {
      await store.setJSON(id, data);
    } catch (err) {
      console.error('Blob set error:', err);
      return jsonResponse(500, { error: 'failed to save profile' });
    }

    return jsonResponse(200, { id, savedAt: data._savedAt });
  }

  /* ══════════════════════════════════════
     GET /api/profile/:id  — Load profile
  ══════════════════════════════════════ */
  if (event.httpMethod === 'GET') {
    /* Extract ID from path: /.netlify/functions/profile/:id */
    const pathParts = (event.path || '').split('/').filter(Boolean);
    const id = pathParts[pathParts.length - 1];

    if (!id || !/^[A-Za-z0-9]{16}$/.test(id)) {
      return jsonResponse(400, { error: 'invalid profile ID' });
    }

    let profile;
    try {
      profile = await store.get(id, { type: 'json' });
    } catch (err) {
      console.error('Blob get error:', err);
      return jsonResponse(500, { error: 'failed to load profile' });
    }

    if (!profile) {
      return jsonResponse(404, { error: 'profile not found' });
    }

    return jsonResponse(200, profile);
  }

  return jsonResponse(405, { error: 'method not allowed' });
};
