import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import toast from 'react-hot-toast';
import InternshipCard from '../components/InternshipCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { applicationApi, extractErrorMessage } from '../services/api';

export default function SavedInternshipsPage() {
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    applicationApi
      .getSaved()
      .then((res) => setSaved(res.data || []))
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleUnsave = async (internship) => {
    try {
      await applicationApi.unsaveInternship(internship.id);
      setSaved((prev) => prev.filter((i) => i.id !== internship.id));
      toast.success('Removed from saved internships.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleApply = async (internship) => {
    try {
      await applicationApi.apply({ internshipId: internship.id });
      toast.success('Application submitted locally!');
      setSaved((prev) =>
        prev.map((i) => (i.id === internship.id ? { ...i, applied: true, applicationStatus: 'PENDING' } : i))
      );
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading saved internships..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Saved Internships</h1>
        <p className="mt-1 text-sm text-slate-500">Shortlisted opportunities you bookmarked for later review.</p>
      </div>
      {saved.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No Saved Internships"
          description="Bookmark promising internships while browsing or reviewing AI recommendations."
          action={<Link to="/internships" className="btn-gradient">Explore Internships</Link>}
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {saved.map((item) => (
            <InternshipCard
              key={item.id}
              internship={item}
              onSaveToggle={handleUnsave}
              onApply={handleApply}
            />
          ))}
        </div>
      )}
    </div>
  );
}
