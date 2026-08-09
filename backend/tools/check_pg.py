import psycopg2

hosts = ["127.0.0.1", "localhost"]
users = ["postgres", "Raj Parmar", "Raj", "admin"]
passwords = ["postgres", "postgres123", "password", "admin", "1234", "123456", "root", "Raj-26-09", ""]

success = False
for h in hosts:
    for u in users:
        for p in passwords:
            try:
                dsn = f"postgresql://{u}:{p}@{h}:5432/postgres"
                conn = psycopg2.connect(dsn)
                print(f"[SUCCESS] Connected with host='{h}', user='{u}', password='{p}'!")
                conn.close()
                success = True
                break
            except Exception:
                pass
        if success:
            break
    if success:
        break

if not success:
    print("[FAIL] Could not connect to PostgreSQL on 5432 with standard passwords.")
