# Adaptive Assessment Engine

This module dynamically queries the database for questions tied to the topics the student explicitly selected during onboarding.

## Components
- `rules.py`: Edit `CATEGORY_THRESHOLDS` or `DEFAULT_QUESTION_COUNT` here without modifying core logic.
- `question_selector.py`: Queries questions by traversing the foreign keys (`Question` -> `Subtopic` -> `Topic`), ensuring we only select what's relevant to the student.
- `scoring.py`: Basic exact-match grading logic that breaks down correct percentages and maps them into categories.
- `assessment_engine.py`: The service orchestrator invoked by the router.

## Flow
1. POST `/api/students/{id}/assessment/start` creates a new pending `AdaptiveAssessment` entity mapping randomly selected questions.
2. POST `/api/students/{id}/assessment/submit` submits a dictionary of `question_id: answer`. The engine checks these, determines the score, sets the status to `completed`, and updates the analytics profile.
