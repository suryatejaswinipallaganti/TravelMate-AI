
from supabase import create_client, Client
from app.config import settings


def create_supabase_client(access_token: str | None = None) -> Client:
    client = create_client(
        settings.supabase_url,
        settings.supabase_publishable_key
    )

    # Attach the logged-in user's JWT so Supabase RLS
    # policies apply to database operations.
    if access_token:
        client.postgrest.auth(access_token)

    return client
