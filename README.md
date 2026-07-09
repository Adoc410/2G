# 🌿 Afriassist Platform

**Connecting Farmers & Learners** — Bridging the digital divide in villages with limited internet access via SMS, USSD, and AI.

---

## 🏗️ Architecture

```
afriassist/
├── backend/          # Python FastAPI
│   ├── main.py       # All routes: auth, AI, SMS, USSD, voice, email
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/         # Next.js 14 (TypeScript + Tailwind)
    ├── src/app/
    │   ├── login/    # Google OAuth login page
    │   ├── dashboard/ # Home dashboard with stats
    │   ├── chat/     # AI Agent chat interface
    │   ├── sms/      # SMS compose & send
    │   └── ussd/     # USSD menu simulator
    ├── src/components/
    │   └── Navbar.tsx # Mobile bottom nav + top header
    └── src/lib/
        ├── api.ts    # Axios client with JWT interceptors
        └── auth.tsx  # Auth context + Google login
```

---

## ⚡ Tech Stack

| Layer | Tech |
|-------|------|
| Backend | Python · FastAPI · Uvicorn |
| Frontend | Next.js 14 · TypeScript · Tailwind CSS |
| Auth | Google OAuth 2.0 · JWT |
| AI | Claude (claude-sonnet-4-6) via Anthropic API |
| SMS/USSD/Voice | Africa's Talking SDK |
| Email | SMTP (Gmail app password) |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Africa's Talking account (free sandbox at africastalking.com)
- Anthropic API key (console.anthropic.com)
- Google OAuth credentials (console.cloud.google.com)

---

### 1. Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your keys (see section below)

# Run
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000
API docs at: http://localhost:8000/docs

---

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your keys

# Run
npm run dev
```

Frontend runs at: http://localhost:3000

---

## 🔑 Environment Variables

### Backend `.env`

```env
# Google OAuth (from console.cloud.google.com)
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret

# JWT (generate: python -c "import secrets; print(secrets.token_hex(32))")
JWT_SECRET=your-64-char-random-secret

# Anthropic AI (from console.anthropic.com)
ANTHROPIC_API_KEY=sk-ant-your-key

# Africa's Talking (from africastalking.com → Sandbox)
AT_USERNAME=sandbox
AT_API_KEY=your_sandbox_api_key
AT_VOICE_NUMBER=+256000000000

# Email (Gmail: enable 2FA → App Passwords → generate)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your-16-char-app-password

# CORS
FRONTEND_URL=http://localhost:3000
```

### Frontend `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
```

---

## 🔧 Google OAuth Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create project → APIs & Services → Credentials
3. Create OAuth 2.0 Client ID → Web Application
4. Authorized JavaScript origins: `http://localhost:3000`
5. Authorized redirect URIs: `http://localhost:3000`
6. Copy Client ID to both `.env` files

---

## 📱 Africa's Talking Setup

1. Sign up at [africastalking.com](https://africastalking.com)
2. Go to Sandbox → Settings → API Key
3. Use `sandbox` as USERNAME for testing
4. Test SMS: use the Simulator in the AT dashboard
5. For USSD: register a service code (sandbox gives you one)

**USSD Callback URL** (set in AT dashboard):
```
https://your-domain.com/ussd
```
For local testing, use [ngrok](https://ngrok.com):
```bash
ngrok http 8000
# Then set: https://abc123.ngrok.io/ussd
```

---

## 🤖 AI Agent

The AI assistant is powered by Claude (claude-sonnet-4-6) with a custom system prompt specialized for:
- Agricultural guidance (crops, pests, soil, irrigation)
- Market prices and weather advice  
- Educational resources for rural learners
- Afriassist platform guidance

Conversations maintain context per user session. Reset available from the chat interface.

---

## 📡 API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/google` | Exchange Google credential for JWT |
| GET | `/auth/me` | Get current user |

### AI
| Method | Path | Description |
|--------|------|-------------|
| POST | `/ai/chat` | Send message to AI agent |
| DELETE | `/ai/chat/reset` | Clear conversation history |

### SMS
| Method | Path | Description |
|--------|------|-------------|
| POST | `/sms/send` | Send SMS via Africa's Talking |
| POST | `/sms/bulk` | Bulk SMS to multiple numbers |

### USSD
| Method | Path | Description |
|--------|------|-------------|
| POST | `/ussd` | USSD menu handler (AT callback) |

### Voice
| Method | Path | Description |
|--------|------|-------------|
| POST | `/voice/call` | Initiate voice call |
| POST | `/voice/callback` | AT voice IVR callback |

### Email
| Method | Path | Description |
|--------|------|-------------|
| POST | `/email/send` | Send email via SMTP |

---

## 🗺️ Implementation Roadmap

### Phase 1 & 2 — Launch & Expand (Months 0–9)
- [x] Core platform (this codebase)
- [ ] Deploy backend to Railway / Render
- [ ] Deploy frontend to Vercel
- [ ] Connect real Africa's Talking production account
- [ ] Add PostgreSQL database (replace in-memory stores)
- [ ] Add user management & roles

### Phase 3 — Partner & Scale (Months 10–18)
- [ ] Multi-language support (Swahili, Luganda, Hausa)
- [ ] Partner API integrations (weather services, market data)
- [ ] Bulk USSD campaign management
- [ ] Analytics dashboard

### Phase 4 — Grow & Improve (Beyond 18 months)
- [ ] WhatsApp Business API integration
- [ ] Offline PWA for field workers
- [ ] AI fine-tuning on African farming data
- [ ] Regional expansion toolkit

---

## 📦 Production Deployment

### Backend (Railway / Render)
```bash
# Procfile
web: uvicorn main:app --host 0.0.0.0 --port $PORT
```

### Frontend (Vercel)
```bash
npm run build
# Deploy via Vercel CLI or GitHub integration
```

### Database (Supabase / PostgreSQL)
Replace the in-memory `users_db`, `messages_db`, `conversations_db` dicts in `main.py` with SQLAlchemy + PostgreSQL for persistence.

---

## 📞 Contact

**Afriassist Team** · info@afriassist.org

*Bridging the digital divide — one SMS at a time.*
