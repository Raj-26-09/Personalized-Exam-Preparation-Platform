<<<<<<< HEAD
# Exam Preparation Platform

An AI-powered exam preparation platform built to dynamically adapt to a student's baseline familiarity, curate personalized study plans, and provide insightful analytics. 

This repository contains a full-stack application featuring a highly interactive React/Vite frontend natively communicating with a robust FastAPI backend.

## Architecture

- **Frontend**: React 19, Vite, React Router, Context API, Tailwind CSS variables (Dark/Light themes). Native CSS histograms and layouts (No external component/charting dependencies).
- **Backend**: FastAPI, Pydantic, Python 3.12. Designed with an extensible data layer ready for MongoDB persistence.
- **State Management**: Frontend leverages Context API with deep `localStorage` persistence to ensure seamless reloading and data retention across long study sessions.

## Structure

```text
frontend/    React frontend (Pages, Components, Context, Routing, Services)
backend/     FastAPI application (Routers, Services, Schemas, Models)
data/        Excel workbooks, schema documentation, and data pipeline folders
```

## Quick Start

### 1. Backend Setup

```bash
cd backend
python -m venv .venv
# On Windows: .venv\Scripts\activate
# On Mac/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
The API is available at `http://localhost:8000`. Interactive OpenAPI documentation is accessible at `/docs`.

### 2. Frontend Setup

In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
The frontend runs at the URL shown by Vite (normally `http://localhost:5173`).

## Environment Variables
Copy `.env.example` to `.env` in the root repository.
Ensure that `VITE_API_URL` on the frontend aligns with your FastAPI host.

## Current Workflow & Features

This platform demonstrates a complete end-to-end academic preparation workflow:
1. **Landing & Authentication**
2. **Exam Selection**
3. **Multi-step Onboarding Wizard**
4. **Topic Familiarity Assessment**: Dynamic testing to gauge baseline skills.
5. **AI Category Prediction**: Categorizes users (e.g., Beginner, Advanced).
6. **Personalized Recommendations**: Subject-wise mapping of prioritized topics.
7. **Study Plan**: Dual view (Timeline/Calendar) schedule builder.
8. **Dashboard & Analytics**: Highly detailed tracking of streaks, estimations, and automated AI insights identifying strongest/weakest topics dynamically.

## Known Limitations & Future Scope
- The backend uses transient memory storage schemas for demonstration purposes. Connecting a NoSQL provider (e.g. MongoDB) in `app/db` is required for persistent scale.
- Real-world AI engines (OpenAI/Gemini) can be plugged into the assessment prediction models.
=======
# Personalized-Exam-Preparation-Platform
AI-powered adaptive exam preparation platform
>>>>>>> 1c0d0fd603f5a5288057260173666121175cd7c3
