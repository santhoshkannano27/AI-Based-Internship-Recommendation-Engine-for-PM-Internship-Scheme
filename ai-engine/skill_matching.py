"""Skill matching, TF-IDF cosine similarity helpers, and skill gap roadmap generator."""

from __future__ import annotations

from typing import Dict, List, Set, Tuple

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from preprocessing import (
    clean_text,
    format_skill_display,
    get_skill_families,
    normalize_skill,
    normalize_skill_list,
)

# Curated learning roadmap catalog (official docs and widely trusted free resources)
LEARNING_RESOURCES: Dict[str, dict] = {
    "java": {
        "difficulty": "Beginner",
        "estimated_weeks": 4,
        "resource_title": "Oracle Java Tutorials & Dev.java",
        "resource_url": "https://dev.java/learn/",
        "focus_tip": "Master OOP, collections, streams, exception handling, and multithreading basics.",
    },
    "spring boot": {
        "difficulty": "Intermediate",
        "estimated_weeks": 4,
        "resource_title": "Spring Boot Official Guides",
        "resource_url": "https://spring.io/guides",
        "focus_tip": "Build REST APIs, dependency injection, Spring Data JPA, and Spring Security JWT.",
    },
    "spring data jpa": {
        "difficulty": "Intermediate",
        "estimated_weeks": 2,
        "resource_title": "Spring Data JPA Reference",
        "resource_url": "https://spring.io/projects/spring-data-jpa",
        "focus_tip": "Learn entity relationships, JPQL queries, pagination, and transactions.",
    },
    "hibernate": {
        "difficulty": "Intermediate",
        "estimated_weeks": 2,
        "resource_title": "Hibernate ORM Getting Started",
        "resource_url": "https://hibernate.org/orm/documentation/",
        "focus_tip": "Understand ORM mapping, lazy vs eager loading, and N+1 query optimization.",
    },
    "rest api": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "MDN HTTP & REST Guide",
        "resource_url": "https://developer.mozilla.org/en-US/docs/Web/HTTP",
        "focus_tip": "Practice HTTP methods, status codes, DTO design, pagination, and OpenAPI docs.",
    },
    "sql": {
        "difficulty": "Beginner",
        "estimated_weeks": 3,
        "resource_title": "SQLBolt Interactive Lessons",
        "resource_url": "https://sqlbolt.com/",
        "focus_tip": "Focus on JOINs, GROUP BY aggregations, subqueries, window functions, and indexing.",
    },
    "mysql": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "MySQL Official Tutorial",
        "resource_url": "https://dev.mysql.com/doc/refman/8.0/en/tutorial.html",
        "focus_tip": "Practice normalized schema design, foreign keys, indexing, and EXPLAIN plans.",
    },
    "postgresql": {
        "difficulty": "Intermediate",
        "estimated_weeks": 2,
        "resource_title": "PostgreSQL Tutorial",
        "resource_url": "https://www.postgresql.org/docs/current/tutorial.html",
        "focus_tip": "Explore JSONB columns, CTEs, indexing strategies, and query tuning.",
    },
    "python": {
        "difficulty": "Beginner",
        "estimated_weeks": 4,
        "resource_title": "Official Python Tutorial",
        "resource_url": "https://docs.python.org/3/tutorial/",
        "focus_tip": "Cover data structures, functions, OOP, virtual environments, and file handling.",
    },
    "pandas": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "Pandas User Guide",
        "resource_url": "https://pandas.pydata.org/docs/user_guide/10min.html",
        "focus_tip": "Practice DataFrame filtering, cleaning missing values, merges, and groupby summaries.",
    },
    "numpy": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "NumPy Absolute Beginners Guide",
        "resource_url": "https://numpy.org/doc/stable/user/absolute_beginners.html",
        "focus_tip": "Master vectorized operations, broadcasting, array slicing, and linear algebra.",
    },
    "scikit-learn": {
        "difficulty": "Intermediate",
        "estimated_weeks": 3,
        "resource_title": "Scikit-learn User Guide",
        "resource_url": "https://scikit-learn.org/stable/user_guide.html",
        "focus_tip": "Build pipelines for TF-IDF, classification, regression, clustering, and cross-validation.",
    },
    "machine learning": {
        "difficulty": "Intermediate",
        "estimated_weeks": 6,
        "resource_title": "Google Machine Learning Crash Course",
        "resource_url": "https://developers.google.com/machine-learning/crash-course",
        "focus_tip": "Learn feature engineering, evaluation metrics, overfitting control, and model deployment.",
    },
    "deep learning": {
        "difficulty": "Advanced",
        "estimated_weeks": 6,
        "resource_title": "PyTorch Deep Learning Tutorials",
        "resource_url": "https://pytorch.org/tutorials/",
        "focus_tip": "Understand neural networks, backpropagation, CNNs, and transfer learning.",
    },
    "tensorflow": {
        "difficulty": "Intermediate",
        "estimated_weeks": 4,
        "resource_title": "TensorFlow Tutorials",
        "resource_url": "https://www.tensorflow.org/tutorials",
        "focus_tip": "Train Keras models, inspect metrics in TensorBoard, and export SavedModels.",
    },
    "pytorch": {
        "difficulty": "Intermediate",
        "estimated_weeks": 4,
        "resource_title": "PyTorch Quickstart",
        "resource_url": "https://pytorch.org/tutorials/beginner/basics/quickstart_tutorial.html",
        "focus_tip": "Practice tensors, autograd, Dataset/DataLoader, and training loops.",
    },
    "javascript": {
        "difficulty": "Beginner",
        "estimated_weeks": 4,
        "resource_title": "MDN JavaScript Guide",
        "resource_url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
        "focus_tip": "Learn ES6+, async/await, Promises, DOM manipulation, and fetch API.",
    },
    "typescript": {
        "difficulty": "Intermediate",
        "estimated_weeks": 2,
        "resource_title": "TypeScript Handbook",
        "resource_url": "https://www.typescriptlang.org/docs/handbook/intro.html",
        "focus_tip": "Master interfaces, generics, union types, and strict typing in React/Node.",
    },
    "react": {
        "difficulty": "Intermediate",
        "estimated_weeks": 4,
        "resource_title": "React Official Docs (Learn)",
        "resource_url": "https://react.dev/learn",
        "focus_tip": "Build reusable components with hooks, routing, state management, and API calls.",
    },
    "node.js": {
        "difficulty": "Intermediate",
        "estimated_weeks": 3,
        "resource_title": "Node.js Learn Guides",
        "resource_url": "https://nodejs.org/en/learn",
        "focus_tip": "Work with Express APIs, middleware, async I/O, and authentication.",
    },
    "express.js": {
        "difficulty": "Intermediate",
        "estimated_weeks": 2,
        "resource_title": "Express.js Guide",
        "resource_url": "https://expressjs.com/en/starter/installing.html",
        "focus_tip": "Create clean routers, validation middleware, and centralized error handlers.",
    },
    "tailwindcss": {
        "difficulty": "Beginner",
        "estimated_weeks": 1,
        "resource_title": "Tailwind CSS Documentation",
        "resource_url": "https://tailwindcss.com/docs",
        "focus_tip": "Practice responsive grids, flexbox layouts, spacing scales, and reusable components.",
    },
    "html": {
        "difficulty": "Beginner",
        "estimated_weeks": 1,
        "resource_title": "MDN HTML Learning Area",
        "resource_url": "https://developer.mozilla.org/en-US/docs/Learn/HTML",
        "focus_tip": "Write semantic HTML5 markup, accessible forms, and SEO-friendly structure.",
    },
    "css": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "MDN CSS Learning Area",
        "resource_url": "https://developer.mozilla.org/en-US/docs/Learn/CSS",
        "focus_tip": "Master Flexbox, CSS Grid, media queries, animations, and custom properties.",
    },
    "docker": {
        "difficulty": "Intermediate",
        "estimated_weeks": 2,
        "resource_title": "Docker Get Started",
        "resource_url": "https://docs.docker.com/get-started/",
        "focus_tip": "Write clean Dockerfiles and orchestrate multi-service apps with Docker Compose.",
    },
    "kubernetes": {
        "difficulty": "Advanced",
        "estimated_weeks": 4,
        "resource_title": "Kubernetes Basics",
        "resource_url": "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
        "focus_tip": "Learn pods, deployments, services, config maps, and health probes.",
    },
    "aws": {
        "difficulty": "Intermediate",
        "estimated_weeks": 4,
        "resource_title": "AWS Skill Builder (Free Tier)",
        "resource_url": "https://explore.skillbuilder.aws/",
        "focus_tip": "Start with IAM, EC2, S3, RDS, and Lambda core fundamentals.",
    },
    "git": {
        "difficulty": "Beginner",
        "estimated_weeks": 1,
        "resource_title": "Pro Git Book (Free)",
        "resource_url": "https://git-scm.com/book/en/v2",
        "focus_tip": "Practice branching, pull requests, rebase vs merge, and resolving conflicts.",
    },
    "linux": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "Linux Journey",
        "resource_url": "https://linuxjourney.com/",
        "focus_tip": "Learn CLI navigation, permissions, processes, SSH, and shell scripting.",
    },
    "ci/cd": {
        "difficulty": "Intermediate",
        "estimated_weeks": 2,
        "resource_title": "GitHub Actions Quickstart",
        "resource_url": "https://docs.github.com/en/actions/quickstart",
        "focus_tip": "Automate build, lint, test, and container deployment pipelines.",
    },
    "power bi": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "Microsoft Learn Power BI Path",
        "resource_url": "https://learn.microsoft.com/en-us/training/powerplatform/power-bi/",
        "focus_tip": "Build interactive dashboards using Power Query, DAX measures, and data modeling.",
    },
    "tableau": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "Tableau Public Training Videos",
        "resource_url": "https://www.tableau.com/learn/training",
        "focus_tip": "Create storytelling dashboards, calculated fields, and filters.",
    },
    "excel": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "Microsoft Excel Training",
        "resource_url": "https://support.microsoft.com/en-us/excel",
        "focus_tip": "Master PivotTables, XLOOKUP, conditional formatting, and data cleaning.",
    },
    "figma": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "Figma Learn Design Guides",
        "resource_url": "https://help.figma.com/hc/en-us/categories/360002042553",
        "focus_tip": "Learn auto-layout, components, design systems, and clickable prototypes.",
    },
    "ui/ux": {
        "difficulty": "Beginner",
        "estimated_weeks": 3,
        "resource_title": "Google UX Design Concepts & Laws of UX",
        "resource_url": "https://lawsofux.com/",
        "focus_tip": "Practice user research, wireframing, usability heuristics, and accessibility.",
    },
    "selenium": {
        "difficulty": "Intermediate",
        "estimated_weeks": 2,
        "resource_title": "Selenium Official Documentation",
        "resource_url": "https://www.selenium.dev/documentation/",
        "focus_tip": "Automate end-to-end browser tests with locators, waits, and Page Object Model.",
    },
    "software testing": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "Guru99 Software Testing Guide",
        "resource_url": "https://www.guru99.com/software-testing.html",
        "focus_tip": "Write test cases, bug reports, regression suites, and API validation checks.",
    },
    "cybersecurity": {
        "difficulty": "Intermediate",
        "estimated_weeks": 5,
        "resource_title": "OWASP Top 10 & TryHackMe Intro",
        "resource_url": "https://owasp.org/www-project-top-ten/",
        "focus_tip": "Understand web vulnerabilities, authentication security, encryption, and SIEM basics.",
    },
    "flutter": {
        "difficulty": "Intermediate",
        "estimated_weeks": 4,
        "resource_title": "Flutter Official Codelabs",
        "resource_url": "https://docs.flutter.dev/get-started/codelab",
        "focus_tip": "Build responsive cross-platform UIs, state management, and REST integration.",
    },
    "mongodb": {
        "difficulty": "Beginner",
        "estimated_weeks": 2,
        "resource_title": "MongoDB University (Free)",
        "resource_url": "https://learn.mongodb.com/",
        "focus_tip": "Learn document schema design, CRUD, aggregation pipelines, and indexes.",
    },
    "maven": {
        "difficulty": "Beginner",
        "estimated_weeks": 1,
        "resource_title": "Apache Maven Getting Started",
        "resource_url": "https://maven.apache.org/guides/getting-started/",
        "focus_tip": "Understand pom.xml dependencies, build lifecycle, and plugins.",
    },
    "fastapi": {
        "difficulty": "Intermediate",
        "estimated_weeks": 2,
        "resource_title": "FastAPI Official Tutorial",
        "resource_url": "https://fastapi.tiangolo.com/tutorial/",
        "focus_tip": "Build validated typed endpoints, dependency injection, and OpenAPI schemas.",
    },
    "dsa": {
        "difficulty": "Intermediate",
        "estimated_weeks": 6,
        "resource_title": "NeetCode / CS50 Foundations",
        "resource_url": "https://neetcode.io/roadmap",
        "focus_tip": "Practice arrays, hash maps, trees, graphs, dynamic programming, and complexity analysis.",
    },
    "data analysis": {
        "difficulty": "Beginner",
        "estimated_weeks": 3,
        "resource_title": "Kaggle Learn Data Analysis",
        "resource_url": "https://www.kaggle.com/learn",
        "focus_tip": "Practice exploratory analysis, visualization, hypothesis testing, and storytelling.",
    },
    "statistics": {
        "difficulty": "Intermediate",
        "estimated_weeks": 3,
        "resource_title": "Khan Academy Statistics & Probability",
        "resource_url": "https://www.khanacademy.org/math/statistics-probability",
        "focus_tip": "Focus on distributions, p-values, confidence intervals, and correlation.",
    },
}


