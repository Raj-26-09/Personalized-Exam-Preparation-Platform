import pytest

def get_auth_headers(client):
    login_res = client.post(
        "/api/auth/login",
        json={"email": "demo@example.com", "password": "demo123"}
    )
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_exams_and_curriculum(client):
    res = client.get("/api/exams")
    assert res.status_code == 200
    exams = res.json()
    assert isinstance(exams, list)

def test_dashboard_overview(client):
    headers = get_auth_headers(client)
    res = client.get("/api/dashboard", headers=headers)
    assert res.status_code == 200
    dash = res.json()
    assert "greeting" in dash
    assert "metrics" in dash
    assert "recommended_next" in dash

def test_roadmap_endpoints(client):
    headers = get_auth_headers(client)
    res = client.get("/api/roadmap", headers=headers)
    assert res.status_code == 200
    roadmap = res.json()
    assert "phases" in roadmap

def test_practice_questions_and_statistics(client):
    headers = get_auth_headers(client)
    res_q = client.get("/api/practice/questions", headers=headers)
    assert res_q.status_code == 200
    
    res_s = client.get("/api/practice/statistics", headers=headers)
    assert res_s.status_code == 200
    stats = res_s.json()
    assert "total_attempted" in stats

def test_planner_and_progress(client):
    headers = get_auth_headers(client)
    res_p = client.get("/api/progress", headers=headers)
    assert res_p.status_code == 200
    
    res_a = client.get("/api/analytics/overview", headers=headers)
    assert res_a.status_code == 200
