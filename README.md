# GovAssist AI

**An Autonomous Government Certificate & Welfare Assistant**

GovAssist AI is an AI-powered e-Governance assistant that helps Indian citizens discover the most suitable government certificates and welfare schemes based on their profile. It uses a **single AI agent** architecture — the Government Assistance Agent — to understand queries, analyze profiles, check eligibility, and provide personalized recommendations.

![Tech Stack](https://img.shields.io/badge/Next.js-15+-black?style=flat-square&logo=next.js)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat-square&logo=fastapi)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb)
![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=flat-square)

---

## Features

- **Landing Page** — Modern, responsive government portal design
- **Authentication** — Secure login/register via Clerk
- **Citizen Profile** — Age, gender, occupation, income, education, community, state, district
- **Single AI Agent** — Government Assistance Agent powered by Groq (Llama)
- **Eligibility Checker** — Rule-based analysis across 12+ schemes
- **Smart Recommendations** — AI explanations, required documents, next steps
- **Recommendation History** — Track past sessions
- **Dark/Light Theme** — Light as default with system preference support
- **Responsive Design** — Mobile-first layout

---

## Architecture

```
Login/Register (Clerk)
        ↓
Complete Profile
        ↓
Government Assistance Agent (Single Agent)
        ↓
Analyze Profile → Check Eligibility → Recommend Schemes
        ↓
Display Documents & Next Steps → Recommendation Dashboard
```

### Single Agent Design

| Agent | Responsibilities |
|-------|-----------------|
| **Government Assistance Agent** | Understand queries, analyze profile, check eligibility, recommend schemes, explain results, list documents, guide citizens |

> This project intentionally uses **one AI agent** — no multi-agent orchestration.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15+, React 19, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion |
| Backend | FastAPI, Python 3.11+ |
| Database | MongoDB Atlas (in-memory fallback for local dev) |
| Authentication | Clerk |
| AI | Groq API (Llama 3.3 70B) |
| Deployment | Vercel (Frontend), Render (Backend) |

---

## Project Structure

```
Agentverse_Single_Agent/
├── frontend/                  # Next.js application
│   ├── app/
│   │   ├── page.tsx           # Landing page
│   │   ├── dashboard/         # Dashboard
│   │   ├── profile/           # Citizen profile form
│   │   ├── recommendations/   # AI recommendation interface
│   │   ├── history/           # Recommendation history
│   │   ├── settings/          # Theme & system settings
│   │   └── sign-in/           # Clerk auth pages
│   ├── components/
│   │   ├── ui/                # shadcn/ui components
│   │   ├── layout/            # Navbar, etc.
│   │   └── recommendation-card.tsx
│   └── lib/                   # API client, constants, utils
├── backend/                   # FastAPI application
│   ├── app/
│   │   ├── main.py            # App entry point
│   │   ├── auth.py            # Clerk JWT verification
│   │   ├── database.py        # MongoDB + in-memory fallback
│   │   ├── data/schemes.py    # 12 government schemes
│   │   ├── services/
│   │   │   ├── ai_agent.py    # Government Assistance Agent
│   │   │   └── eligibility.py # Rule-based eligibility engine
│   │   └── routes/api.py      # REST API endpoints
│   └── requirements.txt
├── .env.example
└── README.md
```

---

## Database Collections

| Collection | Purpose |
|-----------|---------|
| `users` | User references (via Clerk ID) |
| `profiles` | Citizen profile data |
| `schemes` | Government scheme definitions |
| `recommendations` | Active recommendation sessions |
| `recommendation_history` | Past recommendation records |

---

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.11+
- MongoDB Atlas account (optional — uses in-memory DB if unavailable)
- Clerk account ([clerk.com](https://clerk.com))
- Groq API key ([console.groq.com](https://console.groq.com))

### 1. Clone & Configure

```bash
git clone <repository-url>
cd Agentverse_Single_Agent
cp .env.example .env
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env with your MongoDB URI, Groq API key, and Clerk JWKS URL
```

Start the backend:

```bash
uvicorn app.main:app --reload --port 8000
```

API docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local with your Clerk keys and API URL
```

Start the frontend:

```bash
npm run dev
```

App: [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

### Frontend (`frontend/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_API_URL` | Backend API URL (default: `http://localhost:8000`) |

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `GROQ_API_KEY` | Groq API key for Llama model |
| `CLERK_SECRET_KEY` | Clerk secret for JWT verification |
| `CLERK_JWKS_URL` | Clerk JWKS endpoint URL |
| `CORS_ORIGINS` | Allowed frontend origins |
| `ENVIRONMENT` | `development` or `production` |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/schemes` | List all schemes |
| GET | `/api/profile` | Get user profile |
| POST | `/api/profile` | Create/update profile |
| POST | `/api/eligibility/check` | Check eligibility |
| POST | `/api/recommendations` | Get AI recommendations |
| GET | `/api/recommendations/history` | Get recommendation history |

---

## Deployment

### Frontend (Vercel)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Set root directory to `frontend`
4. Add environment variables from `.env.example`
5. Deploy

### Backend (Render)

1. Create a new Web Service on [Render](https://render.com)
2. Set root directory to `backend`
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables
6. Deploy

---

## Schemes Covered

- Birth Certificate
- Income Certificate
- Caste Certificate
- Domicile Certificate
- PM-KISAN
- PM Jan Dhan Yojana
- PM Awas Yojana (PMAY)
- Ayushman Bharat (PM-JAY)
- PM SVANidhi
- National Scholarship Portal
- PM-Kisan Maan Dhan
- Indira Gandhi Widow Pension

---

## License

MIT License — Built for e-Governance accessibility.
