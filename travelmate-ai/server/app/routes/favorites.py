
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.security import get_current_user, get_user_database


router = APIRouter()


class FavoriteRequest(BaseModel):
    source_text: str = Field(min_length=1, max_length=5000)
    translated_text: str = Field(min_length=1, max_length=5000)
    source_language: str
    target_language: str


@router.get("/")
def get_favorites(
    current_user: dict = Depends(get_current_user),
    db=Depends(get_user_database)
):

    try:
        result = (
            db.table("favorites")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {"favorites": result.data}

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve favorites."
        )


@router.post("/")
def add_favorite(
    data: FavoriteRequest,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_user_database)
):

    try:
        result = db.table("favorites").insert({
            "user_id": current_user["id"],
            "source_text": data.source_text,
            "translated_text": data.translated_text,
            "source_language": data.source_language,
            "target_language": data.target_language
        }).execute()

        return {
            "message": "Favorite added successfully",
            "data": result.data
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to add favorite."
        )


@router.delete("/{favorite_id}")
def delete_favorite(
    favorite_id: str,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_user_database)
):

    try:
        result = (
            db.table("favorites")
            .delete()
            .eq("id", favorite_id)
            .eq("user_id", current_user["id"])
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="Favorite not found."
            )

        return {"message": "Favorite deleted successfully"}

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to delete favorite."
        )
