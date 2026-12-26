# InternAI — AI-Based Internship Recommendation Engine (PM Internship Scheme Demo)

> **Important Disclaimer:** This is an independent academic/demonstration full-stack web application inspired by the PM Internship Scheme. All seeded internships and companies are clearly labeled sample listings. This project is **not affiliated with, endorsed by, or integrated with any official government portal**.

---

## Architecture Overview

```
React + Vite + Tailwind CSS (port 5173)
              │
              ▼  REST API (Axios + JWT Bearer)
Java Spring Boot 3.3 + Spring Security + JPA (port 8080)
        │                          │
        ▼                          ▼  HTTP JSON
MySQL 8.0 (12 tables)     Python FastAPI AI Engine (port 8000)
(or optional H2 profile)  Scikit-learn TF-IDF + Cosine Similarity
```

### Weighted AI Recommendation Formula (0–100%)
| Factor | Weight | Method |
|---|---|---|
| Technical Skill Matching | **40%** | Alias-normalized required/preferred overlap + TF-IDF cosine similarity |
| Educational Qualification | **20%** | Education hierarchy + degree/specialization TF-IDF similarity + CGPA readiness |
| Career Interest | **15%** | TF-IDF cosine similarity between interests/bio/role & internship text |
| Location Preference | **10%** | Exact city, state grouping, Remote/Hybrid preference logic |
| Projects & Experience | **10%** | Project/cert/experience depth + TF-IDF tech stack alignment |
| Other Preferences | **5%** | Work mode, available positions, deadline buffer, profile completion |

> Scores are **deterministic** and computed live by the Python FastAPI engine from real database records — never random or hardcoded.

---

## Project Structure

```text
AI-INTERNSHIP-RECOMMENDATION/
├── frontend/                  # React 18 + Vite + Tailwind CSS + Recharts
│   ├── src/
│   │   ├── components/        # Reusable UI (Logo, InternshipCard, ProtectedRoute, etc.)
│   │   ├── context/           # AuthContext (JWT session management)
│   │   ├── hooks/             # useUnreadCount hook
│   │   ├── layouts/           # DashboardLayout (responsive sidebar + header)
│   │   ├── pages/             # Landing, Auth, Dashboard, AI Match, Search, Skill Gap, Admin, etc.
│   │   └── services/          # Axios API client & endpoint wrappers
│   └── package.json
├── backend/                   # Java 17 + Spring Boot 3.3.5 + Maven
│   ├── src/main/java/com/internai/platform/
│   │   ├── config/            # SecurityConfig, AppConfig, DataInitializer
│   │   ├── controller/        # REST Controllers (Auth, Student, Internship, AI, Apps, Admin)
│   │   ├── dto/               # Request/Response Records with validation
│   │   ├── entity/            # 12 JPA entities + enums
│   │   ├── exception/         # GlobalExceptionHandler + custom exceptions
│   │   ├── repository/        # Spring Data JPA repositories
│   │   ├── security/          # JWT Util, Filter, UserDetailsService
│   │   └── service/           # Business logic + Python AI RestTemplate integration
│   ├── src/main/resources/    # application.yml (MySQL) & application-h2.yml (quick dev)
│   └── pom.xml
├── ai-engine/                 # Python 3.13 + FastAPI + Scikit-learn + Pandas + NumPy
│   ├── app.py                 # FastAPI endpoints (/health, /api/v1/recommend, /api/v1/skill-gap)
│   ├── preprocessing.py       # Skill alias normalization, city/state mapping, education rank
│   ├── skill_matching.py      # TF-IDF cosine similarity & learning roadmap catalog
│   ├── recommendation.py      # 6-factor weighted scoring + skill gap engine
│   ├── tests/test_engine.py   # Pytest suite (7 tests)
│   └── requirements.txt
├── database/
│   ├── schema.sql             # Normalized MySQL 8.0 DDL (all 12 tables)
│   └── seed.sql               # Optional SQL seed script
├── docs/
│   ├── API_DOCUMENTATION.md
│   └── PM_Internship_API.postman_collection.json
├── .env.example
├── .gitignore
└── start-ai-engine.ps1
```

---

## Default Demonstration Credentials

Automatically seeded by `DataInitializer.java` when the database is empty (`SEED_DEMO_DATA=true`):

| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@internai.demo` | `Admin@12345` |
| **Student (Java/Backend)** | `aarav.sharma@student.demo` | `Student@12345` |
| **Student (Data Science)** | `priya.nair@student.demo` | `Student@12345` |

---

## Setup & Local Execution Guide

### Prerequisites
- **Python 3.10+** (installed here: Python 3.13.2 + `.venv` already configured!)
- **Java JDK 17+** & **Maven 3.9+** (required to compile/run `backend/`)
- **Node.js 18+** & **npm** (required to install/run `frontend/`)
- **MySQL 8.0+** (or run Spring Boot with `-Dspring-boot.run.profiles=h2` for instant in-memory testing)

---

### Step 1: Database Setup (MySQL)
1. Start MySQL Server and open MySQL Workbench (or CLI).
2. Run `database/schema.sql` to create `pm_internship_ai` and all 12 normalized tables.
3. *(Optional)* Run `database/seed.sql` or let Spring Boot's `DataInitializer` automatically populate users (with BCrypt hashes), 12 sample internships, projects, certifications, and notifications.

### Step 2: Start Python AI Recommendation Engine (Port 8000)
```powershell
cd ai-engine
# Virtual environment already created at ai-engine/.venv
.\.venv\Scripts\uvicorn.exe app:app --host 0.0.0.0 --port 8000 --reload
```
Or simply run `.\start-ai-engine.ps1` from the project root!

Interactive Swagger Docs: `http://localhost:8000/docs`

Run AI tests:
```powershell
.\ai-engine\.venv\Scripts\pytest.exe ai-engine\tests\test_engine.py -v
```

### Step 3: Start Spring Boot Backend (Port 8080)
Set environment variables (or configure in IntelliJ IDEA / `.env`):
```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="replace-with-a-long-random-secret-key-at-least-64-characters-long-1234"
$env:AI_ENGINE_URL="http://localhost:8000"

cd backend
mvn spring-boot:run
```
**Quick Test Without MySQL (H2 In-Memory Profile):**
```powershell
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

### Step 4: Start React Frontend (Port 5173)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser!

---

## API Testing with Postman
Import `docs/PM_Internship_API.postman_collection.json` into Postman. Run `Auth - Login Student Demo` or `Auth - Login Admin Demo` first — the test script automatically saves the JWT token into the `{{token}}` collection variable for all protected requests.
