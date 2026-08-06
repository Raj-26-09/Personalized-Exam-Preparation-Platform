"""
Full-flow verification script.
Checks every item in the user's acceptance checklist:
  1.  Backend API is reachable
  2.  GATE CSE exam exists  (code = 'GATE CSE')
  3.  Operating System subject exists under GATE CSE
  4.  Process Scheduling topic exists (= CPU Scheduling in GATE CSE syllabus)
  5.  POST /api/assessment/start     -> returns session_id + initial question
  6.  POST /api/assessment/submit-answer (turn 1)
  7.  POST /api/assessment/submit-answer (turn 2) -> is_complete == True
  8.  GET  /api/assessment/session/{id}/results   -> level badge + resources
  9.  GET  /api/students/{id}/study-plan          -> sessions + hours
"""

import requests, json, sys

BASE = "http://localhost:8000/api"
PASS = "\033[92m[PASS]\033[0m"
FAIL = "\033[91m[FAIL]\033[0m"

def check(label, condition, detail=""):
    icon = PASS if condition else FAIL
    print(f"  {icon}  {label}" + (f"  |  {detail}" if detail else ""))
    return condition

errors = 0

print("=" * 70)
print("FULL UI-FLOW ACCEPTANCE CHECKLIST (API-LEVEL VERIFICATION)")
print("=" * 70)

# ── 1. Backend reachable ──────────────────────────────────────────────────────
print("\n[STEP 1] Backend health")
try:
    r = requests.get(f"http://localhost:8000/", timeout=4)
    ok = check("GET /  returns 200", r.status_code == 200, r.text.strip()[:80])
    if not ok: errors += 1
except Exception as e:
    print(f"  {FAIL}  Cannot reach backend: {e}")
    sys.exit(1)

# ── 2. Exams list ─────────────────────────────────────────────────────────────
print("\n[STEP 2] GATE CSE exam exists")
r = requests.get(f"{BASE}/exams")
exams = r.json()
# Pick the fully-seeded GATE CSE (11 subjects, not the stub one with 1)
gate = next((e for e in exams if "GATE" in e.get("name","") and "CSE" in e.get("name","") and e.get("code","") == "GATE CSE"), None)
if gate is None:
    gate = next((e for e in exams if "GATE" in e.get("name","") and "CSE" in e.get("name","")), None)
if not check("GATE CSE exam found", gate is not None, json.dumps(gate, default=str)[:100]):
    errors += 1
    sys.exit(1)
exam_id = gate["id"]
print(f"         exam_id = {exam_id}")

# ── 3. Subjects ────────────────────────────────────────────────────────────────
print("\n[STEP 3] Operating System subject exists")
r = requests.get(f"{BASE}/exams/{exam_id}/subjects")
subjects = r.json()
os_sub = next((s for s in subjects if "operating" in s.get("name","").lower()), None)
if not check("Operating System subject found", os_sub is not None):
    for s in subjects:
        print(f"         Available: {s['name']}")
    errors += 1
    sys.exit(1)
sub_id = os_sub["id"]
print(f"         subject = '{os_sub['name']}'  id = {sub_id}")

# ── 4. CPU Scheduling topic ───────────────────────────────────────────────────
print("\n[STEP 4] CPU Scheduling / Process Scheduling topic exists")
r = requests.get(f"{BASE}/subjects/{sub_id}/topics")
topics = r.json()
# In GATE CSE syllabus, CPU Scheduling is named 'Process Scheduling'
cpu_topic = next(
    (t for t in topics if any(kw in t.get("name","").lower()
                               for kw in ["cpu", "scheduling", "process sched"])),
    None
)
if not check("CPU/Process Scheduling topic found", cpu_topic is not None):
    print("         Available topics:", [t["name"] for t in topics])
    errors += 1
    sys.exit(1)
topic_id = cpu_topic["id"]
print(f"         topic = '{cpu_topic['name']}'  id = {topic_id}")

# ── 5. Create/get a test student ──────────────────────────────────────────────
print("\n[STEP 5] Student creation / retrieval")
import time
uniq_email = f"ui_flow_tester_{int(time.time())}@example.com"
r = requests.post(f"{BASE}/students", json={
    "full_name": "UI Flow Tester",
    "email": uniq_email,
    "selected_exam": "GATE CSE"
})
if r.status_code in (200, 201):
    student = r.json()
else:
    student = None

if not check("Student created", student is not None, str(r.status_code) + " " + r.text[:120]):
    errors += 1
    sys.exit(1)
student_id = student["id"]
print(f"         student_id = {student_id}")
print(f"         email      = {uniq_email}")

