"""Weighted Content-Based AI Recommendation Engine using TF-IDF & Cosine Similarity."""

from __future__ import annotations

from datetime import date
from typing import Any, Dict, List

import numpy as np
import pandas as pd

from preprocessing import (
    clean_text,
    extract_city_and_state,
    format_skill_display,
    normalize_skill,
    normalize_skill_list,
    parse_education_rank,
)
from skill_matching import (
    compute_tfidf_cosine_similarity,
    get_learning_resource,
    match_skills,
)

# Exact weights specified by project requirements (sum = 100%)
WEIGHT_TECHNICAL = 0.40
WEIGHT_EDUCATION = 0.20
WEIGHT_INTEREST = 0.15
WEIGHT_LOCATION = 0.10
WEIGHT_EXPERIENCE = 0.10
WEIGHT_OTHER = 0.05


def _safe_join(items: List[str] | None) -> str:
    if not items:
        return ""
    return " ".join(str(x).strip() for x in items if x and str(x).strip())


def _compute_education_score(student: Dict[str, Any], internship: Dict[str, Any], edu_tfidf_sim: float) -> float:
    """Score educational qualification compatibility (0..100)."""
    student_level_raw = student.get("education_level") or student.get("degree") or ""
    student_rank = parse_education_rank(student_level_raw)
    min_level_raw = internship.get("min_education_level") or internship.get("educational_qualification") or ""
    req_rank = parse_education_rank(min_level_raw) or 3

    if student_rank == 0:
        level_score = 45.0  # Neutral penalty for missing education info
    elif student_rank >= req_rank:
        level_score = 100.0
    elif student_rank == req_rank - 1:
        level_score = 65.0
    else:
        level_score = 35.0

    # Domain/degree keyword alignment
    degree_text = clean_text(
        " ".join(
            [
                str(student.get("degree") or ""),
                str(student.get("specialization") or ""),
                str(student.get("department") or ""),
            ]
        )
    )
    qual_text = clean_text(
        " ".join(
            [
                str(internship.get("educational_qualification") or ""),
                str(internship.get("eligibility_criteria") or ""),
                str(internship.get("category") or ""),
            ]
        )
    )

    if any(kw in qual_text for kw in ("any degree", "any graduate", "all branches", "open to all")):
        alignment_score = 92.0
    elif not degree_text:
        alignment_score = 45.0
    else:
        alignment_score = min(100.0, 45.0 + edu_tfidf_sim * 110.0)

    # Small CGPA readiness bonus
    cgpa = student.get("cgpa")
    cgpa_bonus = 0.0
    if cgpa is not None:
        try:
            cgpa_val = float(cgpa)
            if cgpa_val >= 8.5:
                cgpa_bonus = 8.0
            elif cgpa_val >= 7.5:
                cgpa_bonus = 5.0
            elif cgpa_val >= 6.5:
                cgpa_bonus = 2.0
        except (TypeError, ValueError):
            pass

    score = level_score * 0.55 + alignment_score * 0.45 + cgpa_bonus
    return round(max(0.0, min(100.0, score)), 2)


def _compute_location_score(student: Dict[str, Any], internship: Dict[str, Any]) -> float:
    """Score location preference match (0..100)."""
    internship_loc = str(internship.get("location") or "")
    work_mode = str(internship.get("work_mode") or "").upper()
    pref_loc = str(student.get("preferred_location") or student.get("location") or "")
    home_loc = str(student.get("location") or "")

    if work_mode == "REMOTE":
        return 100.0

    i_city, i_state = extract_city_and_state(internship_loc)
    if i_city == "remote":
        return 100.0

    if not pref_loc.strip() and not home_loc.strip():
        return 60.0  # No preference specified

    candidates = [p.strip() for p in pref_loc.split(",") if p.strip()]
    if home_loc.strip():
        candidates.append(home_loc.strip())

    best = 35.0 if work_mode == "HYBRID" else 25.0
    for cand in candidates:
        c_city, c_state = extract_city_and_state(cand)
        if c_city == "anywhere":
            best = max(best, 90.0)
        elif c_city == "remote":
            best = max(best, 65.0 if work_mode == "HYBRID" else 30.0)
        elif c_city and i_city and c_city == i_city:
            best = 100.0
            break
        elif c_state and i_state and c_state == i_state:
            best = max(best, 80.0 if work_mode == "HYBRID" else 72.0)

    return round(best, 2)


