const messagesEl = document.getElementById("messagesEl");
const typingEl = document.getElementById("typingEl");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");

export function renderMessage(sender, text) {
  const bubble = document.createElement("div");
  bubble.className = `msg msg--${sender}`;
  bubble.textContent = text;
  messagesEl.appendChild(bubble);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

export function setTyping(active) {
  typingEl.classList.toggle("hidden", !active);
  messageInput.disabled = active;
  sendBtn.disabled = active;
  clearBtn.disabled = active;
  if (active) {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }
}

export function clearMessages() {
  messagesEl.innerHTML = "";
}

export function getInputValue() {
  return messageInput.value.trim();
}

export function clearInput() {
  messageInput.value = "";
}

export function focusInput() {
  messageInput.focus();
}

export function showAuthError(text) {
  document.getElementById("authError").textContent = text;
}

export function toggleScreens(isAuthorized) {
  document.getElementById("authScreen").classList.toggle("hidden", isAuthorized);
  document.getElementById("chatScreen").classList.toggle("hidden", !isAuthorized);
  if (isAuthorized) focusInput();
}