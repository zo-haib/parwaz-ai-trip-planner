# Parwaz AI ✈️

**Parwaz** (پرواز) means *flight* / *soaring* — Parwaz AI is an agentic AI trip
planner that turns a traveler's preferences into a complete, personalized
travel guide: flights, hotels, day-by-day itinerary, restaurants,
attractions, budget breakdown, packing list, and local tips.

This phase of the project is a **pure Python + LangChain backend** — no
FastAPI server and no frontend yet. It's built with clean, modular
architecture so a FastAPI backend and React frontend can be layered on top
later without restructuring.

## Tech stack

- Python 3.12+
- LangChain (tool-calling agent + `@tool` decorators)
- Google Gemini (`langchain-google-genai`)
- Pydantic v2 (typed models everywhere)
- python-dotenv
- Rich (terminal UI)
- SQLite (optional local trip history)

## Project structure

```text
ParwazAI/
├── app.py                     # CLI entry point (Rich terminal UI)
├── requirements.txt
├── .env.example
├── README.md
│
├── config/
│   └── settings.py            # Env config, supported countries, interests
├── agents/
│   └── planner_agent.py       # Tool-calling agent (used for AI Travel Chat)
├── prompts/
│   └── planner_prompt.py      # System prompt(s)
├── tools/                     # One LangChain tool per capability
│   ├── weather_tool.py
│   ├── flight_tool.py
│   ├── hotel_tool.py
│   ├── maps_tool.py
│   ├── attractions_tool.py
│   ├── restaurants_tool.py
│   ├── budget_tool.py
│   └── packing_tool.py
├── services/
│   ├── itinerary_service.py       # Orchestrates tools -> full Itinerary
│   └── recommendation_service.py  # Free-form AI Travel Chat session
├── models/
│   ├── trip_request.py        # TripRequest input model
│   └── itinerary.py           # Itinerary + all sub-models (output)
├── utils/
│   ├── helpers.py              # Shared LLM factory, JSON parsing
│   └── logger.py
└── data/
    └── sample_data.json
```

## Setup

```bash
# 1. Create and activate a virtual environment
uv venv && source .venv/bin/activate   # or: python -m venv .venv && source .venv/bin/activate

# 2. Install dependencies
uv pip install -r requirements.txt     # or: pip install -r requirements.txt

# 3. Configure your Gemini API key
cp .env.example .env
# then edit .env and set GOOGLE_API_KEY=your_real_key
# (get one at https://aistudio.google.com/apikey)

# 4. Run it
python app.py
```

## Features implemented

1. **AI Trip Generator** — full day-by-day itinerary (morning / afternoon /
   evening, estimated expenses, travel notes, reasoning).
2. **Hotel Recommendations** — matched to travel style and group type.
3. **Flight Suggestions** — cheapest / fastest / balanced options.
4. **Weather Information** — seasonal outlook + packing advice.
5. **Attractions** — museums, history, nature, shopping, hidden gems, etc.
6. **Restaurants** — local cuisine, dietary preference, street food, fine
   dining.
7. **Google-Maps-ready output** — `maps_tool` + `MapLocation` model produce
   `{name, latitude, longitude, address}` objects ready for a future map UI.
8. **Budget Planner** — category breakdown with totals and percentages.
9. **Packing List** — tailored to season, duration, and activities.
10. **Local Travel Tips** — scams, safety, emergency numbers, customs,
    tipping, phrases, SIM/internet advice.
11. **AI Travel Chat** — free-form Q&A ("What should I eat in Tokyo?"),
    powered by a LangChain tool-calling agent that decides which tools to
    call.

All prices, ratings, and weather figures come from the LLM's general
knowledge (no live external APIs are wired up yet) and are explicitly
labeled as **estimates** in both the prompts and the rendered report —
never presented as live, verified data.

## Highest-quality destination coverage (Phase 1)

France · Italy · Japan · Thailand · United Arab Emirates · Turkey ·
Malaysia · Singapore · United Kingdom · United States

Other destinations are still supported via the LLM's general knowledge,
with a note that coverage may be less detailed.

## Sample terminal interaction

```
$ python app.py

╭──────────────────────────────────────────────╮
│ Parwaz AI — your agentic AI trip planner      │
│ powered by LangChain + Google Gemini          │
╰──────────────────────────────────────────────╯

What would you like to do? [plan/chat/exit] (plan): plan

╭─────────────────────────╮
│ Let's plan your trip ✈️  │
╰─────────────────────────╯
Highest-quality countries: France, Italy, Japan, Thailand, ...
Destination country: Japan
City: Tokyo
Start date (YYYY-MM-DD): 2026-11-10
End date (YYYY-MM-DD): 2026-11-15
Number of travelers (1): 2
Total budget: 3000
Currency (e.g. USD, EUR, PKR) (USD): USD
Group type [Solo/Couple/Family/Friends] (Solo): Couple
Interest ideas: Adventure, Nature, Hiking, Beaches, ...
Interests (comma-separated): Food, History, Shopping, Photography
Hotel preference (Mid-range):
Food preference (No preference):
Transportation preference (Public transport):
Activity level [Relaxed/Moderate/Active/Intense] (Moderate):
Travel style [Budget/Mid-range/Luxury/Backpacker] (Mid-range):
Preferred language (English):

⠋ Parwaz AI is planning your trip...

# Parwaz AI Travel Guide — Tokyo, Japan

## Trip Summary
A 6-day mid-range trip to Tokyo for a couple, focused on food, history,
shopping, and photography, with a budget of 3000 USD (estimated)...

...

Save this trip to your local trip history? [y/n] (y): y
Saved trip #1 to data/parwaz_trips.db
```

## Roadmap (not built yet, by design)

- FastAPI backend exposing `services/itinerary_service.py` and
  `services/recommendation_service.py` as REST/streaming endpoints.
- React frontend consuming the Markdown report + `MapLocation` data for a
  live Google Maps view.
- PostgreSQL instead of SQLite, plus authentication.
- Real external APIs for flights, hotels, and weather to replace the
  LLM-estimated data.
