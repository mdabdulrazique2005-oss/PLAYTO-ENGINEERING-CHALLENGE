import requests
import threading
import time
import random

API_BASE = "http://127.0.0.1:8000/api"

def signup(username, password="password123"):
    res = requests.post(f"{API_BASE}/signup/", json={"username": username, "password": password})
    return res.json().get("token")

def like_request(token, type, id):
    headers = {"Authorization": f"Token {token}"}
    res = requests.post(f"{API_BASE}/like/", json={"type": type, "id": id}, headers=headers)
    return res.status_code, res.json()

def run_rapid_likes(token, post_id, count=10):
    print(f"--- Rapid Likes test (1 user, {count} requests) ---")
    results = []
    for _ in range(count):
        results.append(like_request(token, "post", post_id))
    
    successes = [r for r in results if r[1].get("status") == "liked"]
    already_liked = [r for r in results if r[1].get("status") == "already liked"]
    print(f"Results: {len(successes)} liked, {len(already_liked)} already liked.")

def run_concurrent_likes(tokens, post_id):
    print(f"--- Concurrent Likes test ({len(tokens)} distinct users) ---")
    threads = []
    results = []

    def worker(token):
        results.append(like_request(token, "post", post_id))

    for t in tokens:
        thread = threading.Thread(target=worker, args=(t,))
        threads.append(thread)
        thread.start()

    for thread in threads:
        thread.join()

    successes = [r for r in results if r[1].get("status") == "liked"]
    print(f"Concurrent successes: {len(successes)}")

if __name__ == "__main__":
    # 1. Create a "Main" user for the post
    ts = int(time.time())
    main_user = f"main_tester_{ts}"
    main_token = signup(main_user)
    
    # Create the test post
    post_res = requests.post(f"{API_BASE}/create-post/", json={"content": f"Stress Test Post {ts}"}, headers={"Authorization": f"Token {main_token}"})
    post_id = post_res.json().get("id")
    print(f"Testing on Post ID: {post_id} created by {main_user}")

    # 2. Rapid likes by same user (simulate rapid clicks or multi-tab same user)
    run_rapid_likes(main_token, post_id)

    # 3. Concurrent likes by different users
    test_users = [f"user_{ts}_{i}" for i in range(10)]
    tokens = []
    for u in test_users:
        tokens.append(signup(u))
    
    run_concurrent_likes(tokens, post_id)

    # 4. Final verification
    feed_res = requests.get(f"{API_BASE}/feed/").json()
    # Find our post
    test_post = next(p for p in feed_res if p["id"] == post_id)
    print(f"\n--- FINAL ANALYSIS ---")
    print(f"Expected Likes: 1 (main) + 10 (testers) = 11")
    print(f"Actual Likes in DB: {test_post['like_count']}")
    
    if test_post['like_count'] == 11:
        print("VERDICT: PASS ✅ (Integrity Maintained)")
    else:
        print("VERDICT: FAIL ❌ (Race Condition detected)")
