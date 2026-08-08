<div align="center">

# ✈️ Parwaz AI
### *Agentic AI Trip Planner — Backend*

**پرواز** — meaning *flight* or *soaring* — Parwaz AI turns a traveler's dreams,
budget, and preferences into a complete, personalized travel guide in seconds.

<p>
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/LangChain-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white" />
  <img src="https://img.shields.io/badge/Google_Gemini-8E75B2?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Python_3.12+-3776AB?style=for-the-badge&logo=python&logoColor=white" />
</p>

<p>
  <img src="https://img.shields.io/badge/status-active_development-brightgreen?style=flat-square" />
  <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" />
  <img src="https://img.shields.io/badge/docs-Swagger%20%7C%20ReDoc-orange?style=flat-square" />
</p>

</div>

---

## 🌍 What is Parwaz AI?

Parwaz AI is a **production-ready FastAPI backend** that wraps an **agentic
LangChain + Google Gemini** travel-planning engine behind clean, secure,
well-documented REST APIs.

Tell it where you're going, when, with whom, and what you love — it hands
back flights, hotels, a day-by-day itinerary, restaurants, attractions, a
full budget breakdown, a packing list, and local tips, all tailored to you.

> 🧠 **Under the hood:** a tool-calling LangChain agent orchestrates eight
> specialized AI tools (weather, flights, hotels, maps, attractions,
> restaurants, budget, packing) to assemble one coherent, realistic plan —
> never a generic template.

---

## ✨ Highlights

| | |
|---|---|
| 🤖 **Agentic AI Core** | LangChain tool-calling agent + Google Gemini generate the full itinerary end-to-end |
| 🔐 **JWT Auth** | Access + refresh tokens, bcrypt hashing, rotation & revocation |
| 🗺️ **Google-Maps-ready output** | Every location ships with `{name, lat, lng, address}` |
| 💾 **Trip History** | Every generated plan can be saved, listed, updated, deleted |
| ⭐ **Favorites** | Save hotels, restaurants, attractions, or whole trips |
| 💸 **Budget Intelligence** | Category-by-category breakdown with totals & percentages |
| 📦 **Consistent API Contract** | Every response follows one `{success, message, data}` shape |
| 🛡️ **Centralized Error Handling** | Predictable `{success:false, error_code}` errors, always |
| 📚 **Auto-generated Docs** | Swagger UI + ReDoc, out of the box |
| 🧱 **Clean Architecture** | API → Service → Repository → Model, fully decoupled from the AI layer |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U[👤 Traveler] -->|HTTPS| API[FastAPI Routes]
    API --> SVC[Services<br/>business logic]
    SVC --> REPO[Repositories<br/>data access]
    REPO --> DB[(PostgreSQL)]
    SVC --> AI[AI Adapter<br/>app.ai.langchain_agent]
    AI --> AGENT[🤖 LangChain<br/>Tool-Calling Agent]
    AGENT --> TOOLS[Weather · Flights · Hotels<br/>Attractions · Restaurants<br/>Budget · Packing · Maps]
    AGENT --> GEMINI[✨ Google Gemini]
```

**Request flow, end to end:**

```
Traveler request → FastAPI endpoint → Planner Service → LangChain Agent
    → Gemini + Tools → Structured Itinerary → Save Trip → JSON response
```

---

## 📁 Project Structure

```text
parwaz-backend/
│
├── app/
│   ├── main.py                  🚀 App entrypoint
│   │
│   ├── api/                     🌐 Route handlers
│   │   ├── auth.py                  register · login · refresh · logout
│   │   ├── users.py                 profile
│   │   ├── trips.py                 saved-trip CRUD
│   │   ├── planner.py               🤖 AI generation endpoint
│   │   ├── favorites.py             saved items
│   │   ├── recommendations.py       popular · trending · by country
│   │   └── health.py                liveness · version
│   │
│   ├── core/                    ⚙️ config · database · security · logging
│   ├── models/                  🗄️ SQLAlchemy ORM models
│   ├── schemas/                 📐 Pydantic request/response contracts
│   ├── repositories/            🔍 data access layer
│   ├── services/                🧠 business logic
│   ├── ai/                      🤖 LangChain agent + adapter
│   ├── middleware/               🔌 request logging, etc.
│   ├── utils/                   🛠️ shared helpers
│   └── tests/                   ✅ pytest suite
│
├── migrations/                  🧬 Alembic migrations
├── .env.example
├── requirements.txt
├── alembic.ini
└── README.md
```

---

## 🚀 Quickstart

### 1️⃣ Clone & set up a virtual environment

```bash
git clone <your-repo-url> parwaz-backend
cd parwaz-backend
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate
```

### 2️⃣ Install dependencies

```bash
pip install -r requirements.txt
```

### 3️⃣ Configure environment variables

```bash
cp .env.example .env
```

```dotenv
# .env
DATABASE_URL=postgresql+psycopg://user:password@localhost:5432/parwaz_ai
SECRET_KEY=change-me-to-something-random
GOOGLE_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.0-flash
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 4️⃣ Run database migrations

