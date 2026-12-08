
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from app.services.gemini import generate_gemini_response
from app.rate_limit import limiter

router = APIRouter()


class TranslationRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)
    source_language: str = "auto"
    target_language: str = Field(min_length=1, max_length=60)


class TranslationResponse(BaseModel):
    translated_text: str


@router.post("/", response_model=TranslationResponse)
@limiter.limit("15/minute")
def translate_text(
    request: Request,
    data: TranslationRequest
):
    prompt = f"""
    Translate the following text from
    {data.source_language} to {data.target_language}.

    Text:
    {data.text}

    Return only the translated text.
    Preserve the original meaning and tone.
    """

    try:
        translated = generate_gemini_response(
            prompt=prompt,
            system_instruction=(
                "You are a professional multilingual translator. "
                "Provide accurate and natural translations."
            ),
            max_output_tokens=2048
        )

        return TranslationResponse(
            translated_text=translated
        )

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Translation service is temporarily unavailable."
        )
