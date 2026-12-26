import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { extractErrorMessage, notificationApi } from '../services/api';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    notificationApi
      .list()
      .then((res) => setItems(res.data || []))
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    try {
      await notificationApi.markRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const markAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading notifications..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500">Alerts for new internships, AI matches, deadlines, and status changes.</p>
        </div>
        {items.some((n) => !n.read) && (
          <button type="button" onClick={markAllRead} className="btn-secondary !py-2 !text-xs">
            <CheckCheck className="h-4 w-4" /> Mark All as Read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Bell} title="All Caught Up" description="You have no notifications yet." />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && markRead(n.id)}
              className={`card cursor-pointer p-5 transition ${
                n.read ? 'bg-white' : 'border-indigo-200 bg-indigo-50/50'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="badge bg-purple-50 text-purple-700">{n.type.replace('_', ' ')}</span>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-indigo-600" />}
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900">{n.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
