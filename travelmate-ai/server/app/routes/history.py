
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.security import get_current_user, get_user_database


router = APIRouter()


class HistoryRequest(BaseModel):
    source_text: str = Field(min_length=1, max_length=5000)
    translated_text: str = Field(min_length=1, max_length=5000)
    source_language: str
    target_language: str


@router.get("/")
def get_history(
    limit: int = 50,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_user_database)
):

    limit = max(1, min(limit, 100))

    try:
        result = (
            db.table("translation_history")
            .select("*")
            .order("created_at", desc=True)
            .limit(limit)
            .execute()
        )

        return {"history": result.data}

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve translation history."
        )


@router.post("/")
def save_history(
    data: HistoryRequest,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_user_database)
):

    try:
        result = db.table("translation_history").insert({
            "user_id": current_user["id"],
            "source_text": data.source_text,
            "translated_text": data.translated_text,
            "source_language": data.source_language,
            "target_language": data.target_language
        }).execute()

        return {"message": "History saved successfully", "data": result.data}

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to save translation history."
        )


@router.delete("/{history_id}")
def delete_history(
    history_id: str,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_user_database)
):

    try:
        result = (
            db.table("translation_history")
            .delete()
            .eq("id", history_id)
            .eq("user_id", current_user["id"])
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="History record not found."
            )

        return {"message": "History deleted successfully"}

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to delete history."
        )