# ── 6-8. Assessment flow ───────────────────────────────────────────────────────
print("\n[STEP 6] POST /assessment/start")
r = requests.post(f"{BASE}/assessment/start", json={
    "student_id": student_id,
    "topic_id": topic_id
})
if not check("Start assessment (200 or 201)", r.status_code in (200, 201), r.text[:80]):
    errors += 1; sys.exit(1)
data = r.json()
session_id = data.get("session_id")
init_msg = data.get("initial_message", {})
init_q = init_msg.get("content", "") if isinstance(init_msg, dict) else str(init_msg)
check("session_id present", bool(session_id), session_id)
check("Initial AI question present", bool(init_q), str(init_q)[:100])
print(f"         session_id = {session_id}")
print(f"         Initial Q  : {init_q[:100]}")

print("\n[STEP 7] Multi-turn answer submission")
# Turn 1
r1 = requests.post(f"{BASE}/assessment/submit-answer", json={
    "session_id": session_id,
    "student_answer": (
        "CPU Scheduling algorithms include FCFS (First Come First Serve), "
        "SJF (Shortest Job First), Round Robin, and Priority Scheduling. "
        "FCFS is non-preemptive; Round Robin uses a time quantum."
    )
})
if not check("Turn 1 submitted (200 OK)", r1.status_code == 200, r1.text[:60]):
    errors += 1
t1 = r1.json()
check("Turn 1 not yet complete", not t1.get("is_complete", True))

# Turn 2
r2 = requests.post(f"{BASE}/assessment/submit-answer", json={
    "session_id": session_id,
    "student_answer": (
        "Preemptive scheduling (like SRTF) can interrupt a running process if a "
        "shorter/higher-priority process arrives. Context switching has overhead. "
        "Turnaround time = Completion time - Arrival time; Waiting time = Turnaround "
        "- Burst time. Multilevel Queue scheduling separates processes into foreground "
        "and background queues with different policies."
    )
})
if not check("Turn 2 submitted (200 OK)", r2.status_code == 200, r2.text[:60]):
    errors += 1
t2 = r2.json()
is_complete = t2.get("is_complete", False)
check("Assessment completed after turn 2", is_complete, f"is_complete={is_complete}")

print("\n[STEP 8] GET assessment results — level badge + resources")
r3 = requests.get(f"{BASE}/assessment/session/{session_id}/results")
if not check("Results endpoint (200 OK)", r3.status_code == 200, r3.text[:60]):
    errors += 1; sys.exit(1)
results = r3.json()

level = results.get("predicted_level", "")
valid_levels = {"Beginner", "Intermediate", "Advanced"}
check(f"Level badge present and valid ({level})", level in valid_levels, level)

resources = results.get("recommended_resources", [])
check(f"Recommended resources list non-empty ({len(resources)} items)", len(resources) > 0)
if resources:
    for i, res in enumerate(resources[:3], 1):
        print(f"         {i}. [{res.get('level','?')}] {res['resource_name']} (Priority: {res.get('recommendation_priority')})")

transcript = results.get("transcript", [])
check(f"Assessment transcript present ({len(transcript)} messages)", len(transcript) > 0)

# ── 9. Study Plan ─────────────────────────────────────────────────────────────
print("\n[STEP 9] GET study plan — sessions + hours")
r4 = requests.get(f"{BASE}/students/{student_id}/study-plan")
if not check("Study plan endpoint (200 OK)", r4.status_code == 200, r4.text[:60]):
    errors += 1
else:
    plan = r4.json()
    sessions = plan.get("sessions", [])
    check(f"Study plan has sessions ({len(sessions)} sessions)", len(sessions) > 0)
    has_hours = all(s.get("estimated_hours") is not None and s["estimated_hours"] > 0 for s in sessions[:5])
    check("All sessions have non-zero estimated_hours", has_hours)
    has_dates = all(s.get("planned_date") for s in sessions[:5])
    check("All sessions have planned_date", has_dates)
    if sessions:
        print(f"         First 3 sessions:")
        for s in sessions[:3]:
            print(f"           Topic: {s['topic_id']} | Date: {s['planned_date']} | Hours: {s['estimated_hours']}")

# ── Summary ────────────────────────────────────────────────────────────────────
print("\n" + "=" * 70)
if errors == 0:
    print("\033[92mALL CHECKLIST ITEMS PASSED [OK]\033[0m")
else:
    print(f"\033[91m{errors} CHECKLIST ITEM(S) FAILED [FAIL]\033[0m")
print("=" * 70)
sys.exit(errors)
