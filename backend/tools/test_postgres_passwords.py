import psycopg2

passwords = ["postgres", "password", "admin", "1234", "123456", "root", "postgres123", "Raj", "raj", "Raj-26-09", ""]
host = "localhost"
user = "postgres"

print("Testing PostgreSQL passwords on localhost:5432...")
success = False

for pwd in passwords:
    try:
        conn = psycopg2.connect(dbname="postgres", user=user, password=pwd, host=host, port=5432)
        print(f"[SUCCESS] Correct PostgreSQL password for user '{user}' is: '{pwd}'")
        conn.close()
        success = True
        break
    except psycopg2.OperationalError as e:
        err_str = str(e)
        if "password authentication failed" in err_str:
            print(f"[FAIL] Invalid password: '{pwd}'")
        else:
            print(f"[ERROR] Connection error with password '{pwd}': {e}")
            break

if not success:
    print("\nCould not find password in list.")
