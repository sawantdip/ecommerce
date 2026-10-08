export function normalizeApiOrigin(value = '') {
  const origin = value.trim().replace(/\/+$/, '');
  if (!origin) return '';
  const url = new URL(origin);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) {
    throw Error('VITE_API_URL must be the backend origin, for example https://your-api.onrender.com (without /api).');
  }
  return url.origin;
}

const backendOrigin = normalizeApiOrigin(import.meta.env?.VITE_API_URL || '');
export const apiUrl = (path, origin = backendOrigin) => origin + '/api' + path;
export const assetUrl = (path, origin = backendOrigin) => path?.startsWith('/uploads/') ? origin + path : path;