def _compute_experience_score(
    student: Dict[str, Any],
    projects_tfidf_sim: float,
) -> float:
    """Score student projects, certifications, and prior experience (0..100)."""
    projects = student.get("projects") or []
    certifications = student.get("certifications") or []
    prev_exp = str(student.get("previous_experience") or "").strip()

    depth_points = 0.0
    if len(projects) >= 3:
        depth_points += 40.0
    elif len(projects) == 2:
        depth_points += 30.0
    elif len(projects) == 1:
        depth_points += 18.0

    if len(certifications) >= 2:
        depth_points += 20.0
    elif len(certifications) == 1:
        depth_points += 12.0

    if len(prev_exp) >= 20:
        depth_points += 20.0
    elif len(prev_exp) >= 5:
        depth_points += 10.0

    relevance_points = min(100.0, projects_tfidf_sim * 140.0)

    if depth_points == 0.0:
        return 30.0  # Baseline for freshers with no logged projects yet

    score = depth_points * 0.55 + relevance_points * 0.45 + 15.0
    return round(max(0.0, min(100.0, score)), 2)


def _compute_other_score(student: Dict[str, Any], internship: Dict[str, Any]) -> float:
    """Score work mode preference, seats availability, deadline urgency, and profile readiness (0..100)."""
    pref_mode = str(student.get("preferred_work_mode") or "ANY").upper()
    int_mode = str(internship.get("work_mode") or "").upper()

    if pref_mode in ("", "ANY"):
        mode_score = 85.0
    elif pref_mode == int_mode:
        mode_score = 100.0
    elif (pref_mode == "HYBRID" and int_mode in ("REMOTE", "ONSITE")) or (
        int_mode == "HYBRID" and pref_mode in ("REMOTE", "ONSITE")
    ):
        mode_score = 72.0
    else:
        mode_score = 40.0

    positions = int(internship.get("available_positions") or 1)
    seats_score = 100.0 if positions >= 10 else 85.0 if positions >= 5 else 70.0 if positions >= 1 else 20.0

    deadline_score = 80.0
    raw_deadline = internship.get("application_deadline")
    if raw_deadline:
        try:
            dl = date.fromisoformat(str(raw_deadline)[:10])
            days_left = (dl - date.today()).days
            if days_left < 0:
                deadline_score = 10.0
            elif days_left >= 14:
                deadline_score = 100.0
            elif days_left >= 5:
                deadline_score = 85.0
            else:
                deadline_score = 65.0
        except ValueError:
            pass

    completion = float(student.get("profile_completion") or 60.0)
    completion = max(0.0, min(100.0, completion))

    score = mode_score * 0.45 + seats_score * 0.20 + deadline_score * 0.20 + completion * 0.15
    return round(max(0.0, min(100.0, score)), 2)


def _build_explanation(
    internship_title: str,
    matching_skills: List[str],
    missing_skills: List[str],
    related_skills: List[str],
    technical_score: float,
    education_score: float,
    interest_score: float,
    location_score: float,
    experience_score: float,
    student_has_skills: bool,
) -> str:
    """Generate a clear, human-readable explanation for every recommendation."""
    reasons: List[str] = []

    if not student_has_skills:
        reasons.append(
            "Complete your technical skills profile to unlock more accurate AI skill matching."
        )
    elif matching_skills:
        top_matched = ", ".join(matching_skills[:4])
        reasons.append(f"This internship matches your {top_matched} skills")
    elif related_skills:
        top_rel = ", ".join(related_skills[:3])
        reasons.append(
            f"You have foundational skills related to {top_rel} for {internship_title}"
        )
    else:
        reasons.append(
            f"This {internship_title} role offers an opportunity to build new domain skills"
        )

    strengths: List[str] = []
    if education_score >= 78:
        strengths.append("educational background")
    if interest_score >= 60:
        strengths.append("career interests")
    if location_score >= 85:
        strengths.append("preferred work location/mode")
    if experience_score >= 65:
        strengths.append("projects and experience")

    if reasons and strengths:
        if len(strengths) == 1:
            reasons[-1] += f" and aligns well with your {strengths[0]}."
        else:
            reasons[-1] += f" and aligns with your {', '.join(strengths[:-1])} and {strengths[-1]}."
    elif reasons and not reasons[-1].endswith("."):
        reasons[-1] += "."

    if missing_skills:
        focus = ", ".join(missing_skills[:3])
        verb = "may" if technical_score >= 60 else "will significantly"
        reasons.append(f"Learning {focus} {verb} improve your suitability.")
    elif student_has_skills:
        reasons.append("You meet all listed core skill requirements for this role.")

    return " ".join(reasons)


