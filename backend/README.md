# Backend Setup (FastAPI + SQLite)

1. Open a terminal in `backend/`
2. Create venv: `python3 -m venv .venv`
3. Activate venv:
   - macOS/Linux: `source .venv/bin/activate`
4. Install deps: `pip install -r requirements.txt`
5. Create `.env` from `.env.example`
6. Start server: `uvicorn app.main:app --reload`

Note: `app.main:app` assumes you will create `app/main.py` with a FastAPI `app` instance.

SQLite runs as a file-based database and does not require Docker.

With the current setup, the SQLite file is stored at:

`db/app.db`
