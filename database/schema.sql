-- =====================================================================
-- AI-Based Internship Recommendation Engine (PM Internship Scheme Demo)
-- MySQL 8.0+ Normalized Database Schema
-- Note: Independent demonstration project; not affiliated with any
-- official government portal.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS pm_internship_ai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pm_internship_ai;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS recommendation_results;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS saved_internships;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS student_projects;
DROP TABLE IF EXISTS certifications;
DROP TABLE IF EXISTS internship_skills;
DROP TABLE IF EXISTS student_skills;
DROP TABLE IF EXISTS internships;
DROP TABLE IF EXISTS skills;
DROP TABLE IF EXISTS student_profiles;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. users
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('STUDENT', 'ADMIN') NOT NULL DEFAULT 'STUDENT',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    reset_token VARCHAR(255) NULL,
    reset_token_expiry DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role),
    INDEX idx_users_reset_token (reset_token)
) ENGINE=InnoDB;

-- 2. student_profiles
CREATE TABLE student_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    college_name VARCHAR(200),
    department VARCHAR(120),
    location VARCHAR(120),
    degree VARCHAR(100),
    specialization VARCHAR(120),
    cgpa DECIMAL(4, 2) CHECK (cgpa IS NULL OR (cgpa >= 0.00 AND cgpa <= 10.00)),
    graduation_year INT,
    education_level ENUM('DIPLOMA', 'UNDERGRADUATE', 'POSTGRADUATE', 'PHD') DEFAULT 'UNDERGRADUATE',
    previous_experience TEXT,
    preferred_role VARCHAR(160),
    preferred_location VARCHAR(160),
    preferred_work_mode ENUM('ONSITE', 'HYBRID', 'REMOTE', 'ANY') DEFAULT 'ANY',
    career_interests TEXT,
    resume_filename VARCHAR(255),
    resume_path VARCHAR(500),
    bio TEXT,
    profile_completion INT NOT NULL DEFAULT 0 CHECK (profile_completion >= 0 AND profile_completion <= 100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_student_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_student_grad_year (graduation_year),
    INDEX idx_student_pref_location (preferred_location),
    INDEX idx_student_edu_level (education_level)
) ENGINE=InnoDB;

-- 3. skills
CREATE TABLE skills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    normalized_name VARCHAR(100) NOT NULL UNIQUE,
    category ENUM('LANGUAGE', 'TECHNICAL', 'FRAMEWORK', 'DATABASE', 'TOOL', 'SOFT_SKILL', 'DOMAIN') NOT NULL DEFAULT 'TECHNICAL',
    INDEX idx_skills_category (category)
) ENGINE=InnoDB;

-- 4. student_skills
CREATE TABLE student_skills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    proficiency_level ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED') NOT NULL DEFAULT 'INTERMEDIATE',
    skill_source ENUM('LANGUAGE', 'TECHNICAL', 'FRAMEWORK', 'DATABASE', 'TOOL', 'OTHER') NOT NULL DEFAULT 'TECHNICAL',
    UNIQUE KEY uk_student_skill (student_profile_id, skill_id),
    CONSTRAINT fk_student_skills_profile FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_student_skills_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
    INDEX idx_student_skills_skill (skill_id)
) ENGINE=InnoDB;

-- 5. internships
CREATE TABLE internships (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    internship_code VARCHAR(40) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    company_name VARCHAR(180) NOT NULL,
    company_description TEXT,
    description TEXT NOT NULL,
    eligibility_criteria TEXT,
    educational_qualification VARCHAR(180) NOT NULL,
    min_education_level ENUM('DIPLOMA', 'UNDERGRADUATE', 'POSTGRADUATE', 'PHD') NOT NULL DEFAULT 'UNDERGRADUATE',
    duration_months INT NOT NULL DEFAULT 6 CHECK (duration_months > 0 AND duration_months <= 24),
    duration_label VARCHAR(60) NOT NULL,
    location VARCHAR(140) NOT NULL,
    work_mode ENUM('ONSITE', 'HYBRID', 'REMOTE') NOT NULL DEFAULT 'HYBRID',
    stipend_monthly DECIMAL(10, 2) NOT NULL DEFAULT 5000.00 CHECK (stipend_monthly >= 0),
    application_deadline DATE NOT NULL,
    available_positions INT NOT NULL DEFAULT 1 CHECK (available_positions >= 0),
    application_url VARCHAR(500),
    category VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_sample_data BOOLEAN NOT NULL DEFAULT TRUE,
    source_note VARCHAR(300) DEFAULT 'Demonstration internship listing modeled on typical PM Internship Scheme roles.',
    created_by BIGINT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_internships_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_internships_category (category),
    INDEX idx_internships_location (location),
    INDEX idx_internships_work_mode (work_mode),
    INDEX idx_internships_deadline (application_deadline),
    INDEX idx_internships_active (is_active),
    INDEX idx_internships_stipend (stipend_monthly)
) ENGINE=InnoDB;