def generate_recommendations(
    student: Dict[str, Any],
    internships: List[Dict[str, Any]],
    top_n: int | None = None,
) -> Dict[str, Any]:
    """
    Generate ranked, explained internship recommendations using weighted scoring:
      40% Technical Skill Matching (normalized overlap + TF-IDF cosine similarity)
      20% Educational Qualification
      15% Career Interest
      10% Location Preference
      10% Projects & Experience
       5% Other Preferences
    """
    if not internships:
        return {
            "student_id": student.get("id"),
            "algorithm": "TF-IDF Cosine Similarity + 6-Factor Weighted Content-Based Engine",
            "weights": {
                "technical_skills": 40,
                "educational_qualification": 20,
                "career_interest": 15,
                "location_preference": 10,
                "projects_experience": 10,
                "other_preferences": 5,
            },
            "total_evaluated": 0,
            "recommendations": [],
        }

    # Combine all student skill lists into a unified normalized set
    student_skills_raw: List[str] = []
    for field in ("skills", "programming_languages", "frameworks", "databases", "tools"):
        val = student.get(field)
        if isinstance(val, list):
            student_skills_raw.extend(val)
        elif isinstance(val, str) and val.strip():
            student_skills_raw.extend(val.split(","))

    student_skills_norm = normalize_skill_list(student_skills_raw)
    student_skills_text = " ".join(student_skills_norm)

    student_edu_text = " ".join(
        [
            str(student.get("degree") or ""),
            str(student.get("specialization") or ""),
            str(student.get("department") or ""),
            str(student.get("education_level") or ""),
        ]
    )

    student_interest_text = " ".join(
        [
            str(student.get("preferred_role") or ""),
            str(student.get("career_interests") or ""),
            str(student.get("bio") or ""),
            student_skills_text,
        ]
    )

    projects_parts: List[str] = []
    for proj in student.get("projects") or []:
        if isinstance(proj, dict):
            projects_parts.append(str(proj.get("title") or ""))
            projects_parts.append(str(proj.get("description") or ""))
            projects_parts.append(str(proj.get("tech_stack") or ""))
        else:
            projects_parts.append(str(proj))
    for cert in student.get("certifications") or []:
        if isinstance(cert, dict):
            projects_parts.append(str(cert.get("title") or ""))
            projects_parts.append(str(cert.get("issuer") or ""))
        else:
            projects_parts.append(str(cert))
    projects_parts.append(str(student.get("previous_experience") or ""))
    student_projects_text = " ".join(projects_parts)

    # Prepare internship corpora for vectorized TF-IDF cosine similarity
    int_skill_texts: List[str] = []
    int_edu_texts: List[str] = []
    int_interest_texts: List[str] = []
    int_full_texts: List[str] = []

    for item in internships:
        req = normalize_skill_list(item.get("required_skills") or [])
        pref = normalize_skill_list(item.get("preferred_skills") or [])
        all_sk = req + [s for s in pref if s not in req]

        int_skill_texts.append(" ".join(all_sk) + " " + str(item.get("title") or ""))
        int_edu_texts.append(
            " ".join(
                [
                    str(item.get("educational_qualification") or ""),
                    str(item.get("eligibility_criteria") or ""),
                    str(item.get("category") or ""),
                ]
            )
        )
        int_interest_texts.append(
            " ".join(
                [
                    str(item.get("title") or ""),
                    str(item.get("category") or ""),
                    str(item.get("description") or ""),
                    " ".join(all_sk),
                ]
            )
        )
        int_full_texts.append(
            " ".join(
                [
                    str(item.get("title") or ""),
                    str(item.get("category") or ""),
                    str(item.get("description") or ""),
                    " ".join(all_sk),
                ]
            )
        )

    skill_sims = compute_tfidf_cosine_similarity(student_skills_text, int_skill_texts)
    edu_sims = compute_tfidf_cosine_similarity(student_edu_text, int_edu_texts)
    interest_sims = compute_tfidf_cosine_similarity(student_interest_text, int_interest_texts)
    project_sims = compute_tfidf_cosine_similarity(student_projects_text, int_full_texts)

    # Combined profile TF-IDF similarity for transparent reporting
    full_student_text = " ".join(
        [student_skills_text, student_interest_text, student_edu_text, student_projects_text]
    )
    overall_tfidf_sims = compute_tfidf_cosine_similarity(full_student_text, int_full_texts)

    rows: List[Dict[str, Any]] = []

    for idx, internship in enumerate(internships):
        req_skills = internship.get("required_skills") or []
        pref_skills = internship.get("preferred_skills") or []

        matching, missing, related, overlap_score = match_skills(
            student_skills_norm, req_skills, pref_skills
        )

        # Hybrid Technical Skill Score (40% weight):
        # 75% normalized exact/family overlap + 25% scaled TF-IDF cosine similarity
        tfidf_skill_scaled = min(100.0, skill_sims[idx] * 145.0)
        if not student_skills_norm:
            technical_score = 0.0
        else:
            technical_score = round(
                min(100.0, overlap_score * 0.75 + tfidf_skill_scaled * 0.25), 2
            )

        education_score = _compute_education_score(student, internship, edu_sims[idx])

        # Interest score using TF-IDF similarity + preferred role substring boost
        pref_role = clean_text(str(student.get("preferred_role") or ""))
        int_title = clean_text(str(internship.get("title") or ""))
        int_cat = clean_text(str(internship.get("category") or ""))
        role_boost = 0.0
        if pref_role:
            role_tokens = {t for t in pref_role.split() if len(t) > 2}
            title_cat_tokens = set((int_title + " " + int_cat).split())
            if role_tokens and (role_tokens & title_cat_tokens):
                role_boost = 28.0 * (len(role_tokens & title_cat_tokens) / len(role_tokens))

        if not clean_text(student_interest_text):
            interest_score = 45.0
        else:
            interest_score = round(
                min(100.0, 22.0 + interest_sims[idx] * 140.0 + role_boost), 2
            )

        location_score = _compute_location_score(student, internship)
        experience_score = _compute_experience_score(student, project_sims[idx])
        other_score = _compute_other_score(student, internship)

        compatibility = (
            technical_score * WEIGHT_TECHNICAL
            + education_score * WEIGHT_EDUCATION
            + interest_score * WEIGHT_INTEREST
            + location_score * WEIGHT_LOCATION
            + experience_score * WEIGHT_EXPERIENCE
            + other_score * WEIGHT_OTHER
        )
        compatibility = round(float(np.clip(compatibility, 0.0, 100.0)), 2)

        explanation = _build_explanation(
            internship_title=str(internship.get("title") or "Internship"),
            matching_skills=matching,
            missing_skills=missing,
            related_skills=related,
            technical_score=technical_score,
            education_score=education_score,
            interest_score=interest_score,
            location_score=location_score,
            experience_score=experience_score,
            student_has_skills=bool(student_skills_norm),
        )

        rows.append(
            {
                "internship_id": internship.get("id"),
                "title": internship.get("title"),
                "company_name": internship.get("company_name"),
                "category": internship.get("category"),
                "compatibility_score": compatibility,
                "technical_score": technical_score,
                "education_score": education_score,
                "interest_score": interest_score,
                "location_score": location_score,
                "experience_score": experience_score,
                "other_score": other_score,
                "tfidf_similarity": round(overall_tfidf_sims[idx], 4),
                "matching_skills": matching,
                "missing_skills": missing,
                "related_skills": related,
                "explanation": explanation,
                "score_breakdown": {
                    "technical_weighted": round(technical_score * WEIGHT_TECHNICAL, 2),
                    "education_weighted": round(education_score * WEIGHT_EDUCATION, 2),
                    "interest_weighted": round(interest_score * WEIGHT_INTEREST, 2),
                    "location_weighted": round(location_score * WEIGHT_LOCATION, 2),
                    "experience_weighted": round(experience_score * WEIGHT_EXPERIENCE, 2),
                    "other_weighted": round(other_score * WEIGHT_OTHER, 2),
                },
            }
        )

    # Sort deterministically using Pandas DataFrame
    df = pd.DataFrame(rows)
    df = df.sort_values(
        by=["compatibility_score", "technical_score", "tfidf_similarity", "internship_id"],
        ascending=[False, False, False, True],
    ).reset_index(drop=True)

    if top_n is not None and top_n > 0:
        df = df.head(top_n)

    recommendations = df.to_dict(orient="records")

    return {
        "student_id": student.get("id"),
        "algorithm": "TF-IDF Cosine Similarity + 6-Factor Weighted Content-Based Engine",
        "weights": {
            "technical_skills": 40,
            "educational_qualification": 20,
            "career_interest": 15,
            "location_preference": 10,
            "projects_experience": 10,
            "other_preferences": 5,
        },
        "normalized_student_skills": [format_skill_display(s) for s in student_skills_norm],
        "total_evaluated": len(internships),
        "recommendations": recommendations,
    }


