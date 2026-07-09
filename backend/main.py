from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
from typing import Optional, List
import os
import jwt
import hashlib
import africastalking
from datetime import datetime, timedelta
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import anthropic

from auth.google_oauth import (
    get_google_auth_url,
    exchange_code_for_token,
    get_user_info,
    verify_google_id_token,
)

app = FastAPI(title="Afriassist API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        os.getenv("FRONTEND_URL", "http://localhost:3000"),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Config ────────────────────────────────────────────────────
SECRET_KEY = os.getenv("JWT_SECRET", "afriassist-dev-secret-change-in-production")
ALGORITHM = "HS256"
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
AT_USERNAME = os.getenv("AT_USERNAME", "sandbox")
AT_API_KEY = os.getenv("AT_API_KEY", "")
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASS = os.getenv("SMTP_PASS", "")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")

# ─── Africa's Talking Init ──────────────────────────────────────
africastalking.initialize(AT_USERNAME, AT_API_KEY)
sms = africastalking.SMS
voice = africastalking.Voice

# ─── Anthropic client ──────────────────────────────────────────
claude_client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)

# ─── In-memory stores (replace with PostgreSQL in production) ───
users_db = {}
messages_db = []
conversations_db = {}

# ─── Models ────────────────────────────────────────────────────
class GoogleTokenRequest(BaseModel):
    credential: str  # Google ID token from @react-oauth/google

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class SMSRequest(BaseModel):
    phone: str
    message: str

class AIMessageRequest(BaseModel):
    message: str

class EmailRequest(BaseModel):
    to: str
    subject: str
    body: str

# ─── Auth Helpers ───────────────────────────────────────────────
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def create_token(user_data: dict) -> str:
    safe = {k: v for k, v in user_data.items() if k != "password_hash"}
    payload = {**safe, "exp": datetime.utcnow() + timedelta(days=7)}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(request: Request):
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

def upsert_google_user(google_info: dict) -> dict:
    """Create or update a user from Google profile data."""
    user_id = f"google_{google_info['id']}"
    user = {
        "id": user_id,
        "email": google_info["email"],
        "name": google_info["name"],
        "picture": google_info.get("picture"),
        "role": "user",
        "auth": "google",
    }
    users_db[user_id] = user
    return user

# ─── Auth Routes ────────────────────────────────────────────────

@app.get("/auth/google/url")
async def google_auth_url():
    """Get the Google OAuth redirect URL (for redirect-based flow)."""
    return {"url": get_google_auth_url()}


@app.get("/auth/google/callback")
async def google_callback(code: str, request: Request):
    """
    Handle Google OAuth redirect callback.
    Google redirects here with ?code=... after user approves.
    """
    try:
        token_data = exchange_code_for_token(code)
        access_token = token_data.get("access_token")
        if not access_token:
            raise HTTPException(status_code=400, detail="No access token from Google")

        google_info = get_user_info(access_token)
        if not google_info.get("email"):
            raise HTTPException(status_code=400, detail="No email from Google")

        user = upsert_google_user({
            "id": google_info.get("sub", google_info.get("id", "")),
            "email": google_info["email"],
            "name": google_info.get("name", google_info["email"].split("@")[0]),
            "picture": google_info.get("picture"),
        })

        token = create_token(user)
        # Redirect to frontend with token
        return RedirectResponse(
            url=f"{FRONTEND_URL}/auth/callback?token={token}"
        )
    except Exception as e:
        return RedirectResponse(
            url=f"{FRONTEND_URL}/login?error={str(e)}"
        )


@app.post("/auth/google")
async def google_token_login(body: GoogleTokenRequest):
    """
    Verify Google ID token sent directly from frontend (@react-oauth/google).
    This is the popup/one-tap flow — no redirect needed.
    """
    try:
        google_info = verify_google_id_token(body.credential)
        user = upsert_google_user(google_info)
        token = create_token(user)
        return {"token": token, "user": user}
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Google login failed: {str(e)}")


@app.post("/auth/register")
async def register(body: RegisterRequest):
    for u in users_db.values():
        if u.get("email") == body.email:
            raise HTTPException(status_code=400, detail="Email already registered.")

    user_id = f"email_{hashlib.md5(body.email.encode()).hexdigest()}"
    user = {
        "id": user_id,
        "email": body.email,
        "name": body.name,
        "picture": None,
        "role": "user",
        "auth": "email",
        "password_hash": hash_password(body.password),
    }
    users_db[user_id] = user
    return {"status": "created", "email": body.email}


