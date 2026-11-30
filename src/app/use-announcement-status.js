import { useEffect, useState } from 'react';

const SEEN_ANNOUNCEMENTS = 'officeStockSeenAnnouncements';

function readSeen() {
  try {
    const ids = JSON.parse(localStorage.getItem(SEEN_ANNOUNCEMENTS));
    if (Array.isArray(ids)) return new Set(ids);
  } catch {
    // 저장소를 사용할 수 없을 때는 현재 탭에서만 확인 상태를 유지한다.
  }
  return new Set();
}

export function useAnnouncementStatus({ active, open, items, loading, error, refresh }) {
  const [seen, setSeen] = useState(readSeen);

  useEffect(() => {
    function syncSeen(event) {
      if (event.key === SEEN_ANNOUNCEMENTS || event.key === null) setSeen(readSeen());
    }
    window.addEventListener('storage', syncSeen);
    return () => window.removeEventListener('storage', syncSeen);
  }, []);

  useEffect(() => {
    if (!active) return;
    function refreshWhenVisible() {
      if (document.visibilityState === 'visible') refresh();
    }
    refreshWhenVisible();
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => document.removeEventListener('visibilitychange', refreshWhenVisible);
  }, [active, refresh]);

  const hasUnread = items?.some(item => !seen.has(item.id)) ?? false;
  useEffect(() => {
    if (!active || !open || loading || error || !hasUnread) return;
    const next = new Set([...readSeen(), ...seen, ...items.map(item => item.id)]);
    try {
      localStorage.setItem(SEEN_ANNOUNCEMENTS, JSON.stringify([...next]));
    } catch {
      // 같은 탭에서는 저장소 없이도 읽음 표시를 처리할 수 있다.
    }
    setSeen(next);
  }, [active, open, items, loading, error, hasUnread, seen]);

  return hasUnread;
}
