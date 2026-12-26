"""FastAPI microservice exposing AI-based internship recommendation & skill gap APIs."""

from __future__ import annotations

from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from preprocessing import format_skill_display, normalize_skill_list
from recommendation import analyze_skill_gap, generate_recommendations

app = FastAPI(
    title="InternAI Recommendation Engine",
    description=(
        "Content-based AI recommendation microservice using TF-IDF vectorization, "
        "cosine similarity, and 6-factor weighted compatibility scoring."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProjectDTO(BaseModel):
    title: str = ""
    description: str = ""
    tech_stack: str = ""


class CertificationDTO(BaseModel):
    title: str = ""
    issuer: str = ""


class StudentProfilePayload(BaseModel):
    id: Optional[int] = None
    full_name: Optional[str] = None
    degree: Optional[str] = None
    specialization: Optional[str] = None
    department: Optional[str] = None
    education_level: Optional[str] = "UNDERGRADUATE"
    cgpa: Optional[float] = Field(default=None, ge=0.0, le=10.0)
    graduation_year: Optional[int] = None
    location: Optional[str] = None
    preferred_location: Optional[str] = None
    preferred_role: Optional[str] = None
    preferred_work_mode: Optional[str] = "ANY"
    career_interests: Optional[str] = None
    previous_experience: Optional[str] = None
    bio: Optional[str] = None
    profile_completion: Optional[float] = Field(default=60.0, ge=0.0, le=100.0)
    skills: List[str] = Field(default_factory=list)
    programming_languages: List[str] = Field(default_factory=list)
    frameworks: List[str] = Field(default_factory=list)
    databases: List[str] = Field(default_factory=list)
    tools: List[str] = Field(default_factory=list)
    projects: List[ProjectDTO] = Field(default_factory=list)
    certifications: List[CertificationDTO] = Field(default_factory=list)


class InternshipPayload(BaseModel):
    id: int
    title: str
    company_name: str = ""
    description: str = ""
    category: str = ""
    educational_qualification: str = ""
    min_education_level: str = "UNDERGRADUATE"
    eligibility_criteria: str = ""
    location: str = ""
    work_mode: str = "HYBRID"
    available_positions: int = 1
    application_deadline: Optional[str] = None
    required_skills: List[str] = Field(default_factory=list)
    preferred_skills: List[str] = Field(default_factory=list)


class RecommendationRequest(BaseModel):
    student: StudentProfilePayload
    internships: List[InternshipPayload] = Field(default_factory=list)
    top_n: Optional[int] = Field(default=None, ge=1, le=200)


class SkillGapRequest(BaseModel):
    student: StudentProfilePayload
    internships: List[InternshipPayload] = Field(default_factory=list)
    target_internship_id: Optional[int] = None


class NormalizeSkillsRequest(BaseModel):
    skills: List[str] = Field(default_factory=list)


@app.get("/health")
def health_check():
    return {
        "status": "UP",
        "service": "ai-recommendation-engine",
        "version": "1.0.0",
        "algorithm": "TF-IDF Cosine Similarity + Weighted Content-Based Scoring",
    }


@app.post("/api/v1/recommend")
def recommend_internships(payload: RecommendationRequest):
    try:
        student_dict = payload.student.model_dump()
        internship_dicts = [item.model_dump() for item in payload.internships]
        return generate_recommendations(student_dict, internship_dicts, top_n=payload.top_n)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Recommendation computation failed: {exc}") from exc


@app.post("/api/v1/skill-gap")
def skill_gap_analysis(payload: SkillGapRequest):
    try:
        student_dict = payload.student.model_dump()
        internship_dicts = [item.model_dump() for item in payload.internships]
        return analyze_skill_gap(
            student_dict,
            internship_dicts,
            target_internship_id=payload.target_internship_id,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Skill gap analysis failed: {exc}") from exc


@app.post("/api/v1/normalize-skills")
def normalize_skills_endpoint(payload: NormalizeSkillsRequest):
    normalized = normalize_skill_list(payload.skills)
    return {
        "input_count": len(payload.skills),
        "normalized": normalized,
        "display_names": [format_skill_display(s) for s in normalized],
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
