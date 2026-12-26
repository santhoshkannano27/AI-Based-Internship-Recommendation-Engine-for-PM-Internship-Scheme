# API Documentation — InternAI Platform

> **Disclaimer:** Independent academic demonstration project inspired by the PM Internship Scheme. Not affiliated with or connected to any official government portal.

- **Spring Boot Backend Base URL:** `http://localhost:8080/api`
- **Python AI Engine Base URL:** `http://localhost:8000`
- **Authentication:** `Authorization: Bearer <JWT_TOKEN>`

---

## 1. Authentication API (`/api/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new student account (BCrypt password hashing, returns JWT) |
| `POST` | `/api/auth/login` | Public | Authenticate student or admin (returns JWT + user summary) |
| `POST` | `/api/auth/logout` | Public | Stateless logout confirmation |
| `GET` | `/api/auth/me` | JWT | Return current authenticated user summary |
| `POST` | `/api/auth/forgot-password` | Public | Generate 30-min reset token (demo returns token in response) |
| `POST` | `/api/auth/reset-password` | Public | Reset password using valid token |

### Example: Register (`POST /api/auth/register`)
```json
{
  "fullName": "Kiran Rao",
  "email": "kiran.rao@student.demo",
  "phone": "+919876501234",
  "password": "Password@1",
  "confirmPassword": "Password@1",
  "collegeName": "RV College of Engineering",
  "department": "Computer Science",
  "graduationYear": 2027
}
```

---

## 2. Student Profile & Dashboard API (`/api/student`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/student/profile` | JWT | Get student profile including skills, projects, certifications |
| `PUT` | `/api/student/profile` | JWT | Update profile fields and recalculate profile completion % |
| `POST` | `/api/student/resume` | JWT | Upload resume (`multipart/form-data`, PDF/DOC/DOCX, max 5 MB) |
| `GET` | `/api/student/resume` | JWT | Download uploaded resume |
| `GET` | `/api/student/dashboard` | JWT | Aggregated dashboard KPIs, charts, deadlines, notifications |

---

## 3. Internship API (`/api/internships`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/internships` | Public / JWT | Search, filter (`keyword`, `location`, `category`, `qualification`, `skill`, `workMode`, `minStipend`, `maxDuration`), sort (`latest`, `match`, `stipend`, `deadline`), paginate (`page`, `size`) |
| `GET` | `/api/internships/{id}` | Public / JWT | Get detailed internship listing |
| `GET` | `/api/internships/categories` | Public | Distinct active internship categories |
| `GET` | `/api/public/stats` | Public | Landing page aggregate counts |

---

## 4. AI Recommendation & Skill Gap API (`/api/recommendations`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/recommendations/generate?topN=` | JWT | Calls Python FastAPI AI engine, persists results to `recommendation_results`, returns ranked matches & explanations |
| `GET` | `/api/recommendations` | JWT | Retrieve latest persisted recommendation scores for current student |
| `GET` | `/api/recommendations/skill-gap?internshipId=` | JWT | Calls Python AI engine for skill readiness, demand frequency, and learning roadmap |

> Returns `503 Service Unavailable` if the Python AI Engine (`http://localhost:8000`) is unreachable — never fabricates or randomizes scores.

---

## 5. Applications & Saved Internships (`/api`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/applications` | JWT | Apply to an internship (`{ internshipId, coverNote }`). Prevents duplicates (`409 Conflict`). |
| `GET` | `/api/applications/my` | JWT | List current student's application history |
| `POST` | `/api/saved-internships/{internshipId}` | JWT | Bookmark internship |
| `DELETE` | `/api/saved-internships/{internshipId}` | JWT | Remove bookmark |
| `GET` | `/api/saved-internships` | JWT | List saved internships |

---

## 6. Notifications (`/api/notifications`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/notifications` | JWT | List user notifications |
| `GET` | `/api/notifications/unread-count` | JWT | Get unread count badge |
| `PATCH` | `/api/notifications/{id}/read` | JWT | Mark one notification as read |
| `PATCH` | `/api/notifications/read-all` | JWT | Mark all notifications as read |

---

## 7. Admin API (`/api/admin` — Requires `ROLE_ADMIN`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/analytics` | System counts, status & category distributions, recent apps |
| `GET` | `/api/admin/students` | List all registered students |
| `PATCH` | `/api/admin/students/{userId}/toggle-active` | Suspend or reactivate a student account |
| `GET` | `/api/admin/internships` | List all internships including inactive |
| `POST` | `/api/admin/internships` | Create internship & notify students |
| `PUT` | `/api/admin/internships/{id}` | Edit internship details |
| `DELETE` | `/api/admin/internships/{id}` | Delete internship |
| `GET` | `/api/admin/applications` | View all student applications |
| `PATCH` | `/api/admin/applications/{id}/status` | Update status (`PENDING`, `UNDER_REVIEW`, `SHORTLISTED`, `SELECTED`, `REJECTED`) & notify student |
| `POST` | `/api/admin/notifications/broadcast` | Broadcast notification to all students |

---

## 8. Python AI Microservice API (`http://localhost:8000`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service health check |
| `POST` | `/api/v1/recommend` | Weighted 6-factor TF-IDF + Cosine Similarity ranking |
| `POST` | `/api/v1/skill-gap` | Skill gap frequency analysis & learning roadmap |
| `POST` | `/api/v1/normalize-skills` | Alias-aware skill normalization utility |
