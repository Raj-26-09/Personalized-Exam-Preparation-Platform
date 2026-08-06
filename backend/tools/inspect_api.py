import requests

r = requests.get("http://localhost:8000/api/exams")
exams = r.json()
print(f"API returned {len(exams)} exams:")
for e in exams:
    eid = e["id"]
    subs_r = requests.get(f"http://localhost:8000/api/exams/{eid}/subjects")
    subs = subs_r.json()
    print(f"  {eid} | {repr(e['name'][:60])} | subjects={len(subs)}")
    for s in subs:
        topics_r = requests.get(f"http://localhost:8000/api/subjects/{s['id']}/topics")
        topics = topics_r.json()
        print(f"    - {s['name']} | topics={len(topics)}")
        for t in topics:
            print(f"       * {t['name']}")
