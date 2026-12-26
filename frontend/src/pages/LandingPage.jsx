import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  BrainCircuit,
  Briefcase,
  CheckCircle2,
  Compass,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import Logo from '../components/Logo';
import InternshipCard from '../components/InternshipCard';
import { internshipApi } from '../services/api';

const WEIGHTS = [
  { label: 'Technical Skill Matching', pct: 40, color: 'from-blue-600 to-indigo-600' },
  { label: 'Educational Qualification', pct: 20, color: 'from-indigo-600 to-violet-600' },
  { label: 'Career Interest Alignment', pct: 15, color: 'from-violet-600 to-purple-600' },
  { label: 'Location Preference', pct: 10, color: 'from-purple-500 to-fuchsia-500' },
  { label: 'Projects & Experience', pct: 10, color: 'from-sky-500 to-blue-600' },
  { label: 'Other Preferences', pct: 5, color: 'from-cyan-500 to-teal-500' },
];

export default function LandingPage() {
  const [featured, setFeatured] = useState([]);
  const [stats, setStats] = useState({ totalInternships: 12, totalStudents: 2, totalCategories: 10, scoringFactors: 6 });

  useEffect(() => {
    internshipApi.search({ size: 6, sortBy: 'latest' })
      .then((res) => setFeatured(res.data?.content || []))
      .catch(() => {});
    internshipApi.getPublicStats()
      .then((res) => { if (res.data) setStats(res.data); })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#home" className="hover:text-indigo-600">Home</a>
            <a href="#about" className="hover:text-indigo-600">About</a>
            <a href="#how-it-works" className="hover:text-indigo-600">How It Works</a>
            <a href="#features" className="hover:text-indigo-600">AI Features</a>
            <a href="#internships" className="hover:text-indigo-600">Internships</a>
            <a href="#contact" className="hover:text-indigo-600">Contact</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link to="/login" className="btn-secondary !py-2 !px-4 !text-xs sm:!text-sm">Login</Link>
            <Link to="/register" className="btn-gradient !py-2 !px-4 !text-xs sm:!text-sm">Register</Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 py-20 text-white lg:py-28">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-purple-600/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-4 py-1.5 text-xs font-semibold text-indigo-200 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-purple-300" />
              Powered by TF-IDF Vectorization & Cosine Similarity
            </div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-[54px]">
              Discover Your Future with{' '}
              <span className="bg-gradient-to-r from-blue-300 via-indigo-300 to-purple-300 bg-clip-text text-transparent">
                AI-Powered Internship Recommendations
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-indigo-100/90">
              Find the right internship based on your skills, education and career interests.
            </p>
            <p className="mt-3 max-w-xl text-xs text-indigo-200/75">
              Independent academic demonstration platform inspired by the PM Internship Scheme. Listings are sample data and not affiliated with any official government portal.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/register" className="btn-gradient !px-7 !py-3.5 !text-base">
                Get AI Recommendations
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/internships"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Compass className="h-5 w-5" />
                Explore Internships
              </Link>
            </div>
          </div>

          {/* Preview Score Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">Sample AI Match Breakdown</span>
                  <h3 className="mt-1 text-lg font-bold text-white">Java Developer Intern</h3>
                </div>
                <div className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-lg">
                  <span className="text-xl font-extrabold">90%</span>
                  <span className="text-[10px] font-bold uppercase">Score</span>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {WEIGHTS.map((w) => (
                  <div key={w.label}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-indigo-100">{w.label}</span>
                      <span className="font-semibold text-white">{w.pct}% weight</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div className={`h-full rounded-full bg-gradient-to-r ${w.color}`} style={{ width: `${w.pct * 2.2}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/40 p-3.5 text-xs text-indigo-100">
                <strong className="text-emerald-300">Matched:</strong> Java, SQL, Git &nbsp;•&nbsp;{' '}
                <strong className="text-amber-300">Learn Next:</strong> Spring Boot
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft md:grid-cols-4">
          {[
            { label: 'Demo Internships', value: `${stats.totalInternships}+`, icon: Briefcase },
            { label: 'Registered Students', value: stats.totalStudents, icon: UserCheck },
            { label: 'Career Categories', value: `${stats.totalCategories}+`, icon: Compass },
            { label: 'AI Scoring Factors', value: stats.scoringFactors, icon: BrainCircuit },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="flex items-center gap-3.5 p-2">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 text-indigo-600">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">{s.value}</div>
                  <div className="text-xs font-medium text-slate-500">{s.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* About Platform */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="badge bg-indigo-50 text-indigo-700">About InternAI</span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Explainable AI Matching for Smarter Career Discovery
          </h2>
          <p className="mt-4 text-base text-slate-600">
            Students often waste hours scrolling through irrelevant internships. InternAI combines a Python Scikit-learn recommendation microservice, a secure Java Spring Boot API, and MySQL persistence to rank every opportunity transparently based on real student data — never random numbers.
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="badge bg-purple-50 text-purple-700">How It Works</span>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900">Four Simple Steps to Your Best Match</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', title: 'Build Your Profile', desc: 'Add your degree, CGPA, skills, projects, certifications, and preferred role & location.' },
              { step: '02', title: 'Python AI Analysis', desc: 'FastAPI normalizes skills and computes TF-IDF cosine similarity across all internships.' },
              { step: '03', title: 'Get Match Scores', desc: 'See 0–100% compatibility scores, matching skills, missing skills, and plain-English reasons.' },
              { step: '04', title: 'Upskill & Track', desc: 'Follow your personalized skill-gap roadmap and track demo applications from pending to selected.' },
            ].map((item) => (
              <div key={item.step} className="card p-6 hover:-translate-y-1 hover:border-indigo-200">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-sm font-extrabold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="badge bg-blue-50 text-blue-700">AI Recommendation Features</span>
          <h2 className="mt-3 text-3xl font-extrabold text-slate-900">Built Like an Industry Career Platform</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: BrainCircuit, title: 'TF-IDF & Cosine Similarity', desc: 'Analyzes skills, degree specialization, interests, and project descriptions using Scikit-learn.' },
            { icon: Target, title: 'Skill Gap Analysis', desc: 'Highlights missing high-demand skills and generates a step-by-step learning roadmap.' },
            { icon: BarChart3, title: 'Interactive Analytics', desc: 'Visualizes match scores, application status pipelines, and category distribution.' },
            { icon: ShieldCheck, title: 'JWT & Role-Based Security', desc: 'BCrypt password hashing, protected routes, and dedicated admin management controls.' },
            { icon: BookOpen, title: 'Explainable Match Reasons', desc: 'Every score explains exactly which skills matched and which skills will boost suitability.' },
            { icon: TrendingUp, title: 'Application Tracker', desc: 'Save internships, prevent duplicate applications, and receive real-time status notifications.' },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card p-6 hover:border-indigo-200">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-soft">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Internships */}
      <section id="internships" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="badge bg-indigo-50 text-indigo-700">Sample Demonstration Listings</span>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">Featured Internships</h2>
            </div>
            <Link to="/internships" className="btn-secondary">
              View All Internships <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.length > 0 ? (
              featured.map((internship) => (
                <InternshipCard key={internship.id} internship={internship} compact />
              ))
            ) : (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                Start the Spring Boot backend to load live demonstration internships from the database.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 text-white shadow-soft lg:grid-cols-2 lg:p-12">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Award className="h-3.5 w-3.5" /> Student Benefits
            </span>
            <h2 className="mt-4 text-3xl font-extrabold">Stop Guessing. Apply Where You Match Best.</h2>
            <p className="mt-3 text-indigo-100">
              Turn your academic projects and technical skills into targeted, high-confidence internship applications.
            </p>
            <Link to="/register" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50">
              Create Free Student Account <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="space-y-4 self-center">
            {[
              'Deterministic weighted compatibility scores (0–100%)',
              'Automatic skill alias normalization (e.g., ReactJS → React, Spring-Boot → Spring Boot)',
              'Personalized skill gap learning roadmap with official docs',
              'Resume upload & profile completion tracker',
              'In-app alerts for new roles, deadlines, and application status updates',
            ].map((b) => (
              <li key={b} className="flex items-start gap-3 text-sm font-medium text-white">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Contact & Footer */}
      <footer id="contact" className="border-t border-slate-200 bg-slate-950 py-14 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="lg:col-span-2">
            <Logo light />
            <p className="mt-4 max-w-md text-sm text-slate-400">
              AI-Based Internship Recommendation Engine built with React, Tailwind CSS, Spring Boot, MySQL, and Python FastAPI (Scikit-learn TF-IDF & Cosine Similarity).
            </p>
            <p className="mt-3 text-xs text-amber-300/90">
              Disclaimer: Independent educational/demonstration project inspired by the PM Internship Scheme. Not affiliated with or endorsed by any government agency.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Platform</h4>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li><Link to="/internships" className="hover:text-white">Browse Internships</Link></li>
              <li><Link to="/login" className="hover:text-white">Student Login</Link></li>
              <li><Link to="/register" className="hover:text-white">Register</Link></li>
              <li><Link to="/login" className="hover:text-white">Admin Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Contact (Demo)</h4>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-indigo-400" /> support@internai.demo</li>
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-purple-400" /> Bengaluru, India</li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-slate-800 px-4 pt-6 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} InternAI Demonstration Project. All sample listings are illustrative.
        </div>
      </footer>
    </div>
  );
}
