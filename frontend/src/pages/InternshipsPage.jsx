import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Filter, RotateCcw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';
import InternshipCard from '../components/InternshipCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { applicationApi, extractErrorMessage, internshipApi } from '../services/api';

const INITIAL_FILTERS = {
  keyword: '',
  skill: '',
  location: '',
  category: '',
  qualification: '',
  workMode: 'ALL',
  minStipend: '',
  maxDuration: '',
  sortBy: 'latest',
};

export default function InternshipsPage({ standalone = false }) {
  const { isAuthenticated } = useAuth();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [categories, setCategories] = useState([]);
  const [pageData, setPageData] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    internshipApi.getCategories().then((r) => setCategories(r.data || [])).catch(() => {});
  }, []);

  const fetchInternships = useCallback(async (page = 0, activeFilters = filters) => {
    setLoading(true);
    try {
      const params = { page, size: 9, sortBy: activeFilters.sortBy };
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (k !== 'sortBy' && v !== '' && v !== 'ALL') params[k] = v;
      });
      const res = await internshipApi.search(params);
      setPageData(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchInternships(0, INITIAL_FILTERS);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchInternships(0, filters);
  };

  const handleClear = () => {
    setFilters(INITIAL_FILTERS);
    fetchInternships(0, INITIAL_FILTERS);
  };

  const handleSaveToggle = async (internship) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save internships.');
      return;
    }
    try {
      if (internship.saved) {
        await applicationApi.unsaveInternship(internship.id);
        toast.success('Removed from saved internships.');
      } else {
        await applicationApi.saveInternship(internship.id);
        toast.success('Internship saved!');
      }
      setPageData((prev) => ({
        ...prev,
        content: prev.content.map((i) => (i.id === internship.id ? { ...i, saved: !i.saved } : i)),
      }));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleApply = async (internship) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to apply.');
      return;
    }
    try {
      await applicationApi.apply({ internshipId: internship.id });
      toast.success('Application recorded in your local tracker!');
      setPageData((prev) => ({
        ...prev,
        content: prev.content.map((i) => (i.id === internship.id ? { ...i, applied: true, applicationStatus: 'PENDING' } : i)),
      }));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const body = (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Explore Internships</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search and filter {pageData.totalElements || 0} demonstration opportunities modeled on PM Internship Scheme roles.
          </p>
        </div>
        {isAuthenticated && (
          <Link to="/recommendations" className="btn-gradient !py-2 !text-xs">
            View AI Match Scores
          </Link>
        )}
      </div>

      {/* Filter Panel */}
      <form onSubmit={handleSearch} className="card p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              value={filters.keyword}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              placeholder="Search title, company, or keywords..."
              className="input-field pl-10"
            />
          </div>
          <input
            value={filters.skill}
            onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
            placeholder="Skill (e.g. Java, Python, React)"
            className="input-field"
          />
          <input
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            placeholder="Location (e.g. Bengaluru, Pune)"
            className="input-field"
          />
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="input-field"
          >
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            value={filters.workMode}
            onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}
            className="input-field"
          >
            <option value="ALL">All Work Modes</option>
            <option value="REMOTE">Remote</option>
            <option value="HYBRID">Hybrid</option>
            <option value="ONSITE">Onsite</option>
          </select>
          <input
            type="number"
            min="0"
            value={filters.minStipend}
            onChange={(e) => setFilters({ ...filters, minStipend: e.target.value })}
            placeholder="Min Stipend (₹/mo)"
            className="input-field"
          />
          <select
            value={filters.maxDuration}
            onChange={(e) => setFilters({ ...filters, maxDuration: e.target.value })}
            className="input-field"
          >
            <option value="">Any Duration</option>
            <option value="3">Up to 3 Months</option>
            <option value="4">Up to 4 Months</option>
            <option value="6">Up to 6 Months</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={filters.qualification}
              onChange={(e) => setFilters({ ...filters, qualification: e.target.value })}
              placeholder="Qualification (e.g. B.Tech, BCA)"
              className="input-field !w-52 !py-2 !text-xs"
            />
            <select
              value={filters.sortBy}
              onChange={(e) => {
                const updated = { ...filters, sortBy: e.target.value };
                setFilters(updated);
                fetchInternships(0, updated);
              }}
              className="input-field !w-48 !py-2 !text-xs"
            >
              <option value="latest">Sort: Latest</option>
              <option value="match">Sort: Highest Match Score</option>
              <option value="stipend">Sort: Highest Stipend</option>
              <option value="deadline">Sort: Soonest Deadline</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleClear} className="btn-secondary !py-2 !text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Clear Filters
            </button>
            <button type="submit" className="btn-gradient !py-2 !text-xs">
              <Filter className="h-3.5 w-3.5" /> Apply Filters
            </button>
          </div>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Searching internships..." />
      ) : pageData.content?.length === 0 ? (
        <EmptyState
          title="No Internships Match Your Filters"
          description="Try broadening your keywords, clearing location or stipend filters, or browsing all categories."
          action={<button type="button" onClick={handleClear} className="btn-secondary">Reset Filters</button>}
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pageData.content.map((i) => (
              <InternshipCard
                key={i.id}
                internship={i}
                onSaveToggle={isAuthenticated ? handleSaveToggle : undefined}
                onApply={isAuthenticated ? handleApply : undefined}
              />
            ))}
          </div>

          {pageData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={pageData.page === 0}
                onClick={() => fetchInternships(pageData.page - 1)}
                className="btn-secondary !py-2 !px-3.5 !text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 text-xs font-semibold text-slate-600">
                Page {pageData.page + 1} of {pageData.totalPages}
              </span>
              <button
                type="button"
                disabled={pageData.last}
                onClick={() => fetchInternships(pageData.page + 1)}
                className="btn-secondary !py-2 !px-3.5 !text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  if (!standalone) return body;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/"><Logo size="sm" /></Link>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-gradient !py-2 !text-xs">Go to Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary !py-2 !text-xs">Login</Link>
                <Link to="/register" className="btn-gradient !py-2 !text-xs">Register</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{body}</main>
    </div>
  );
}
