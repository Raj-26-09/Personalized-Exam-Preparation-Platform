import pytest

def test_health_check(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"

def test_login_demo(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "demo@example.com", "password": "demo123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "demo@example.com"

def test_login_invalid_password(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "demo@example.com", "password": "wrongpassword"}
    )
    assert response.status_code == 401

def test_get_me_protected(client):
    # First login to get token
    login_res = client.post(
        "/api/auth/login",
        json={"email": "demo@example.com", "password": "demo123"}
    )
    token = login_res.json()["access_token"]
    
    # Get current user with Bearer token
    me_res = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert me_res.status_code == 200
    user_data = me_res.json()
    assert user_data["email"] == "demo@example.com"