-- 6. internship_skills
CREATE TABLE internship_skills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    internship_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    is_required BOOLEAN NOT NULL DEFAULT TRUE,
    weight DECIMAL(4, 2) NOT NULL DEFAULT 1.00,
    UNIQUE KEY uk_internship_skill (internship_id, skill_id),
    CONSTRAINT fk_internship_skills_internship FOREIGN KEY (internship_id) REFERENCES internships(id) ON DELETE CASCADE,
    CONSTRAINT fk_internship_skills_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
    INDEX idx_internship_skills_skill (skill_id)
) ENGINE=InnoDB;

-- 7. applications
CREATE TABLE applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id BIGINT NOT NULL,
    internship_id BIGINT NOT NULL,
    status ENUM('PENDING', 'UNDER_REVIEW', 'SHORTLISTED', 'SELECTED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    match_score_at_apply DECIMAL(5, 2) NULL,
    cover_note TEXT,
    admin_remarks TEXT,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_student_internship_app (student_profile_id, internship_id),
    CONSTRAINT fk_applications_profile FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_applications_internship FOREIGN KEY (internship_id) REFERENCES internships(id) ON DELETE CASCADE,
    INDEX idx_applications_status (status),
    INDEX idx_applications_applied_at (applied_at)
) ENGINE=InnoDB;

-- 8. saved_internships
CREATE TABLE saved_internships (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id BIGINT NOT NULL,
    internship_id BIGINT NOT NULL,
    saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_student_saved_internship (student_profile_id, internship_id),
    CONSTRAINT fk_saved_profile FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_saved_internship FOREIGN KEY (internship_id) REFERENCES internships(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. notifications
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('NEW_INTERNSHIP', 'MATCH_ALERT', 'DEADLINE_REMINDER', 'APPLICATION_UPDATE', 'PROFILE_REMINDER', 'SKILL_SUGGESTION', 'SYSTEM') NOT NULL DEFAULT 'SYSTEM',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    related_entity_id BIGINT NULL,
    related_entity_type VARCHAR(50) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notifications_user_read (user_id, is_read),
    INDEX idx_notifications_created (created_at)
) ENGINE=InnoDB;

-- 10. recommendation_results
CREATE TABLE recommendation_results (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id BIGINT NOT NULL,
    internship_id BIGINT NOT NULL,
    compatibility_score DECIMAL(5, 2) NOT NULL CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
    technical_score DECIMAL(5, 2) NOT NULL,
    education_score DECIMAL(5, 2) NOT NULL,
    interest_score DECIMAL(5, 2) NOT NULL,
    location_score DECIMAL(5, 2) NOT NULL,
    experience_score DECIMAL(5, 2) NOT NULL,
    other_score DECIMAL(5, 2) NOT NULL,
    tfidf_similarity DECIMAL(6, 4) NOT NULL,
    matching_skills_json TEXT,
    missing_skills_json TEXT,
    explanation TEXT NOT NULL,
    generated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_rec_student_internship (student_profile_id, internship_id),
    CONSTRAINT fk_rec_profile FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_rec_internship FOREIGN KEY (internship_id) REFERENCES internships(id) ON DELETE CASCADE,
    INDEX idx_rec_score (student_profile_id, compatibility_score DESC)
) ENGINE=InnoDB;

-- 11. certifications
CREATE TABLE certifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    issuer VARCHAR(160) NOT NULL,
    issue_date DATE NULL,
    credential_url VARCHAR(500) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_certifications_profile FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 12. student_projects
CREATE TABLE student_projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_profile_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    tech_stack VARCHAR(400),
    project_url VARCHAR(500) NULL,
    duration_label VARCHAR(80) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_projects_profile FOREIGN KEY (student_profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB;
