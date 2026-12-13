import { BOT_DELAY_MS, STORAGE_KEYS } from "./config.js";
import { api } from "./api.js";
import { clearAuth, getToken, saveToken } from "./auth.js";
import {
  clearInput,
  clearMessages,
  focusInput,
  getInputValue,
  renderMessage,
  setTyping,
  showAuthError,
  toggleScreens,
} from "./ui.js";

const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const authError = document.getElementById("authError");
const messageInput = document.getElementById("messageInput");

let sessionId = Number(localStorage.getItem(STORAGE_KEYS.sessionId)) || null;

/* ---------- Валидация формы авторизации ---------- */
function validateAuthForm() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!email) return "Введите email.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Некорректный email.";
  if (!password) return "Введите пароль.";
  if (password.length < 6) return "Пароль должен быть не короче 6 символов.";
  return null;
}

function validateMessage(text) {
  if (!text) return "Сообщение не может быть пустым.";
  if (text.length > 1000) return "Сообщение слишком длинное (макс. 1000 символов).";
  return null;
}

/* ---------- Авторизация ---------- */
async function handleAuth(isRegister) {
  authError.textContent = "";
  const error = validateAuthForm();
  if (error) {
    authError.textContent = error;
    return;
  }
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  try {
    const data = isRegister
      ? await api.register(email, password)
      : await api.login(email, password);
    saveToken(data.access_token);
    await enterChat();
  } catch (e) {
    authError.textContent = e.message;
  }
}

document.getElementById("loginBtn").addEventListener("click", () => handleAuth(false));
document.getElementById("registerBtn").addEventListener("click", () => handleAuth(true));

/* ---------- Выход ---------- */
document.getElementById("logoutBtn").addEventListener("click", () => {
  clearAuth();
  sessionId = null;
  clearMessages();
  clearInput();
  showAuthError("");
  toggleScreens(false);
});

/* ---------- Вход в чат ---------- */
async function enterChat() {
  toggleScreens(true);
  clearMessages();
  try {
    const history = await loadHistory();
    history.forEach((m) => renderMessage(m.sender, m.text));
  } catch {
    localStorage.removeItem(STORAGE_KEYS.sessionId);
    sessionId = null;
  }
}

async function loadHistory() {
  if (!sessionId) return [];
  return api.getHistory(sessionId);
}

async function ensureSession() {
  if (sessionId) return sessionId;
  const s = await api.createSession();
  sessionId = s.id;
  localStorage.setItem(STORAGE_KEYS.sessionId, String(sessionId));
  return sessionId;
}

/* ---------- Отправка сообщения ---------- */
async function sendMessage() {
  const text = getInputValue();
  const error = validateMessage(text);
  if (error) {
    if (text.length > 1000) {
      renderMessage("bot", error);
      clearInput();
    }
    return;
  }

  clearInput();
  renderMessage("user", text);
  setTyping(true);
  messageInput.disabled = true;
  document.getElementById("sendBtn").disabled = true;

  try {
    const sid = await ensureSession();
    await new Promise((r) => setTimeout(r, BOT_DELAY_MS));
    const reply = await api.sendMessage(sid, text);
    renderMessage("bot", reply.text);
  } catch (e) {
    renderMessage("bot", `Ошибка: ${e.message}`);
  } finally {
    setTyping(false);
    focusInput();
  }
}

document.getElementById("sendBtn").addEventListener("click", (e) => {
  e.preventDefault();
  sendMessage();
});

messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

/* ---------- Очистка чата ---------- */
document.getElementById("clearBtn").addEventListener("click", () => {
  clearMessages();
  localStorage.removeItem(STORAGE_KEYS.sessionId);
  sessionId = null;
  focusInput();
});

/* ---------- Старт ---------- */
if (getToken()) {
  enterChat();
} else {
  toggleScreens(false);
}