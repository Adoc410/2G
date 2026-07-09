"""
Google OAuth 2.0 authentication for Afriassist Platform.
Adapted from HealthBot AI implementation.
"""
import json
import urllib.parse
import urllib.request
import os

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "413765536279-ckigc3n2l4ocpa0gricfkav1n8gg7nm8.apps.googleusercontent.com")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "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")
REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:3000/auth/callback")

SCOPES = [
    "openid",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
]

AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN_URL = "https://oauth2.googleapis.com/token"
USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo"
TOKENINFO_URL = "https://oauth2.googleapis.com/tokeninfo"


def get_google_auth_url() -> str:
    """Generate the Google OAuth authorization URL."""
    params = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": REDIRECT_URI,
        "response_type": "code",
        "scope": " ".join(SCOPES),
        "access_type": "offline",
        "prompt": "select_account",
    }
    return AUTH_URL + "?" + urllib.parse.urlencode(params)


def exchange_code_for_token(code: str) -> dict:
    """Exchange authorization code for access token."""
    data = urllib.parse.urlencode({
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "code": code,
        "grant_type": "authorization_code",
        "redirect_uri": REDIRECT_URI,
    }).encode()

    req = urllib.request.Request(TOKEN_URL, data=data, method="POST")
    req.add_header("Content-Type", "application/x-www-form-urlencoded")

    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read())


def get_user_info(access_token: str) -> dict:
    """Fetch user profile from Google using access token."""
    req = urllib.request.Request(USERINFO_URL)
    req.add_header("Authorization", f"Bearer {access_token}")
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read())


def verify_google_id_token(id_token: str) -> dict:
    """
    Verify a Google ID token (used when frontend sends credential directly).
    This is what @react-oauth/google sends as `credential`.
    """
    url = f"{TOKENINFO_URL}?id_token={id_token}"
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read())

    # Verify audience matches our client ID
    if data.get("aud") != GOOGLE_CLIENT_ID:
        raise ValueError("Token audience mismatch — invalid client ID")

    return {
        "id": data.get("sub"),
        "email": data.get("email"),
        "name": data.get("name"),
        "picture": data.get("picture"),
        "email_verified": data.get("email_verified") == "true",
    }