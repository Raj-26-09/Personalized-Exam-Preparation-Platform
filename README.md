# Exam Preparation Platform

Foundation for an AI-powered exam preparation platform. This repository contains a React/Vite frontend and FastAPI backend, prepared for future feature development.

## Structure

```text
frontend/    React 19, Vite, React Router, Tailwind CSS
backend/     FastAPI application package
datasets/    Source datasets
```

## Quick start

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at the URL shown by Vite (normally `http://localhost:5173`).

### Backend

```bash
cd backend
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API is available at `http://localhost:8000`; interactive docs are at `/docs`.

## Environment

Copy `.env.example` to `.env` at the repository root and adjust values as needed. The backend reads its configuration from this root file when available.

## Scope

This is setup only. Authentication, AI integration, MongoDB operations, and product business logic are deliberately not implemented.
