import os
import secrets
from typing import Optional

from fastapi import Header, HTTPException


def require_admin(x_admin_token: Optional[str] = Header(default=None)):
    """Guard maintenance routes with the ADMIN_TOKEN environment variable.

    Without ADMIN_TOKEN the routes stay open for local development, but are
    disabled on Render so a missing setting never exposes them publicly.
    """
    expected = os.getenv("ADMIN_TOKEN")
    if not expected:
        if os.getenv("RENDER"):
            raise HTTPException(status_code=503, detail="Set ADMIN_TOKEN to enable maintenance actions.")
        return
    if not x_admin_token or not secrets.compare_digest(x_admin_token.encode(), expected.encode()):
        raise HTTPException(status_code=401, detail="Wrong or missing admin password.")
