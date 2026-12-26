-- =====================================================================
-- Optional SQL Seed Script for MySQL Workbench
-- Note: When running Spring Boot with SEED_DEMO_DATA=true (default),
-- DataInitializer.java automatically populates these exact sample
-- records with BCrypt-hashed passwords on an empty database.
--
-- Demo Credentials:
--   Admin:   admin@internai.demo         / Admin@12345
--   Student: aarav.sharma@student.demo   / Student@12345
--   Student: priya.nair@student.demo     / Student@12345
--
-- All listings are sample demonstration records (not official govt data).
-- =====================================================================

USE pm_internship_ai;

INSERT IGNORE INTO skills (name, normalized_name, category) VALUES
('Java', 'java', 'LANGUAGE'),
('Python', 'python', 'LANGUAGE'),
('JavaScript', 'javascript', 'LANGUAGE'),
('TypeScript', 'typescript', 'LANGUAGE'),
('SQL', 'sql', 'DATABASE'),
('MySQL', 'mysql', 'DATABASE'),
('PostgreSQL', 'postgresql', 'DATABASE'),
('MongoDB', 'mongodb', 'DATABASE'),
('HTML', 'html', 'TECHNICAL'),
('CSS', 'css', 'TECHNICAL'),
('Tailwind CSS', 'tailwindcss', 'FRAMEWORK'),
('React', 'react', 'FRAMEWORK'),
('Node.js', 'node.js', 'FRAMEWORK'),
('Express.js', 'express.js', 'FRAMEWORK'),
('Spring Boot', 'spring boot', 'FRAMEWORK'),
('Hibernate', 'hibernate', 'FRAMEWORK'),
('REST API', 'rest api', 'TECHNICAL'),
('FastAPI', 'fastapi', 'FRAMEWORK'),
('Pandas', 'pandas', 'FRAMEWORK'),
('NumPy', 'numpy', 'FRAMEWORK'),
('Scikit-learn', 'scikit-learn', 'FRAMEWORK'),
('Machine Learning', 'machine learning', 'DOMAIN'),
('Data Analysis', 'data analysis', 'DOMAIN'),
('Statistics', 'statistics', 'DOMAIN'),
('Power BI', 'power bi', 'TOOL'),
('Tableau', 'tableau', 'TOOL'),
('Excel', 'excel', 'TOOL'),
('Git', 'git', 'TOOL'),
('Docker', 'docker', 'TOOL'),
('Kubernetes', 'kubernetes', 'TOOL'),
('AWS', 'aws', 'TOOL'),
('Linux', 'linux', 'TOOL'),
('CI/CD', 'ci/cd', 'TOOL'),
('Postman', 'postman', 'TOOL'),
('Maven', 'maven', 'TOOL'),
('UI/UX', 'ui/ux', 'DOMAIN'),
('Figma', 'figma', 'TOOL'),
('Cybersecurity', 'cybersecurity', 'DOMAIN'),
('Software Testing', 'software testing', 'DOMAIN'),
('Selenium', 'selenium', 'TOOL'),
('Flutter', 'flutter', 'FRAMEWORK'),
('AutoCAD', 'autocad', 'TOOL'),
('SolidWorks', 'solidworks', 'TOOL'),
('OOP', 'oop', 'TECHNICAL'),
('DSA', 'dsa', 'TECHNICAL');

-- Sample internships (replace created_by with admin user id if inserting manually)
INSERT IGNORE INTO internships (
    internship_code, title, company_name, company_description, description,
    eligibility_criteria, educational_qualification, min_education_level,
    duration_months, duration_label, location, work_mode, stipend_monthly,
    application_deadline, available_positions, category, is_active, is_sample_data, source_note
) VALUES
('PMI-DEMO-101', 'Java Developer Intern', 'Apex Digital Systems (Demo)',
 'Enterprise IT services company building banking and public-sector workflow platforms.',
 'Contribute to Spring Boot REST APIs, database schema migrations, unit tests, and Agile sprint deliveries.',
 'Pursuing B.Tech/B.E/MCA in CS/IT with strong OOP and SQL fundamentals.',
 'B.Tech / B.E / MCA in Computer Science or IT', 'UNDERGRADUATE',
 6, '6 Months', 'Bengaluru, Karnataka', 'HYBRID', 18000.00,
 DATE_ADD(CURDATE(), INTERVAL 28 DAY), 12, 'Software Development', TRUE, TRUE,
 'Sample demonstration listing modeled on PM Internship Scheme roles; not an official government posting.'),
('PMI-DEMO-102', 'Data Science & AI Intern', 'Bharat Analytics Lab (Demo)',
 'Applied analytics startup helping MSMEs adopt forecasting and BI dashboards.',
 'Clean real-world datasets, build TF-IDF & Scikit-learn models, and present insights via Power BI.',
 'Strong Python, statistics, and SQL skills. Final/pre-final year students preferred.',
 'B.Sc / B.Tech / M.Sc in Data Science, Statistics, or CS', 'UNDERGRADUATE',
 6, '6 Months', 'Hyderabad, Telangana', 'REMOTE', 20000.00,
 DATE_ADD(CURDATE(), INTERVAL 35 DAY), 8, 'Data Science & AI', TRUE, TRUE,
 'Sample demonstration listing modeled on PM Internship Scheme roles; not an official government posting.'),
('PMI-DEMO-103', 'Frontend React Developer Intern', 'PixelCraft Studio (Demo)',
 'Product engineering team crafting accessible SaaS interfaces and analytics portals.',
 'Build modular React components, integrate REST APIs, and craft responsive Tailwind CSS layouts.',
 'Hands-on portfolio in HTML, CSS, JavaScript, and React hooks.',
 'Any UG/PG degree in CS, IT, BCA, or Design', 'UNDERGRADUATE',
 4, '4 Months', 'Pune, Maharashtra', 'HYBRID', 15000.00,
 DATE_ADD(CURDATE(), INTERVAL 20 DAY), 6, 'Web Development', TRUE, TRUE,
 'Sample demonstration listing modeled on PM Internship Scheme roles; not an official government posting.');
