"""Text and skill preprocessing utilities for the AI Recommendation Engine."""

from __future__ import annotations

import re
from typing import Iterable, List, Set

# Canonical alias dictionary to normalize common skill variations
SKILL_ALIASES: dict[str, str] = {
    "js": "javascript",
    "es6": "javascript",
    "ecmascript": "javascript",
    "ts": "typescript",
    "py": "python",
    "python3": "python",
    "python 3": "python",
    "reactjs": "react",
    "react.js": "react",
    "react js": "react",
    "nextjs": "next.js",
    "next js": "next.js",
    "vuejs": "vue.js",
    "vue": "vue.js",
    "angularjs": "angular",
    "nodejs": "node.js",
    "node js": "node.js",
    "node": "node.js",
    "expressjs": "express.js",
    "express": "express.js",
    "springboot": "spring boot",
    "spring-boot": "spring boot",
    "spring framework": "spring",
    "spring mvc": "spring boot",
    "rest": "rest api",
    "restful api": "rest api",
    "restful apis": "rest api",
    "rest apis": "rest api",
    "apis": "rest api",
    "hibernate orm": "hibernate",
    "jpa/hibernate": "hibernate",
    "jpa": "spring data jpa",
    "postgres": "postgresql",
    "psql": "postgresql",
    "mssql": "sql server",
    "ms sql": "sql server",
    "structured query language": "sql",
    "mongo": "mongodb",
    "nosql": "mongodb",
    "html5": "html",
    "css3": "css",
    "tailwind": "tailwindcss",
    "tailwind css": "tailwindcss",
    "bootstrap 5": "bootstrap",
    "ml": "machine learning",
    "dl": "deep learning",
    "ai": "artificial intelligence",
    "nlp": "natural language processing",
    "cv": "computer vision",
    "sklearn": "scikit-learn",
    "scikit learn": "scikit-learn",
    "tf": "tensorflow",
    "torch": "pytorch",
    "np": "numpy",
    "pd": "pandas",
    "powerbi": "power bi",
    "ms excel": "excel",
    "microsoft excel": "excel",
    "k8s": "kubernetes",
    "amazon web services": "aws",
    "google cloud": "gcp",
    "google cloud platform": "gcp",
    "microsoft azure": "azure",
    "ci cd": "ci/cd",
    "cicd": "ci/cd",
    "cpp": "c++",
    "cplusplus": "c++",
    "csharp": "c#",
    "dotnet": ".net",
    "dot net": ".net",
    "golang": "go",
    "github": "git",
    "git/github": "git",
    "version control": "git",
    "data structures": "dsa",
    "data structures and algorithms": "dsa",
    "object oriented programming": "oop",
    "oops": "oop",
    "ui ux": "ui/ux",
    "ui/ux design": "ui/ux",
    "user interface": "ui/ux",
    "user experience": "ui/ux",
    "autocad": "autocad",
    "solid works": "solidworks",
    "embedded": "embedded systems",
    "internet of things": "iot",
    "qa": "software testing",
    "testing": "software testing",
    "automation testing": "selenium",
    "cyber security": "cybersecurity",
    "infosec": "cybersecurity",
    "network security": "cybersecurity",
    "seo/sem": "seo",
    "content writing": "content marketing",
    "digital marketing": "digital marketing",
    "financial modeling": "financial analysis",
    "accounting": "financial analysis",
}

