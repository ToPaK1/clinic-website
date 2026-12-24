const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const getToken = () => localStorage.getItem("clinic_token");
export function saveSession(data) {
  if (data?.token) localStorage.setItem("clinic_token", data.token);
  if (data?.user) localStorage.setItem("clinic_user", JSON.stringify(data.user));
}
export function clearSession() {
  localStorage.removeItem("clinic_token");
  localStorage.removeItem("clinic_user");
}
export async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload;
}