@app.post("/auth/login")
async def email_login(body: LoginRequest):
    found = None
    for u in users_db.values():
        if u.get("email") == body.email and u.get("auth") == "email":
            found = u
            break

    if not found or found.get("password_hash") != hash_password(body.password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_token(found)
    safe_user = {k: v for k, v in found.items() if k != "password_hash"}
    return {"token": token, "user": safe_user}


@app.get("/auth/me")
async def get_me(user=Depends(get_current_user)):
    return user

# ─── AI Agent ───────────────────────────────────────────────────
AGENT_SYSTEM_PROMPT = """You are Afriassist AI, a helpful educational assistant for learners in rural Africa.

Your specialties:
- Educational guidance: courses, study tips, subject help, learning resources
- Digital literacy: helping new learners navigate technology
- Skill development: vocational training, community programs
- Platform support: helping users understand Afriassist via SMS and USSD

Keep responses:
- Concise and clear (many users have basic phones)
- Encouraging and supportive for first-time learners
- Practical and actionable
- In simple English (if user writes in local language, respond helpfully)

You represent the Afriassist Platform which bridges the digital divide through USSD and SMS.
"""

@app.post("/ai/chat")
async def ai_chat(body: AIMessageRequest, user=Depends(get_current_user)):
    user_id = user["id"]
    if user_id not in conversations_db:
        conversations_db[user_id] = []

    conversations_db[user_id].append({"role": "user", "content": body.message})
    history = conversations_db[user_id][-20:]

    response = claude_client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        system=AGENT_SYSTEM_PROMPT,
        messages=history,
    )

    assistant_msg = response.content[0].text
    conversations_db[user_id].append({"role": "assistant", "content": assistant_msg})
    return {"reply": assistant_msg}


@app.delete("/ai/chat/reset")
async def reset_chat(user=Depends(get_current_user)):
    conversations_db[user["id"]] = []
    return {"status": "reset"}

# ─── SMS Routes ─────────────────────────────────────────────────
@app.post("/sms/send")
async def send_sms(body: SMSRequest, user=Depends(get_current_user)):
    try:
        response = sms.send(body.message, [body.phone])
        messages_db.append({
            "type": "sms", "to": body.phone, "message": body.message,
            "sent_by": user["email"], "timestamp": datetime.utcnow().isoformat(),
        })
        return {"status": "sent", "response": str(response)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"SMS failed: {str(e)}")

# ─── USSD Route ─────────────────────────────────────────────────
@app.post("/ussd")
async def ussd_handler(request: Request):
    form = await request.form()
    text = form.get("text", "")

    if text == "":
        response = "CON Welcome to Afriassist\n1. Learning resources\n2. Course information\n3. Study tips\n4. Contact support"
    elif text == "1":
        response = "CON Learning Resources:\n1. Digital literacy\n2. Vocational skills\n3. Language courses\n4. Science & Math"
    elif text == "1*1":
        response = "END Digital Literacy: Text LEARN DIGITAL to 40101 to start your free course. Topics: internet basics, email, safety online."
    elif text == "2":
        response = "CON Courses:\n1. Available courses\n2. Enroll via SMS\n3. Check progress"
    elif text == "2*1":
        response = "END Available: Digital Literacy, English, Math Basics, Vocational Skills. Text COURSES to 40101 for full list."
    elif text == "3":
        response = "END Study Tips: 1) Study 30 mins daily. 2) Take notes. 3) Review before sleep. Text TIPS to 40101 for weekly tips."
    elif text == "4":
        response = "END Contact Afriassist: SMS HELP to 40101 or email info@afriassist.org. We respond within 24 hours."
    else:
        response = "END Thank you for using Afriassist. Text HELP to 40101 for assistance."

    return response

# ─── Email Route ────────────────────────────────────────────────
@app.post("/email/send")
async def send_email(body: EmailRequest, user=Depends(get_current_user)):
    try:
        msg = MIMEMultipart()
        msg["From"] = SMTP_USER
        msg["To"] = body.to
        msg["Subject"] = body.subject
        msg.attach(MIMEText(body.body, "html"))
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASS)
            server.sendmail(SMTP_USER, body.to, msg.as_string())
        return {"status": "sent", "to": body.to}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Email failed: {str(e)}")

# ─── Dashboard Stats ────────────────────────────────────────────
@app.get("/dashboard/stats")
async def get_stats(user=Depends(get_current_user)):
    return {
        "total_users": len(users_db),
        "messages_sent": len(messages_db),
        "active_conversations": len(conversations_db),
        "sms_count": sum(1 for m in messages_db if m["type"] == "sms"),
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "Afriassist API"}