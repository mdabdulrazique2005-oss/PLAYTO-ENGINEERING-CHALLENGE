# Community Feed Prototype

A high-performance, threaded discussion platform with a dynamic 24h leaderboard, now featuring full multi-user support and interaction.

## Tech Stack
- **Backend**: Django & DRF (Token Authentication)
- **Frontend**: React + Tailwind CSS
- **Database**: SQLite (Default)

## Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 16+

### Backend
1. Navigate to `backend/`:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install django djangorestframework django-cors-headers
   ```
3. Run migrations:
   ```bash
   python manage.py migrate
   ```
4. Run server:
   ```bash
   python manage.py runserver
   ```
   API will be at `http://127.0.0.1:8000/`.

### Frontend
1. Navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run development server:
   ```bash
   npm run dev
   ```
   App will be at `http://localhost:5173/`.

## Key Features
- **Authentication & Signup**: Multi-user system with token persistence and secure signup flow.
- **Interactive Discussions**: Start new posts and reply to any post or comment.
- **Efficient Threading**: Loads deep comment trees in constant O(N) queries (N+1 safe).
- **Infinite Nesting**: Supports arbitrary levels of nested replies.
- **Concurrency Safe**: "Like" and creation logic are race-condition proof via DB constraints.
- **Dynamic Leaderboard**: Calculates karma strictly from the last 24h, visible to all users.

## API Endpoints
- `GET /api/feed/`: Hierarchical feed view (Constant queries).
- `POST /api/signup/`: User registration.
- `POST /api/login/`: Token retrieval.
- `POST /api/create-post/`: Create new discussions.
- `POST /api/create-comment/`: Reply to posts or comments.
- `POST /api/like/`: Atomic like updates with duplication check.
- `GET /api/leaderboard/`: Aggregated user karma (Last 24h).

### Testing
Run backend tests to verify leaderboard logic:
```bash
python manage.py test core.tests
```
Run automated stress tests for concurrency:
```bash
python abuse_test.py
```
