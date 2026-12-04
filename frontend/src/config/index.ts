// Central runtime configuration (values come from frontend/.env).
export const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || "http://localhost:8181").replace(/\/$/, "");
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || `${BACKEND_URL}/api`).replace(/\/$/, "");

// Build an absolute URL for a file stored under Django's MEDIA_ROOT.
export const mediaUrl = (path) => {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  const clean = String(path).replace(/^\/+/, "");
  return `${BACKEND_URL}/${clean.startsWith("media/") ? "" : "media/"}${clean}`;
};
