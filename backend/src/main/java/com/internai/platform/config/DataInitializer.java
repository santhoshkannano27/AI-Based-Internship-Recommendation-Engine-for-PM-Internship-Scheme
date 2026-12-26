package com.internai.platform.config;

import com.internai.platform.entity.*;
import com.internai.platform.repository.*;
import com.internai.platform.service.SkillService;
import com.internai.platform.service.StudentProfileService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final InternshipRepository internshipRepository;
    private final ApplicationRepository applicationRepository;
    private final SavedInternshipRepository savedRepository;
    private final NotificationRepository notificationRepository;
    private final SkillService skillService;
    private final StudentProfileService profileService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    public DataInitializer(
            UserRepository userRepository,
            StudentProfileRepository profileRepository,
            InternshipRepository internshipRepository,
            ApplicationRepository applicationRepository,
            SavedInternshipRepository savedRepository,
            NotificationRepository notificationRepository,
            SkillService skillService,
            StudentProfileService profileService,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.internshipRepository = internshipRepository;
        this.applicationRepository = applicationRepository;
        this.savedRepository = savedRepository;
        this.notificationRepository = notificationRepository;
        this.skillService = skillService;
        this.profileService = profileService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled || userRepository.count() > 0) {
            return;
        }
        log.info("Seeding demonstration data (clearly labeled as sample records)...");

        User admin = createUser("Platform Administrator", "admin@internai.demo", "+91-9000000001", "Admin@12345", Role.ADMIN);

        User s1 = createUser("Aarav Sharma", "aarav.sharma@student.demo", "+91-9876543210", "Student@12345", Role.STUDENT);
        StudentProfile p1 = createStudentProfile(
                s1, "National Institute of Technology Karnataka", "Computer Science & Engineering",
                "Bengaluru, Karnataka", "B.Tech", "Computer Science", new BigDecimal("8.65"), 2027,
                EducationLevel.UNDERGRADUATE, "Java Backend Developer", "Bengaluru, Hyderabad, Remote", WorkMode.HYBRID,
                "Backend engineering, scalable REST APIs, enterprise Java, cloud microservices",
                "Student coding club backend mentor for 6 months",
                "Final-year CSE student passionate about Java, APIs, and distributed systems.",
                List.of("Java", "Python", "SQL"),
                List.of("OOP", "DSA"),
                List.of("HTML", "CSS"),
                List.of("MySQL"),
                List.of("Git", "Postman"),
                List.of(new String[]{"Campus Placement Portal", "Built REST API backend for student applications using Java and MySQL.", "Java, SQL, MySQL, HTML, CSS", "https://github.com/demo/campus-portal", "3 months"}),
                List.of(new String[]{"Oracle Java Foundations", "Oracle Academy"})
        );

        User s2 = createUser("Priya Nair", "priya.nair@student.demo", "+91-9876543211", "Student@12345", Role.STUDENT);
        createStudentProfile(
                s2, "St. Xavier's College", "Data Science",
                "Hyderabad, Telangana", "B.Sc", "Data Science & Analytics", new BigDecimal("8.92"), 2026,
                EducationLevel.UNDERGRADUATE, "Data Science Intern", "Remote, Hyderabad", WorkMode.REMOTE,
                "Machine learning, predictive analytics, business intelligence, NLP",
                "Research assistant analyzing open agricultural datasets",
                "Analytical learner focused on Python data pipelines and interpretable ML.",
                List.of("Python", "SQL"),
                List.of("Machine Learning", "Data Analysis", "Statistics"),
                List.of("Pandas", "NumPy", "Scikit-learn"),
                List.of("PostgreSQL"),
                List.of("Power BI", "Excel"),
                List.of(new String[]{"Crop Yield Predictor", "Trained regression models on regional weather and soil data.", "Python, Pandas, Scikit-learn, Power BI", "https://github.com/demo/crop-yield", "4 months"}),
                List.of(new String[]{"Google Data Analytics Certificate", "Coursera"})
        );

        String note = "Sample demonstration listing modeled on PM Internship Scheme roles; not an official government posting.";

        Internship i1 = createInternship(admin, "PMI-DEMO-101", "Java Developer Intern", "Apex Digital Systems (Demo)",
                "Enterprise IT services company building banking and public-sector workflow platforms.",
                "Contribute to Spring Boot REST APIs, database schema migrations, unit tests, and Agile sprint deliveries.",
                "Pursuing B.Tech/B.E/MCA in CS/IT with strong OOP and SQL fundamentals.",
                "B.Tech / B.E / MCA in Computer Science or IT", EducationLevel.UNDERGRADUATE,
                6, "6 Months", "Bengaluru, Karnataka", WorkMode.HYBRID, new BigDecimal("18000"),
                LocalDate.now().plusDays(28), 12, "Software Development", note,
                List.of("Java", "SQL", "Spring Boot", "REST API"),
                List.of("Hibernate", "Git", "MySQL", "Maven")
        );

        Internship i2 = createInternship(admin, "PMI-DEMO-102", "Data Science & AI Intern", "Bharat Analytics Lab (Demo)",
                "Applied analytics startup helping MSMEs adopt forecasting and BI dashboards.",
                "Clean real-world datasets, build TF-IDF & Scikit-learn models, and present insights via Power BI.",
                "Strong Python, statistics, and SQL skills. Final/pre-final year students preferred.",
                "B.Sc / B.Tech / M.Sc in Data Science, Statistics, or CS", EducationLevel.UNDERGRADUATE,
                6, "6 Months", "Hyderabad, Telangana", WorkMode.REMOTE, new BigDecimal("20000"),
                LocalDate.now().plusDays(35), 8, "Data Science & AI", note,
                List.of("Python", "Pandas", "NumPy", "Scikit-learn", "SQL"),
                List.of("Machine Learning", "Power BI", "Statistics")
        );

        Internship i3 = createInternship(admin, "PMI-DEMO-103", "Frontend React Developer Intern", "PixelCraft Studio (Demo)",
                "Product engineering team crafting accessible SaaS interfaces and analytics portals.",
                "Build modular React components, integrate REST APIs, and craft responsive Tailwind CSS layouts.",
                "Hands-on portfolio in HTML, CSS, JavaScript, and React hooks.",
                "Any UG/PG degree in CS, IT, BCA, or Design", EducationLevel.UNDERGRADUATE,
                4, "4 Months", "Pune, Maharashtra", WorkMode.HYBRID, new BigDecimal("15000"),
                LocalDate.now().plusDays(20), 6, "Web Development", note,
                List.of("React", "JavaScript", "HTML", "CSS", "Tailwind CSS"),
                List.of("TypeScript", "Git", "REST API")
        );

        createInternship(admin, "PMI-DEMO-104", "Full Stack MERN Intern", "CloudNova Innovations (Demo)",
                "Cloud-native web consultancy delivering SME commerce and logistics tools.",
                "Develop end-to-end features across React frontend, Node.js/Express APIs, and MongoDB.",
                "Basic full-stack project experience with JavaScript and databases.",
                "B.Tech / BCA / B.Sc IT / MCA", EducationLevel.UNDERGRADUATE,
                6, "6 Months", "Noida, Delhi NCR", WorkMode.HYBRID, new BigDecimal("16000"),
                LocalDate.now().plusDays(40), 10, "Web Development", note,
                List.of("JavaScript", "React", "Node.js", "Express.js", "MongoDB"),
                List.of("Git", "Tailwind CSS", "REST API")
        );

        createInternship(admin, "PMI-DEMO-105", "Business Intelligence Analyst Intern", "FinBridge Advisory (Demo)",
                "Financial analytics and operations advisory serving growing manufacturing firms.",
                "Automate KPI reporting using SQL queries, Excel modeling, and interactive Power BI dashboards.",
                "Comfort with spreadsheets, SQL aggregations, and data storytelling.",
                "B.Com / BBA / B.Sc / B.Tech (Any analytical stream)", EducationLevel.UNDERGRADUATE,
                6, "6 Months", "Mumbai, Maharashtra", WorkMode.ONSITE, new BigDecimal("12000"),
                LocalDate.now().plusDays(18), 15, "Data & Analytics", note,
                List.of("SQL", "Excel", "Power BI", "Data Analysis"),
                List.of("Tableau", "Python", "Statistics")
        );

        createInternship(admin, "PMI-DEMO-106", "Cloud & DevOps Intern", "InfraGrid Technologies (Demo)",
                "Managed infrastructure provider supporting high-availability web deployments.",
                "Assist with Docker containerization, Linux server hardening, AWS deployments, and CI/CD pipelines.",
                "Interest in Linux, Git workflows, scripting, and cloud fundamentals.",
                "B.Tech / B.E / MCA in CS, IT, or ECE", EducationLevel.UNDERGRADUATE,
                6, "6 Months", "Chennai, Tamil Nadu", WorkMode.HYBRID, new BigDecimal("17500"),
                LocalDate.now().plusDays(32), 5, "Cloud & DevOps", note,
                List.of("Linux", "Docker", "AWS", "Git", "CI/CD"),
                List.of("Kubernetes", "Python")
        );

        createInternship(admin, "PMI-DEMO-107", "UI/UX Product Design Intern", "DesignVerse Labs (Demo)",
                "Human-centered design studio specializing in edtech and citizen-service apps.",
                "Run usability research, wireframe user flows, and build interactive Figma design systems.",
                "Portfolio showcasing 2+ web or mobile interface design case studies.",
                "B.Des / BCA / B.Tech / Any Degree with Design Portfolio", EducationLevel.DIPLOMA,
                3, "3 Months", "Bengaluru, Karnataka", WorkMode.REMOTE, new BigDecimal("10000"),
                LocalDate.now().plusDays(25), 7, "UI/UX Design", note,
                List.of("UI/UX", "Figma"),
                List.of("HTML", "CSS")
        );

        createInternship(admin, "PMI-DEMO-108", "Cybersecurity Analyst Intern", "ShieldNet Defense (Demo)",
                "Security operations firm conducting vulnerability assessments and SOC monitoring.",
                "Support OWASP API testing, log analysis, phishing simulations, and security reporting.",
                "Basic networking, Linux, and web security concepts.",
                "B.Tech / B.Sc / M.Sc in CS, IT, or Cybersecurity", EducationLevel.UNDERGRADUATE,
                6, "6 Months", "New Delhi, Delhi NCR", WorkMode.ONSITE, new BigDecimal("14000"),
                LocalDate.now().plusDays(22), 4, "Cybersecurity", note,
                List.of("Cybersecurity", "Linux", "Python"),
                List.of("SQL", "Git")
        );

        createInternship(admin, "PMI-DEMO-109", "QA Automation Testing Intern", "VerifyPro Software (Demo)",
                "Quality engineering partner for enterprise ERP and healthcare software.",
                "Write regression test suites, automate UI flows with Selenium, and validate REST endpoints via Postman.",
                "Attention to detail, test case design, and Java/Python scripting basics.",
                "B.Tech / BCA / B.Sc CS / MCA", EducationLevel.UNDERGRADUATE,
                6, "6 Months", "Jaipur, Rajasthan", WorkMode.REMOTE, new BigDecimal("11000"),
                LocalDate.now().plusDays(30), 9, "Quality Assurance", note,
                List.of("Software Testing", "Selenium", "Java", "Postman"),
                List.of("SQL", "Git")
        );

        createInternship(admin, "PMI-DEMO-110", "Python Backend FastAPI Intern", "DataPulse Systems (Demo)",
                "AI-first product company developing microservices for document processing.",
                "Build typed FastAPI services, PostgreSQL queries, and integrate ML inference endpoints.",
                "Good Python OOP skills and familiarity with HTTP APIs.",
                "B.Tech / B.Sc CS / M.Sc / MCA", EducationLevel.UNDERGRADUATE,
                6, "6 Months", "Kochi, Kerala", WorkMode.REMOTE, new BigDecimal("16500"),
                LocalDate.now().plusDays(42), 6, "Software Development", note,
                List.of("Python", "FastAPI", "PostgreSQL", "REST API"),
                List.of("Docker", "Git", "Machine Learning")
        );

        createInternship(admin, "PMI-DEMO-111", "Mobile App Flutter Intern", "MoveSmart Mobility (Demo)",
                "Smart transit startup building commuter apps for tier-2 Indian cities.",
                "Develop cross-platform Flutter screens, connect REST APIs, and optimize app responsiveness.",
                "Familiarity with Flutter/Dart or mobile UI development.",
                "B.Tech / BCA / Diploma in CS/IT", EducationLevel.DIPLOMA,
                4, "4 Months", "Ahmedabad, Gujarat", WorkMode.HYBRID, new BigDecimal("13000"),
                LocalDate.now().plusDays(16), 5, "Mobile Development", note,
                List.of("Flutter", "REST API", "Git"),
                List.of("Java", "UI/UX")
        );

        createInternship(admin, "PMI-DEMO-112", "CAD & Mechanical Design Intern", "PrecisionWorks Auto (Demo)",
                "Industrial engineering firm producing precision EV drivetrain components.",
                "Assist senior engineers with 3D part modeling, GD&T drawings, and tolerance studies.",
                "B.Tech/Diploma in Mechanical or Automobile Engineering.",
                "B.Tech / B.E / Diploma in Mechanical Engineering", EducationLevel.DIPLOMA,
                6, "6 Months", "Indore, Madhya Pradesh", WorkMode.ONSITE, new BigDecimal("9000"),
                LocalDate.now().plusDays(27), 14, "Core Engineering", note,
                List.of("AutoCAD", "SolidWorks"),
                List.of("Excel")
        );

        // Seed initial sample application & saved internship for Aarav
        Application app1 = new Application();
        app1.setStudentProfile(p1);
        app1.setInternship(i1);
        app1.setStatus(ApplicationStatus.UNDER_REVIEW);
        app1.setMatchScoreAtApply(new BigDecimal("82.50"));
        app1.setCoverNote("Excited to apply my Java, SQL, and REST API project experience.");
        applicationRepository.save(app1);

        savedRepository.save(new SavedInternship(p1, i2));
        savedRepository.save(new SavedInternship(p1, i3));

        Notification n1 = new Notification();
        n1.setUser(s1);
        n1.setTitle("Demo Account Ready");
        n1.setMessage("Click 'Run AI Matching' on the AI Recommendations page to compute live compatibility scores via the Python TF-IDF engine.");
        n1.setType(NotificationType.SYSTEM);
        notificationRepository.save(n1);

        log.info("Seeded {} users and {} sample internships.", userRepository.count(), internshipRepository.count());
    }

    private User createUser(String name, String email, String phone, String rawPwd, Role role) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPhone(phone);
        u.setPasswordHash(passwordEncoder.encode(rawPwd));
        u.setRole(role);
        u.setActive(true);
        return userRepository.save(u);
    }

    private StudentProfile createStudentProfile(
            User user, String college, String dept, String loc, String degree, String spec,
            BigDecimal cgpa, int gradYear, EducationLevel eduLevel, String prefRole, String prefLoc,
            WorkMode prefMode, String interests, String prevExp, String bio,
            List<String> langs, List<String> tech, List<String> fws, List<String> dbs, List<String> tools,
            List<String[]> projects, List<String[]> certs
    ) {
        StudentProfile p = new StudentProfile();
        p.setUser(user);
        p.setCollegeName(college);
        p.setDepartment(dept);
        p.setLocation(loc);
        p.setDegree(degree);
        p.setSpecialization(spec);
        p.setCgpa(cgpa);
        p.setGraduationYear(gradYear);
        p.setEducationLevel(eduLevel);
        p.setPreferredRole(prefRole);
        p.setPreferredLocation(prefLoc);
        p.setPreferredWorkMode(prefMode);
        p.setCareerInterests(interests);
        p.setPreviousExperience(prevExp);
        p.setBio(bio);

        addSkills(p, langs, SkillCategory.LANGUAGE, "LANGUAGE");
        addSkills(p, tech, SkillCategory.TECHNICAL, "TECHNICAL");
        addSkills(p, fws, SkillCategory.FRAMEWORK, "FRAMEWORK");
        addSkills(p, dbs, SkillCategory.DATABASE, "DATABASE");
        addSkills(p, tools, SkillCategory.TOOL, "TOOL");

        for (String[] pr : projects) {
            StudentProject sp = new StudentProject();
            sp.setStudentProfile(p);
            sp.setTitle(pr[0]);
            sp.setDescription(pr[1]);
            sp.setTechStack(pr[2]);
            sp.setProjectUrl(pr[3]);
            sp.setDurationLabel(pr[4]);
            p.getProjects().add(sp);
        }
        for (String[] ct : certs) {
            Certification c = new Certification();
            c.setStudentProfile(p);
            c.setTitle(ct[0]);
            c.setIssuer(ct[1]);
            p.getCertifications().add(c);
        }

        p.setProfileCompletion(profileService.calculateCompletion(p));
        return profileRepository.save(p);
    }

    private void addSkills(StudentProfile p, List<String> skills, SkillCategory cat, String src) {
        for (String s : skills) {
            Skill sk = skillService.findOrCreateSkill(s, cat);
            p.getStudentSkills().add(new StudentSkill(p, sk, ProficiencyLevel.INTERMEDIATE, src));
        }
    }

    private Internship createInternship(
            User admin, String code, String title, String company, String compDesc, String desc,
            String eligibility, String eduQual, EducationLevel minEdu, int durMonths, String durLabel,
            String location, WorkMode mode, BigDecimal stipend, LocalDate deadline, int positions,
            String category, String sourceNote, List<String> reqSkills, List<String> prefSkills
    ) {
        Internship i = new Internship();
        i.setInternshipCode(code);
        i.setTitle(title);
        i.setCompanyName(company);
        i.setCompanyDescription(compDesc);
        i.setDescription(desc);
        i.setEligibilityCriteria(eligibility);
        i.setEducationalQualification(eduQual);
        i.setMinEducationLevel(minEdu);
        i.setDurationMonths(durMonths);
        i.setDurationLabel(durLabel);
        i.setLocation(location);
        i.setWorkMode(mode);
        i.setStipendMonthly(stipend);
        i.setApplicationDeadline(deadline);
        i.setAvailablePositions(positions);
        i.setCategory(category);
        i.setActive(true);
        i.setSampleData(true);
        i.setSourceNote(sourceNote);
        i.setCreatedBy(admin);

        for (String s : reqSkills) {
            Skill sk = skillService.findOrCreateSkill(s, SkillCategory.TECHNICAL);
            i.getInternshipSkills().add(new InternshipSkill(i, sk, true, BigDecimal.valueOf(1.5)));
        }
        for (String s : prefSkills) {
            Skill sk = skillService.findOrCreateSkill(s, SkillCategory.TECHNICAL);
            i.getInternshipSkills().add(new InternshipSkill(i, sk, false, BigDecimal.ONE));
        }
        return internshipRepository.save(i);
    }
}
