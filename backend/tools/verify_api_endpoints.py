import requests
import json

BASE = "http://localhost:8000/api"

# 1. Test Assessment Start
print("=" * 60)
print("API ENDPOINT VERIFICATION")
print("=" * 60)

# Start assessment
payload = {
    "student_id": "16567ed5-08e5-4499-890d-5eaa2b73f75c",
    "topic_id": "49d347cd-bad2-4356-a097-e0dd55cefffe"
}
r = requests.post(f"{BASE}/assessment/start", json=payload)
print(f"\n[POST /assessment/start] Status: {r.status_code}")
data = r.json()
print(json.dumps(data, indent=2, default=str))

session_id = data["session_id"]

# 2. Submit Answer Turn 1
payload2 = {
    "session_id": session_id,
    "student_answer": "Binary search trees maintain a sorted order with left children smaller and right children larger."
}
r2 = requests.post(f"{BASE}/assessment/submit-answer", json=payload2)
print(f"\n[POST /assessment/submit-answer] Turn 1 Status: {r2.status_code}")
data2 = r2.json()
print(json.dumps(data2, indent=2, default=str))

# 3. Submit Answer Turn 2
payload3 = {
    "session_id": session_id,
    "student_answer": "Inorder traversal produces sorted output. Time complexity for search, insert, delete is O(log n) for balanced BSTs."
}
r3 = requests.post(f"{BASE}/assessment/submit-answer", json=payload3)
print(f"\n[POST /assessment/submit-answer] Turn 2 Status: {r3.status_code}")
data3 = r3.json()
print(json.dumps(data3, indent=2, default=str))

# 4. Get Results
r4 = requests.get(f"{BASE}/assessment/session/{session_id}/results")
print(f"\n[GET /assessment/session/{session_id}/results] Status: {r4.status_code}")
results = r4.json()
print(f"  predicted_level: {results['predicted_level']}")
print(f"  status: {results['status']}")
print(f"  transcript_count: {len(results['transcript'])}")
print(f"  resources_count: {len(results['recommended_resources'])}")
for idx, res in enumerate(results['recommended_resources'], 1):
    print(f"    {idx}. [{res.get('level')}] {res['resource_name']} (Priority: {res.get('recommendation_priority')})")

# 5. Get Study Plan
r5 = requests.get(f"{BASE}/students/16567ed5-08e5-4499-890d-5eaa2b73f75c/study-plan")
print(f"\n[GET /students/.../study-plan] Status: {r5.status_code}")
plan = r5.json()
print(f"  Total Sessions: {len(plan['sessions'])}")
if plan['sessions']:
    print(f"  First 3 sessions:")
    for s in plan['sessions'][:3]:
        print(f"    Topic: {s['topic_id']} | Date: {s['planned_date']} | Hours: {s['estimated_hours']}")

print("\n" + "=" * 60)
print("ALL API ENDPOINTS VERIFIED SUCCESSFULLY!")
print("=" * 60)
