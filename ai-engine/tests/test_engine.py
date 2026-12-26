"""Unit and API tests for the Python AI Recommendation Engine."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from fastapi.testclient import TestClient

from app import app
from preprocessing import normalize_skill, normalize_skill_list
from recommendation import analyze_skill_gap, generate_recommendations

client = TestClient(app)


SAMPLE_INTERNSHIPS = [
    {
        "id": 1,
        "title": "Java Developer Intern",
        "company_name": "Infosys Springboard Demo",
        "description": "Build Spring Boot REST APIs, microservices, and MySQL database integrations.",
        "category": "Software Development",
        "educational_qualification": "B.Tech / B.E / MCA in Computer Science or IT",
        "min_education_level": "UNDERGRADUATE",
        "eligibility_criteria": "Final year or pre-final year CSE/IT students",
        "location": "Bengaluru, Karnataka",
        "work_mode": "HYBRID",
        "available_positions": 12,
        "application_deadline": "2027-03-31",
        "required_skills": ["Java", "SQL", "Spring Boot", "REST API"],
        "preferred_skills": ["Git", "Hibernate", "MySQL"],
    },
    {
        "id": 2,
        "title": "Data Science & ML Intern",
        "company_name": "Analytics Bharat Demo",
        "description": "Work with Python, Pandas, NumPy, and Scikit-learn to build predictive models.",
        "category": "Data Science & AI",
        "educational_qualification": "B.Sc / B.Tech / M.Sc in Data Science, CS or Statistics",
        "min_education_level": "UNDERGRADUATE",
        "eligibility_criteria": "Strong statistics and Python foundation",
        "location": "Hyderabad, Telangana",
        "work_mode": "REMOTE",
        "available_positions": 8,
        "application_deadline": "2027-04-15",
        "required_skills": ["Python", "Pandas", "NumPy", "Scikit-learn", "SQL"],
        "preferred_skills": ["Machine Learning", "Power BI"],
    },
    {
        "id": 3,
        "title": "Frontend React Developer Intern",
        "company_name": "PixelCraft Labs Demo",
        "description": "Create responsive modern web dashboards using React, JavaScript, HTML, CSS, and Tailwind CSS.",
        "category": "Web Development",
        "educational_qualification": "Any CS/IT/BCA/Design undergraduate",
        "min_education_level": "UNDERGRADUATE",
        "eligibility_criteria": "Portfolio of responsive web UI projects",
        "location": "Pune, Maharashtra",
        "work_mode": "HYBRID",
        "available_positions": 5,
        "application_deadline": "2027-03-20",
        "required_skills": ["React", "JavaScript", "HTML", "CSS", "Tailwind CSS"],
        "preferred_skills": ["Git", "TypeScript"],
    },
]


def test_skill_normalization():
    assert normalize_skill("ReactJS") == "react"
    assert normalize_skill("Spring-Boot") == "spring boot"
    assert normalize_skill("JS") == "javascript"
    assert normalize_skill("ML") == "machine learning"
    assert normalize_skill("Postgres") == "postgresql"
    deduped = normalize_skill_list(["Java", "java", "React.js", "reactjs", "Tailwind CSS", "tailwind"])
    assert deduped == ["java", "react", "tailwindcss"]


def test_java_student_ranks_java_internship_first():
    student = {
        "id": 101,
        "degree": "B.Tech",
        "specialization": "Computer Science",
        "department": "CSE",
        "education_level": "UNDERGRADUATE",
        "cgpa": 8.6,
        "location": "Bengaluru",
        "preferred_location": "Bengaluru",
        "preferred_role": "Java Backend Developer",
        "preferred_work_mode": "HYBRID",
        "career_interests": "Backend development, enterprise Java applications, REST APIs",
        "skills": ["Java", "SQL", "HTML", "CSS", "Git"],
        "projects": [
            {
                "title": "Library Management System",
                "description": "Built a backend CRUD API with Java and MySQL database",
                "tech_stack": "Java, SQL, MySQL, HTML, CSS",
            }
        ],
        "certifications": [{"title": "Oracle Java Foundations", "issuer": "Oracle"}],
        "previous_experience": "Academic software engineering team lead for 4 months",
        "profile_completion": 92,
    }
    res = generate_recommendations(student, SAMPLE_INTERNSHIPS)
    recs = res["recommendations"]
    assert len(recs) == 3
    assert recs[0]["title"] == "Java Developer Intern"
    assert recs[0]["compatibility_score"] > recs[1]["compatibility_score"]
    assert "Java" in recs[0]["matching_skills"]
    assert "SQL" in recs[0]["matching_skills"]
    assert "Spring Boot" in recs[0]["missing_skills"]
    assert "Spring Boot" in recs[0]["explanation"]


def test_data_student_ranks_ds_internship_first():
    student = {
        "id": 102,
        "degree": "B.Sc",
        "specialization": "Data Science",
        "education_level": "UNDERGRADUATE",
        "preferred_location": "Remote",
        "preferred_role": "Data Scientist",
        "career_interests": "Machine learning, predictive analytics, Python data science",
        "skills": ["Python", "Pandas", "NumPy", "Scikit-learn", "SQL", "ML"],
        "profile_completion": 80,
    }
    res = generate_recommendations(student, SAMPLE_INTERNSHIPS)
    assert res["recommendations"][0]["title"] == "Data Science & ML Intern"
    assert res["recommendations"][0]["compatibility_score"] >= 75.0


def test_empty_student_profile_handled_gracefully():
    res = generate_recommendations({"id": 999}, SAMPLE_INTERNSHIPS)
    assert res["total_evaluated"] == 3
    for rec in res["recommendations"]:
        assert 0.0 <= rec["compatibility_score"] <= 100.0
        assert "Complete your technical skills profile" in rec["explanation"]


def test_scores_are_deterministic():
    student = {"id": 10, "skills": ["Python", "SQL", "React"]}
    r1 = generate_recommendations(student, SAMPLE_INTERNSHIPS)
    r2 = generate_recommendations(student, SAMPLE_INTERNSHIPS)
    assert r1 == r2


def test_skill_gap_analysis_target_internship():
    student = {"id": 101, "skills": ["Java", "SQL", "HTML", "CSS"]}
    gap = analyze_skill_gap(student, SAMPLE_INTERNSHIPS, target_internship_id=1)
    assert gap["mode"] == "TARGET_INTERNSHIP"
    assert "Java" in gap["matching_skills"]
    assert "Spring Boot" in gap["missing_skills"]
    assert len(gap["learning_roadmap"]) > 0
    assert any(item["skill"] == "Spring Boot" for item in gap["learning_roadmap"])


def test_fastapi_endpoints():
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "UP"

    norm = client.post("/api/v1/normalize-skills", json={"skills": ["reactjs", "springboot", "js"]})
    assert norm.status_code == 200
    assert norm.json()["normalized"] == ["react", "spring boot", "javascript"]

    rec_resp = client.post(
        "/api/v1/recommend",
        json={
            "student": {"id": 1, "skills": ["Java", "SQL"], "preferred_role": "Java Developer"},
            "internships": SAMPLE_INTERNSHIPS,
            "top_n": 2,
        },
    )
    assert rec_resp.status_code == 200
    assert len(rec_resp.json()["recommendations"]) == 2

    gap_resp = client.post(
        "/api/v1/skill-gap",
        json={
            "student": {"id": 1, "skills": ["Java", "SQL"]},
            "internships": SAMPLE_INTERNSHIPS,
            "target_internship_id": 1,
        },
    )
    assert gap_resp.status_code == 200
    assert "skill_readiness_percentage" in gap_resp.json()
