
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

// General API request
export async function apiRequest(endpoint, options = {}) {
  const token = options.token;
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || `API error: ${response.status}`);
  }

  return data;
}

// 1. Translation
export async function translateAPI(text, from, to) {
  return apiRequest("/api/translate/", {
    method: "POST",
    body: JSON.stringify({
      text,
      source_language: from,
      target_language: to,
    }),
  });
}

// 2. AI chatbot
export async function chatbotAPI(message) {
  return apiRequest("/api/chatbot/", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

// 3. Tourist places
export async function placesAPI(location) {
  return apiRequest(
    `/api/places/?location=${encodeURIComponent(location)}`
  );
}

// 4. Save translation history
export async function saveHistoryAPI(item, token) {
  return apiRequest("/api/history/", {
    method: "POST",
    token,
    body: JSON.stringify(item),
  });
}

// 5. Get translation history
export async function getHistoryAPI(token) {
  return apiRequest("/api/history/", { token });
}
