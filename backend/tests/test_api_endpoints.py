import pytest

def test_exams_and_curriculum(client):
    res = client.get("/api/exams")
    assert res.status_code == 200
    exams = res.json()
    assert isinstance(exams, list)

def test_dashboard_overview(client):
    res = client.get("/api/dashboard")
    assert res.status_code == 200
    dash = res.json()
    assert "greeting" in dash
    assert "metrics" in dash
    assert "recommended_next" in dash

def test_roadmap_endpoints(client):
    res = client.get("/api/roadmap")
    assert res.status_code == 200
    roadmap = res.json()
    assert "phases" in roadmap

def test_practice_questions_and_statistics(client):
    res_q = client.get("/api/practice/questions")
    assert res_q.status_code == 200
    
    res_s = client.get("/api/practice/statistics")
    assert res_s.status_code == 200
    stats = res_s.json()
    assert "total_attempted" in stats

def test_planner_and_progress(client):
    res_p = client.get("/api/progress")
    assert res_p.status_code == 200
    
    res_a = client.get("/api/analytics/overview")
    assert res_a.status_code == 200
