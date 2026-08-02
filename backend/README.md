# AI Exam Preparation Platform Backend

This backend folder contains the FastAPI foundation for the AI Exam Preparation Platform. It is structured to support future implementation of APIs, database connections, and AI services.

## Installation

Create a virtual environment and install dependencies:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## How to run

Start the development server using uvicorn:

```bash
uvicorn app.main:app --reload
```

The server will be available at `http://127.0.0.1:8000`. You can access the root status endpoint at `/`.

## Database Migrations

This project uses Alembic for database versioning.

### How to apply migrations

To create all tables in your database according to the current migrations:
```bash
alembic upgrade head
```

### How to create a migration

When you make changes to the SQLAlchemy models in `app/models/`, generate a new migration script automatically:
```bash
alembic revision --autogenerate -m "Description of changes"
```
After generating it, inspect the script in `alembic/versions/` to verify it correctly captures the changes, then apply it using `alembic upgrade head`.

### How to rollback migrations

To rollback the most recently applied migration:
```bash
alembic downgrade -1
```
To rollback to the very beginning (drop all tables):
```bash
alembic downgrade base
```