# Related skill families for partial semantic credit in skill matching
SKILL_FAMILIES: dict[str, set[str]] = {
    "sql_db": {"sql", "mysql", "postgresql", "sql server", "oracle sql", "sqlite"},
    "java_eco": {"java", "spring", "spring boot", "spring data jpa", "hibernate", "maven"},
    "js_frontend": {"javascript", "typescript", "react", "next.js", "vue.js", "angular", "html", "css", "tailwindcss"},
    "js_backend": {"javascript", "typescript", "node.js", "express.js", "rest api"},
    "python_data": {"python", "pandas", "numpy", "scikit-learn", "matplotlib", "data analysis", "machine learning"},
    "ml_ai": {"machine learning", "deep learning", "tensorflow", "pytorch", "natural language processing", "computer vision", "scikit-learn"},
    "cloud_devops": {"aws", "azure", "gcp", "docker", "kubernetes", "ci/cd", "linux", "terraform"},
    "bi_analytics": {"excel", "power bi", "tableau", "sql", "data analysis", "statistics"},
    "mobile": {"flutter", "dart", "react native", "android", "kotlin", "swift"},
    "qa": {"software testing", "selenium", "junit", "postman", "cypress"},
    "design": {"ui/ux", "figma", "wireframing", "prototyping", "adobe xd"},
    "core_mech": {"autocad", "solidworks", "cad", "matlab", "thermodynamics"},
    "iot_embedded": {"iot", "embedded systems", "arduino", "raspberry pi", "c", "c++"},
}

EDUCATION_RANK: dict[str, int] = {
    "high_school": 1,
    "diploma": 2,
    "undergraduate": 3,
    "bachelor": 3,
    "b.tech": 3,
    "btech": 3,
    "b.e": 3,
    "be": 3,
    "b.sc": 3,
    "bsc": 3,
    "bca": 3,
    "b.com": 3,
    "bba": 3,
    "postgraduate": 4,
    "master": 4,
    "m.tech": 4,
    "mtech": 4,
    "m.sc": 4,
    "msc": 4,
    "mca": 4,
    "mba": 4,
    "phd": 5,
    "doctorate": 5,
}

# Indian metro/state adjacency groupings for realistic location scoring
CITY_STATE_MAP: dict[str, str] = {
    "bengaluru": "karnataka",
    "bangalore": "karnataka",
    "mysuru": "karnataka",
    "hyderabad": "telangana",
    "secunderabad": "telangana",
    "pune": "maharashtra",
    "mumbai": "maharashtra",
    "navi mumbai": "maharashtra",
    "nagpur": "maharashtra",
    "thane": "maharashtra",
    "chennai": "tamil nadu",
    "coimbatore": "tamil nadu",
    "madurai": "tamil nadu",
    "new delhi": "delhi ncr",
    "delhi": "delhi ncr",
    "noida": "delhi ncr",
    "gurugram": "delhi ncr",
    "gurgaon": "delhi ncr",
    "faridabad": "delhi ncr",
    "ghaziabad": "delhi ncr",
    "kolkata": "west bengal",
    "ahmedabad": "gujarat",
    "gandhinagar": "gujarat",
    "surat": "gujarat",
    "jaipur": "rajasthan",
    "kochi": "kerala",
    "thiruvananthapuram": "kerala",
    "trivandrum": "kerala",
    "indore": "madhya pradesh",
    "bhopal": "madhya pradesh",
    "bhubaneswar": "odisha",
    "chandigarh": "chandigarh",
    "mohali": "chandigarh",
    "lucknow": "uttar pradesh",
    "kanpur": "uttar pradesh",
    "visakhapatnam": "andhra pradesh",
    "vijayawada": "andhra pradesh",
    "patna": "bihar",
    "ranchi": "jharkhand",
    "guwahati": "assam",
}

DISPLAY_NAME_OVERRIDES: dict[str, str] = {
    "sql": "SQL",
    "mysql": "MySQL",
    "postgresql": "PostgreSQL",
    "html": "HTML",
    "css": "CSS",
    "javascript": "JavaScript",
    "typescript": "TypeScript",
    "tailwindcss": "Tailwind CSS",
    "node.js": "Node.js",
    "express.js": "Express.js",
    "next.js": "Next.js",
    "vue.js": "Vue.js",
    "rest api": "REST API",
    "spring data jpa": "Spring Data JPA",
    "aws": "AWS",
    "gcp": "GCP",
    "ci/cd": "CI/CD",
    "dsa": "DSA",
    "oop": "OOP",
    "ui/ux": "UI/UX",
    "iot": "IoT",
    "seo": "SEO",
    "power bi": "Power BI",
    "autocad": "AutoCAD",
    "solidworks": "SolidWorks",
    "mongodb": "MongoDB",
    "pytorch": "PyTorch",
    "tensorflow": "TensorFlow",
    "scikit-learn": "Scikit-learn",
    "numpy": "NumPy",
    "pandas": "Pandas",
    "fastapi": "FastAPI",
    "c++": "C++",
    "c#": "C#",
    ".net": ".NET",
    "php": "PHP",
    "jwt": "JWT",
    "api": "API",
}