def analyze_skill_gap(
    student: Dict[str, Any],
    internships: List[Dict[str, Any]],
    target_internship_id: int | None = None,
) -> Dict[str, Any]:
    """
    Analyze student skill gaps against a specific internship or aggregated across
    all available/top recommended internships, and return a prioritized learning roadmap.
    """
    student_skills_raw: List[str] = []
    for field in ("skills", "programming_languages", "frameworks", "databases", "tools"):
        val = student.get(field)
        if isinstance(val, list):
            student_skills_raw.extend(val)
        elif isinstance(val, str) and val.strip():
            student_skills_raw.extend(val.split(","))

    student_norm = set(normalize_skill_list(student_skills_raw))
    current_display = [format_skill_display(s) for s in sorted(student_norm)]

    if target_internship_id is not None:
        target = next((i for i in internships if i.get("id") == target_internship_id), None)
        scope_internships = [target] if target else internships
        mode = "TARGET_INTERNSHIP" if target else "ALL_INTERNSHIPS"
    else:
        scope_internships = internships
        mode = "ALL_INTERNSHIPS"

    if not scope_internships:
        return {
            "mode": mode,
            "target_internship_id": target_internship_id,
            "current_skills": current_display,
            "matching_skills": [],
            "missing_skills": [],
            "skill_readiness_percentage": 0.0,
            "gap_frequency": [],
            "learning_roadmap": [],
            "summary": "No internships available for skill gap comparison.",
        }

    # Frequency analysis of demanded skills across scoped internships
    demand_counts: Dict[str, int] = {}
    matched_set: set[str] = set()
    missing_counts: Dict[str, int] = {}

    for item in scope_internships:
        req = normalize_skill_list(item.get("required_skills") or [])
        pref = normalize_skill_list(item.get("preferred_skills") or [])
        for sk in req:
            demand_counts[sk] = demand_counts.get(sk, 0) + 2  # Required weighted 2x
            if sk in student_norm:
                matched_set.add(sk)
            else:
                missing_counts[sk] = missing_counts.get(sk, 0) + 2
        for sk in pref:
            if sk in req:
                continue
            demand_counts[sk] = demand_counts.get(sk, 0) + 1
            if sk in student_norm:
                matched_set.add(sk)
            else:
                missing_counts[sk] = missing_counts.get(sk, 0) + 1

    total_demand = sum(demand_counts.values())
    covered_demand = sum(v for k, v in demand_counts.items() if k in student_norm)
    readiness = round((covered_demand / total_demand) * 100.0, 2) if total_demand else 0.0

    # Rank missing skills by demand frequency
    sorted_missing = sorted(missing_counts.items(), key=lambda kv: (-kv[1], kv[0]))
    gap_frequency = [
        {
            "skill": format_skill_display(sk),
            "normalized_skill": sk,
            "demand_weight": wt,
            "internship_mentions": sum(
                1
                for item in scope_internships
                if sk in normalize_skill_list(item.get("required_skills") or [])
                or sk in normalize_skill_list(item.get("preferred_skills") or [])
            ),
        }
        for sk, wt in sorted_missing[:12]
    ]

    roadmap: List[dict] = []
    for rank, (sk, _) in enumerate(sorted_missing[:8], start=1):
        priority = "HIGH" if rank <= 3 else "MEDIUM" if rank <= 6 else "LOW"
        item = get_learning_resource(sk, priority=priority)
        item["step"] = rank
        roadmap.append(item)

    if not sorted_missing:
        summary = "Excellent readiness! Your current profile covers all demanded skills in this comparison scope."
    else:
        top_gaps = ", ".join(format_skill_display(k) for k, _ in sorted_missing[:3])
        summary = (
            f"You currently cover {readiness:.1f}% of weighted skill demand. "
            f"Focusing next on {top_gaps} will unlock the highest boost in internship compatibility."
        )

    return {
        "mode": mode,
        "target_internship_id": target_internship_id,
        "target_title": scope_internships[0].get("title") if mode == "TARGET_INTERNSHIP" else None,
        "internships_analyzed": len(scope_internships),
        "current_skills": current_display,
        "matching_skills": [format_skill_display(s) for s in sorted(matched_set)],
        "missing_skills": [format_skill_display(s) for s, _ in sorted_missing],
        "skill_readiness_percentage": readiness,
        "gap_frequency": gap_frequency,
        "learning_roadmap": roadmap,
        "summary": summary,
    }
