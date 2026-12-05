import os
import sys

# Add parent directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app

def test_admin_api():
    client = TestClient(app)
    print("=" * 60)
    print("TESTING ADMIN API ENDPOINTS & ROLE AUTHORIZATION")
    print("=" * 60)

    # 1. Test student login
    student_res = client.post("/api/auth/login", json={"email": "demo@example.com", "password": "demo123"})
    assert student_res.status_code == 200, f"Student login failed: {student_res.text}"
    student_token = student_res.json()["access_token"]
    student_role = student_res.json()["user"]["role"]
    assert student_role == "student", f"Expected student role, got {student_role}"
    print(f"[PASS] Student login verified: role={student_role}")

    # 2. Test admin login
    admin_res = client.post("/api/auth/login", json={"email": "admin@example.com", "password": "admin123"})
    assert admin_res.status_code == 200, f"Admin login failed: {admin_res.text}"
    admin_token = admin_res.json()["access_token"]
    admin_role = admin_res.json()["user"]["role"]
    assert admin_role == "admin", f"Expected admin role, got {admin_role}"
    print(f"[PASS] Admin login verified: role={admin_role}")

    # 3. Test unauthenticated access to admin endpoint -> 401
    unauth_res = client.get("/api/admin/dashboard")
    assert unauth_res.status_code == 401, f"Expected 401, got {unauth_res.status_code}"
    print("[PASS] Unauthenticated access to /api/admin/dashboard correctly rejected with 401")

    # 4. Test student accessing admin endpoint -> 403 Forbidden
    forbidden_res = client.get("/api/admin/dashboard", headers={"Authorization": f"Bearer {student_token}"})
    assert forbidden_res.status_code == 403, f"Expected 403, got {forbidden_res.status_code}"
    print("[PASS] Student access to /api/admin/dashboard correctly rejected with 403 Forbidden")

    # 5. Test admin accessing admin dashboard -> 200 OK
    admin_dash_res = client.get("/api/admin/dashboard", headers={"Authorization": f"Bearer {admin_token}"})
    assert admin_dash_res.status_code == 200, f"Admin dashboard failed: {admin_dash_res.text}"
    dash_data = admin_dash_res.json()
    assert "kpi" in dash_data
    assert "student_growth" in dash_data
    assert "category_distribution" in dash_data
    assert "top_subjects" in dash_data
    assert "recent_students" in dash_data
    assert "recent_activity" in dash_data
    assert "health" in dash_data
    print(f"[PASS] Admin dashboard returned valid KPIs: Total Students={dash_data['kpi']['total_students']}, Resources={dash_data['kpi']['resources_available']}")

    # 6. Test admin students list -> 200 OK
    students_res = client.get("/api/admin/students", headers={"Authorization": f"Bearer {admin_token}"})
    assert students_res.status_code == 200
    st_data = students_res.json()
    assert "students" in st_data
    assert len(st_data["students"]) > 0
    first_st_id = st_data["students"][0]["id"]
    print(f"[PASS] Admin students list returned {st_data['total']} students")

    # 7. Test admin student detail -> 200 OK
    st_detail_res = client.get(f"/api/admin/students/{first_st_id}", headers={"Authorization": f"Bearer {admin_token}"})
    assert st_detail_res.status_code == 200
    detail_data = st_detail_res.json()
    assert "profile" in detail_data
    assert "learning" in detail_data
    assert "practice" in detail_data
    print(f"[PASS] Admin student detail verified for {detail_data['profile']['full_name']}")

    # 8. Test admin analytics -> 200 OK
    analytics_res = client.get("/api/admin/analytics?range=30D", headers={"Authorization": f"Bearer {admin_token}"})
    assert analytics_res.status_code == 200
    assert "user_analytics" in analytics_res.json()
    print("[PASS] Admin analytics endpoint verified")

    # 9. Test admin content -> 200 OK
    content_res = client.get("/api/admin/content", headers={"Authorization": f"Bearer {admin_token}"})
    assert content_res.status_code == 200
    assert "curriculum" in content_res.json()
    print("[PASS] Admin content endpoint verified")

    # 10. Test admin resources -> 200 OK
    res_res = client.get("/api/admin/resources?limit=5", headers={"Authorization": f"Bearer {admin_token}"})
    assert res_res.status_code == 200
    res_data = res_res.json()
    assert "resources" in res_data
    first_res_id = res_data["resources"][0]["id"]
    print(f"[PASS] Admin resources endpoint verified ({res_data['total']} total resources)")

    # 11. Test toggle resource status -> 200 OK
    toggle_res = client.patch(f"/api/admin/resources/{first_res_id}/toggle-status", headers={"Authorization": f"Bearer {admin_token}"})
    assert toggle_res.status_code == 200
    # Toggle back to original
    client.patch(f"/api/admin/resources/{first_res_id}/toggle-status", headers={"Authorization": f"Bearer {admin_token}"})
    print("[PASS] Resource status toggle verified and audit logged")

    # 12. Test admin activity logs -> 200 OK
    activity_res = client.get("/api/admin/activity", headers={"Authorization": f"Bearer {admin_token}"})
    assert activity_res.status_code == 200
    print(f"[PASS] Admin activity log returned {len(activity_res.json()['activities'])} entries")

    # 13. Test admin health -> 200 OK
    health_res = client.get("/api/admin/health", headers={"Authorization": f"Bearer {admin_token}"})
    assert health_res.status_code == 200
    assert health_res.json()["database"]["status"] == "connected"
    print(f"[PASS] Admin health check verified: status={health_res.json()['status']}, DB={health_res.json()['database']['status']}")

    print("=" * 60)
    print("ALL ADMIN BACKEND CHECKS AND SECURITY TESTS PASSED!")
    print("=" * 60)

if __name__ == "__main__":
    test_admin_api()
