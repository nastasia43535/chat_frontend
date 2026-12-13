import { API_BASE, STORAGE_KEYS } from "./config.js";

async function request(path, options = {}) { //path = '/auth/register'
  const token = localStorage.getItem(STORAGE_KEYS.token);
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    throw new Error("Сервер недоступен. Проверьте, запущен ли backend.");
  }

  if (!response.ok) {
    let detail = `Ошибка ${response.status}`;
    try {
      const data = await response.json();
      if (typeof data.detail === "string") detail = data.detail;
      else if (Array.isArray(data.detail)) detail = data.detail.map((e) => e.msg).join("; ");
    } catch {
      /* тело не JSON — оставляем статус */
    }
    throw new Error(detail);
  }

  return response.status === 204 ? null : response.json();
}

export const api = {
  register: (email, password) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ email, password }) }),

  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),

  createSession: () => request("/chat/session", { method: "POST" }),
 
  sendMessage: (sessionId, text) =>
    request("/chat/message", {
      method: "POST",
      body: JSON.stringify({ session_id: sessionId, text }),
    }),

  getHistory: (sessionId) => request(`/chat/history/${sessionId}`),
};