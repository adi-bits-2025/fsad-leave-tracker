# Database Notes

This project currently uses SQLite, which is file-based and does not require Docker.

Default database URL is in `backend/.env.example`:

`DATABASE_URL=sqlite:///../db/app.db`

This creates/uses the SQLite file at:

`db/app.db`

If needed later, this folder can be used for Docker DB setup, but it is intentionally empty for now.
