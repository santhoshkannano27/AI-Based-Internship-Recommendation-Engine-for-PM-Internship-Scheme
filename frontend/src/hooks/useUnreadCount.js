import { useCallback, useEffect, useState } from 'react';
import { notificationApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const useUnreadCount = () => {
  const { isAuthenticated } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnread = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await notificationApi.unreadCount();
      setUnreadCount(res.data?.unreadCount || 0);
    } catch {
      // silent fallback
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshUnread();
    const timer = setInterval(refreshUnread, 60000);
    return () => clearInterval(timer);
  }, [refreshUnread]);

  return { unreadCount, setUnreadCount, refreshUnread };
};
