
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field

from app.security import get_current_user
from app.services.gemini import generate_gemini_response
from app.rate_limit import limiter


router = APIRouter()


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=3000)
    language: str = "English"


class ChatResponse(BaseModel):
    answer: str


@router.post("/", response_model=ChatResponse)
@limiter.limit("10/minute")
def chatbot(
    request: Request,
    data: ChatRequest,
    current_user: dict = Depends(get_current_user)
):

    prompt = f"""
    User question: {data.question}

    Respond in: {data.language}

    Provide helpful, clear and practical travel advice.
    """

    try:
        answer = generate_gemini_response(
            prompt=prompt,
            system_instruction=(
                "You are TravelMate AI, a helpful tourist assistant. "
                "Help users with destinations, travel planning, "
                "local culture, transportation and travel tips. "
                "Do not invent real-time information."
            ),
            max_output_tokens=1500
        )

        return ChatResponse(answer=answer)

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Chatbot service is temporarily unavailable."
        )
