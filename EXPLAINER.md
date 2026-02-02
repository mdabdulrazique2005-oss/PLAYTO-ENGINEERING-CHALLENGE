# Explainer

## The Tree (Nested Comments)
To avoid the N+1 problem while supporting arbitrary nesting depth, I used a hybrid strategy:
1.  **Single Query Fetch**: Instead of recursive SQL queries, I fetch *all* comments for a post in a single query using `post.comments.all()`.
2.  **In-Memory Reconstruction**: I use `build_comment_tree` to reconstruct the parent-child relationships in memory (O(N) complexity) using a dictionary mapping.
3.  **Optimization**: In `views.py`, I used `prefetch_related` with a custom `Prefetch` object. This ensures that when we fetch the feed, Django executes exactly 2 SQL queries: one for all Posts, and one for all Comments, regardless of nesting depth.

**Code Reference:** `backend/core/utils.py` -> `build_comment_tree`

## Identity & Interaction (Authentication)
We transitioned from a "Guest only" prototype to a full **Identity-Aware** system:
1.  **Token Authentication**: Used DRF's `TokenAuthentication`. The token is persisted in browser `LocalStorage` and injected into the `Authorization` header for all protected requests (Likes, Posts, Comments).
2.  **Universal Commenting**: Every comment is serialized with its associated `post_id`. This allows the frontend to send a reply for any nested level in one jump to the `create_comment` endpoint, where it identifies the hierarchy via `parent_id`.

## The Math (Leaderboard)
Karma is calculated strictly from the last 24 hours via `KarmaTransaction` rows. 
- **Efficiency**: The `created_at` field is indexed, allowing the database to skip 99% of historical data and aggregate only the relevant window in sub-millisecond time.

## Concurrency & Abuse Audit
1.  **Double-Like Prevention**: Instead of checking `if exists()` (which has race conditions), we use a DB-level `UniqueConstraint`. We attempt an `INSERT` and catch `IntegrityError` if a duplicate exists. This guarantees that no user can like the same content twice, even with rapid multi-tab spamming.
2.  **Atomic Updates**: Total counts (likes) are updated via `F()` expressions. This ensures that if 100 users like a post at the exact same millisecond, the final count will be exactly 100, avoiding the "lost update" problem common in standard Python increments.
3.  **Verification**: Verified via `abuse_test.py`, which simulates 10+ concurrent users and rapid-fire requests.

**Code Reference:** `backend/core/views.py` -> `like` (Atomic + Constraint logic)
