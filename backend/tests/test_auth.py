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

def test_google_auth_invalid_token_rejected(client):
    # Sending invalid/fake token should be rejected with 401 Unauthorized
    response = client.post(
        "/api/auth/google",
        json={"credential": "invalid_fake_token_12345"}
    )
    assert response.status_code == 401
    assert "Invalid or expired Google authentication token" in response.json()["detail"]

def test_google_auth_verified_token(client, monkeypatch):
    # Mock google_id_token.verify_oauth2_token
    from google.oauth2 import id_token
    from app.core.config import settings
    def mock_verify(token, request, audience=None):
        return {
            "iss": "https://accounts.google.com",
            "aud": settings.google_client_id or "test_aud",
            "sub": "google_uid_1001",
            "email": "verified.student@gmail.com",
            "email_verified": True,
            "name": "Verified Google Student",
            "picture": "https://lh3.googleusercontent.com/a/default"
        }
    
    monkeypatch.setattr(id_token, "verify_oauth2_token", mock_verify)

    response = client.post(
        "/api/auth/google",
        json={"credential": "mock_valid_google_id_token"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "verified.student@gmail.com"
    assert data["user"]["full_name"] == "Verified Google Student"
    assert data["user"]["profile_picture"] == "https://lh3.googleusercontent.com/a/default"
    assert data["user"]["selected_exam"] is None  # Ensures exam is not hardcoded