def compute_tfidf_cosine_similarity(source_text: str, target_texts: List[str]) -> List[float]:
    """Compute TF-IDF cosine similarity between one source text and multiple target texts."""
    cleaned_source = clean_text(source_text)
    cleaned_targets = [clean_text(t) for t in target_texts]

    if not cleaned_source or not any(cleaned_targets):
        return [0.0 for _ in target_texts]

    corpus = [cleaned_source] + cleaned_targets
    try:
        vectorizer = TfidfVectorizer(
            lowercase=True,
            stop_words="english",
            ngram_range=(1, 2),
            token_pattern=r"(?u)\b[\w\+\#\.]+\b",
            sublinear_tf=True,
        )
        tfidf_matrix = vectorizer.fit_transform(corpus)
        sims = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()
        return [float(max(0.0, min(1.0, s))) for s in sims]
    except ValueError:
        # Happens when corpus contains only stop words or empty tokens
        return [0.0 for _ in target_texts]


def match_skills(
    student_skills_raw: List[str],
    required_skills_raw: List[str],
    preferred_skills_raw: List[str] | None = None,
) -> Tuple[List[str], List[str], List[str], float]:
    """
    Compare normalized student skills against internship required and preferred skills.

    Returns:
        matching_display: human-readable exact matched skills
        missing_display: human-readable missing required/preferred skills
        related_display: skills in the same semantic family that provide partial credit
        overlap_score: 0..100 weighted skill overlap score
    """
    student_norm = set(normalize_skill_list(student_skills_raw))
    required_norm = normalize_skill_list(required_skills_raw)
    preferred_norm = [
        s for s in normalize_skill_list(preferred_skills_raw or []) if s not in required_norm
    ]

    if not required_norm and not preferred_norm:
        return ([], [], [], 50.0)

    if not student_norm:
        all_missing = [format_skill_display(s) for s in (required_norm + preferred_norm)]
        return ([], all_missing, [], 0.0)

    student_families: Set[str] = set()
    for sk in student_norm:
        student_families.update(get_skill_families(sk))

    matching: List[str] = []
    missing_req: List[str] = []
    missing_pref: List[str] = []
    related: List[str] = []

    req_points = 0.0
    for req in required_norm:
        if req in student_norm:
            matching.append(format_skill_display(req))
            req_points += 1.0
        else:
            req_fams = get_skill_families(req)
            if req_fams and (req_fams & student_families):
                related.append(format_skill_display(req))
                req_points += 0.35
            missing_req.append(format_skill_display(req))

    pref_points = 0.0
    for pref in preferred_norm:
        if pref in student_norm:
            matching.append(format_skill_display(pref))
            pref_points += 1.0
        else:
            pref_fams = get_skill_families(pref)
            if pref_fams and (pref_fams & student_families):
                related.append(format_skill_display(pref))
                pref_points += 0.25
            missing_pref.append(format_skill_display(pref))

    # Required skills contribute 80% of overlap score; preferred skills contribute 20%
    if required_norm and preferred_norm:
        req_ratio = req_points / len(required_norm)
        pref_ratio = pref_points / len(preferred_norm)
        overlap_score = (req_ratio * 0.80 + pref_ratio * 0.20) * 100.0
    elif required_norm:
        overlap_score = (req_points / len(required_norm)) * 100.0
    else:
        overlap_score = (pref_points / len(preferred_norm)) * 100.0

    missing_combined = missing_req + missing_pref
    return (matching, missing_combined, related, round(min(100.0, overlap_score), 2))


def get_learning_resource(skill: str, priority: str = "HIGH") -> dict:
    """Return structured learning recommendation metadata for a missing skill."""
    norm = normalize_skill(skill)
    info = LEARNING_RESOURCES.get(norm)
    if info:
        return {
            "skill": format_skill_display(norm),
            "priority": priority,
            "difficulty": info["difficulty"],
            "estimated_weeks": info["estimated_weeks"],
            "resource_title": info["resource_title"],
            "resource_url": info["resource_url"],
            "focus_tip": info["focus_tip"],
        }
    return {
        "skill": format_skill_display(norm),
        "priority": priority,
        "difficulty": "Intermediate",
        "estimated_weeks": 2,
        "resource_title": f"Official {format_skill_display(norm)} Documentation & Tutorials",
        "resource_url": f"https://www.google.com/search?q={format_skill_display(norm).replace(' ', '+')}+official+tutorial",
        "focus_tip": f"Build a small hands-on mini-project using {format_skill_display(norm)} to strengthen practical familiarity.",
    }