```bash
alembic upgrade head
```

### 5️⃣ Launch 🚀

```bash
uvicorn app.main:app --reload
```

Your API is now live at **http://127.0.0.1:8000**

| Resource | URL |
|---|---|
| 📘 Swagger UI | `http://127.0.0.1:8000/docs` |
| 📗 ReDoc | `http://127.0.0.1:8000/redoc` |
| ❤️ Health check | `http://127.0.0.1:8000/health` |

---

## 🔌 API at a Glance

<details>
<summary><strong>🔐 Authentication</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Create an account |
| `POST` | `/auth/login` | Get an access + refresh token pair |
| `POST` | `/auth/refresh` | Rotate tokens |
| `POST` | `/auth/logout` | Revoke a refresh token |
| `GET` | `/users/me` | Current user profile |
| `PATCH` | `/users/me` | Update profile |

</details>

<details>
<summary><strong>🤖 AI Planner</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/planner/generate` | Generate a full AI itinerary — flights, hotels, day-by-day plan, budget, weather, packing list, local tips |

</details>

<details>
<summary><strong>🧳 Trips</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/trips` | List your saved trips |
| `GET` | `/trips/{id}` | Get one trip |
| `POST` | `/trips` | Save a trip |
| `PATCH` | `/trips/{id}` | Edit a trip |
| `DELETE` | `/trips/{id}` | Delete a trip |

</details>

<details>
<summary><strong>⭐ Favorites & 💡 Recommendations</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/favorites` | List favorites |
| `POST` | `/favorites` | Save a favorite |
| `DELETE` | `/favorites/{id}` | Remove a favorite |
| `GET` | `/recommendations/popular` | Popular picks |
| `GET` | `/recommendations/trending` | Trending picks |
| `GET` | `/recommendations/country/{country}` | Country-specific picks |

</details>

**Every response follows one predictable shape:**

```jsonc
// ✅ Success
{ "success": true, "message": "Trip generated successfully", "data": { ... } }

// ❌ Error
{ "success": false, "message": "Trip not found", "error_code": "TRIP_NOT_FOUND" }
```

---

## 🧠 Tech Stack

<table>
<tr>
<td valign="top" width="33%">

**Backend**
- FastAPI
- SQLAlchemy 2.0 (async)
- Alembic
- Pydantic v2
- python-jose · Passlib
- SlowAPI rate limiting

</td>
<td valign="top" width="33%">

**AI**
- LangChain (tool-calling agent)
- Google Gemini
- 8 custom planning tools

</td>
<td valign="top" width="33%">

**Data & Ops**
- PostgreSQL
- Rich structured logging
- Pytest + httpx TestClient
- Swagger / ReDoc

</td>
</tr>
</table>

---

## 🗺️ Roadmap

- [ ] 🌦️ Live weather via OpenWeather
- [ ] ✈️ Live flights via Amadeus
- [ ] 🏨 Live hotels via Booking.com
- [ ] 💳 Stripe payments
- [ ] 📧 Email notifications
- [ ] 🐳 Docker + Compose
- [ ] ⚡ Redis caching
- [ ] 🔄 Celery background jobs
- [ ] 🔌 WebSockets for live planner progress
- [ ] 🌐 Multi-language report generation

---

<div align="center">

### Built for travelers who'd rather be soaring than spreadsheet-planning ✈️

**Parwaz AI** · *fly further, plan less*

</div>
