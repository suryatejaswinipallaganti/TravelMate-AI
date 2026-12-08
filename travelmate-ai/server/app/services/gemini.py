
import logging

from google import genai
from google.genai import types

from app.config import settings

logger = logging.getLogger(__name__)

# Temporary service errors for which fallback is appropriate.
RETRYABLE_STATUS_CODES = {
    408, 429, 500, 502, 503, 504, 529
}


def _generate(
    client,
    model: str,
    prompt: str,
    system_instruction: str,
    max_output_tokens: int
) -> str:

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.2,
            max_output_tokens=max_output_tokens
        )
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    return response.text.strip()


def generate_gemini_response(
    prompt: str,
    system_instruction: str,
    max_output_tokens: int = 1024
) -> str:

    if not settings.gemini_api_key:
        raise RuntimeError("Gemini API key is not configured.")

    primary_model = settings.gemini_model
    fallback_model = settings.gemini_fallback_model

    client = genai.Client(
        api_key=settings.gemini_api_key
    )

    try:
        # First attempt: primary model
        try:
            return _generate(
                client,
                primary_model,
                prompt,
                system_instruction,
                max_output_tokens
            )

        except Exception as primary_error:

            status_code = getattr(primary_error, "code", None)

            # Do not fallback for authentication,
            # invalid model names, or other permanent errors.
            if (
                status_code not in RETRYABLE_STATUS_CODES
                or not fallback_model
                or fallback_model == primary_model
            ):
                raise

            logger.warning(
                "Primary Gemini model %s failed with status %s. "
                "Trying fallback model %s.",
                primary_model,
                status_code,
                fallback_model
            )

            # Second attempt: fallback model
            return _generate(
                client,
                fallback_model,
                prompt,
                system_instruction,
                max_output_tokens
            )

    except Exception:
        logger.exception("Gemini API request failed.")
        raise

    finally:
        client.close()
