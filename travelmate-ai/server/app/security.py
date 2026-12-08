
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.database import create_supabase_client

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme)
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required."
        )

    token = credentials.credentials

    try:
        client = create_supabase_client()
        response = client.auth.get_user(token)
        user = response.user

        if user is None:
            raise ValueError("Invalid user")

        return {
            "id": str(user.id),
            "email": user.email,
            "access_token": token
        }

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired access token."
        )


def get_user_database(
    current_user: dict = Depends(get_current_user)
):
    return create_supabase_client(current_user["access_token"])
