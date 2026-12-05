import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db.session import SessionLocal
from app.models.topic import Topic

@pytest.fixture
def client():
    return TestClient(app)

def get_auth_headers(client):
    login_res = client.post(
        "/api/auth/login",
        json={"email": "demo@example.com", "password": "demo123"}
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def create_test_session(client, headers):
    db = SessionLocal()
    try:
        sample_topic = db.query(Topic).first()
        topic_ids = [str(sample_topic.id)] if sample_topic else []
    finally:
        db.close()

    res = client.post(
        "/api/assessments/generate-diagnostic",
        json={"exam_id": "GATE CSE 2026", "topic_ids": topic_ids},
        headers=headers
    )
    assert res.status_code == 201, res.text
    return res.json()

def test_early_completion_all_beginner(client):
    """TEST 3: All answers = 'none' -> Finishes early as BEGINNER at min question threshold."""
    headers = get_auth_headers(client)
    data = create_test_session(client, headers)
    session_id = data["session_id"]
    q_id = data["question"]["id"]

    # Submit 3 consecutive "none" answers
    for turn in range(3):
        ans_res = client.post(
            f"/api/assessments/{session_id}/answer",
            json={
                "question_id": q_id,
                "knowledge_level": "none",
                "knowledge_label": "I haven't studied this topic yet"
            },
            headers=headers
        )
        assert ans_res.status_code == 200, ans_res.text
        ans_data = ans_res.json()
        if ans_data["assessment_complete"]:
            break
        q_id = ans_data["next_question"]["id"]

    assert ans_data["assessment_complete"] is True
    assert ans_data["next_question"] is None
    assert ans_data["predicted_category"] == "BEGINNER"
    assert ans_data["questions_answered"] <= 4

def test_early_completion_all_advanced(client):
    """TEST 4: All answers = 'expert' -> Finishes early as ADVANCED at min question threshold."""
    headers = get_auth_headers(client)
    data = create_test_session(client, headers)
    session_id = data["session_id"]
    q_id = data["question"]["id"]

    # Submit 3 consecutive "expert" answers
    for turn in range(3):
        ans_res = client.post(
            f"/api/assessments/{session_id}/answer",
            json={
                "question_id": q_id,
                "knowledge_level": "expert",
                "knowledge_label": "I know this well — can solve complex problems"
            },
            headers=headers
        )
        assert ans_res.status_code == 200, ans_res.text
        ans_data = ans_res.json()
        if ans_data["assessment_complete"]:
            break
        q_id = ans_data["next_question"]["id"]

    assert ans_data["assessment_complete"] is True
    assert ans_data["next_question"] is None
    assert ans_data["predicted_category"] == "ADVANCED"
    assert ans_data["questions_answered"] <= 4

def test_hard_maximum_termination_mixed_answers(client):
    """TEST 1 & 5: Mixed answers must terminate at or before MAX_DIAGNOSTIC_QUESTIONS (10 max)."""
    headers = get_auth_headers(client)
    data = create_test_session(client, headers)
    session_id = data["session_id"]
    q_id = data["question"]["id"]

    patterns = ["none", "expert", "none", "expert", "basic", "limited", "strong", "none", "expert", "basic"]
    questions_seen = 0

    for turn, level in enumerate(patterns):
        questions_seen += 1
        ans_res = client.post(
            f"/api/assessments/{session_id}/answer",
            json={
                "question_id": q_id,
                "knowledge_level": level,
                "knowledge_label": f"Familiarity: {level}"
            },
            headers=headers
        )
        assert ans_res.status_code == 200, ans_res.text
        ans_data = ans_res.json()
        if ans_data["assessment_complete"]:
            break
        q_id = ans_data["next_question"]["id"]

    # MUST terminate at or before 10 questions
    assert ans_data["assessment_complete"] is True
    assert ans_data["next_question"] is None
    assert questions_seen <= 10
    assert ans_data["result"] is not None

def test_no_question_eleven_and_completed_session_handling(client):
    """TEST 2 & 6: Completed session receives another answer -> returns existing result, never question #11."""
    headers = get_auth_headers(client)
    data = create_test_session(client, headers)
    session_id = data["session_id"]
    q_id = data["question"]["id"]

    # Complete the assessment
    ans_data = None
    for _ in range(10):
        ans_res = client.post(
            f"/api/assessments/{session_id}/answer",
            json={
                "question_id": q_id,
                "knowledge_level": "none",
                "knowledge_label": "none"
            },
            headers=headers
        )
        ans_data = ans_res.json()
        if ans_data["assessment_complete"]:
            break
        q_id = ans_data["next_question"]["id"]

    assert ans_data["assessment_complete"] is True

    # Submit 11th request to completed session
    eleventh_res = client.post(
        f"/api/assessments/{session_id}/answer",
        json={
            "question_id": "extra_turn",
            "knowledge_level": "expert",
            "knowledge_label": "extra attempt"
        },
        headers=headers
    )
    assert eleventh_res.status_code == 200
    eleventh_data = eleventh_res.json()
    assert eleventh_data["assessment_complete"] is True
    assert eleventh_data["next_question"] is None
    assert eleventh_data["result"] is not None
