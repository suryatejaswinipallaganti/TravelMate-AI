
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const languageCodes = {
  English: "en",
  Hindi: "hi",
  Telugu: "te",
  Tamil: "ta",
  Spanish: "es",
  French: "fr",
  Japanese: "ja",
  Chinese: "zh",
  German: "de",
  Korean: "ko",
  Arabic: "ar",
  Portuguese: "pt",
  Russian: "ru",
  Italian: "it",
  Bengali: "bn",
  Malayalam: "ml",
  Kannada: "kn",
  Marathi: "mr",
};

export async function translateText(text, from, to) {
  if (!text.trim()) {
    throw new Error("Enter some text first.");
  }

  const sourceLanguage =
    from === "Auto detect" || !from
      ? "auto"
      : languageCodes[from] || from;

  const targetLanguage = languageCodes[to] || to;

  try {
    const response = await fetch(`${API_BASE_URL}/api/translate/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        source_language: sourceLanguage,
        target_language: targetLanguage,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail || "Translation failed. Please try again."
      );
    }

    return data.translated_text;
  } catch (error) {
    throw new Error(error.message || "Unable to connect to translation server.");
  }
}