def clean_text(text: str | None) -> str:
    """Lowercase, collapse punctuation (preserving +, #, . inside tokens), and strip whitespace."""
    if not text:
        return ""
    value = text.lower().strip()
    value = re.sub(r"[/,|;:\(\)\[\]{}]+", " ", value)
    value = re.sub(r"[^\w\s\+\#\.\-]", " ", value)
    value = re.sub(r"\s+", " ", value)
    return value.strip()


def normalize_skill(skill: str | None) -> str:
    """Normalize a raw skill name into its canonical lowercase identifier."""
    if not skill:
        return ""
    raw = re.sub(r"\s+", " ", skill.lower().strip())
    raw = raw.strip(".,;:")
    if not raw:
        return ""
    if raw in SKILL_ALIASES:
        return SKILL_ALIASES[raw]
    # Try hyphen/dot collapsed lookup
    collapsed = raw.replace("-", " ").replace("_", " ")
    collapsed = re.sub(r"\s+", " ", collapsed).strip()
    if collapsed in SKILL_ALIASES:
        return SKILL_ALIASES[collapsed]
    return collapsed


def format_skill_display(normalized: str) -> str:
    """Convert normalized skill string into clean human-readable display name."""
    if normalized in DISPLAY_NAME_OVERRIDES:
        return DISPLAY_NAME_OVERRIDES[normalized]
    return " ".join(part.capitalize() for part in normalized.split())


def normalize_skill_list(skills: Iterable[str] | None) -> List[str]:
    """Normalize and deduplicate a list of skills while preserving order."""
    if not skills:
        return []
    seen: Set[str] = set()
    result: List[str] = []
    for item in skills:
        if not item:
            continue
        # Support comma-separated skill entries gracefully
        parts = [p.strip() for p in re.split(r"[,;\n]+", str(item)) if p.strip()]
        for part in parts:
            norm = normalize_skill(part)
            if norm and norm not in seen:
                seen.add(norm)
                result.append(norm)
    return result


def get_skill_families(skill: str) -> Set[str]:
    """Return all semantic family keys containing the normalized skill."""
    norm = normalize_skill(skill)
    return {fam for fam, members in SKILL_FAMILIES.items() if norm in members}


def parse_education_rank(level_or_degree: str | None) -> int:
    """Determine numeric rank (1..5) for an education level or degree string."""
    if not level_or_degree:
        return 0
    val = level_or_degree.lower().strip()
    if val in EDUCATION_RANK:
        return EDUCATION_RANK[val]
    for key, rank in sorted(EDUCATION_RANK.items(), key=lambda x: -len(x[0])):
        if key in val:
            return rank
    return 3  # Default to undergraduate level when unspecified degree text exists


def extract_city_and_state(location: str | None) -> tuple[str, str]:
    """Normalize location string and resolve Indian state grouping when known."""
    if not location:
        return ("", "")
    loc = clean_text(location)
    if "remote" in loc or "work from home" in loc or "wfh" in loc:
        return ("remote", "remote")
    if "anywhere" in loc or "pan india" in loc or "all india" in loc or "any" == loc:
        return ("anywhere", "anywhere")
    for city, state in CITY_STATE_MAP.items():
        if city in loc:
            return (city, state)
    # Check if a state name directly appears
    for state in set(CITY_STATE_MAP.values()):
        if state in loc:
            return ("", state)
    return (loc, loc)
