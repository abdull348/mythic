'use client';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { X, BellOff } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function NotificationShell({ children }) {
  const router = useRouter();
  const { user } = useSelector((state) => state.user);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    audioRef.current = new Audio('/beep.mpeg');
    audioRef.current.loop = true;
  }, []);

  const startBeep = () => {
    if (audioRef.current && !isPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn('⚠️ Play blocked until user interacts:', err);
      });
      setIsPlaying(true);
    }
  };

  const stopBeep = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const getNotificationRoute = (n) => {
    switch (n.type) {
      case 'deposit':
        return '/dashboard/credit';
      case 'withdrawal':
        return '/dashboard/debit';
      case 'gpu-join':
        return '/dashboard/gpus';
      case 'project-join':
        return '/dashboard/projects';
      default:
        return '/dashboard';
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const res = await fetch('/api/notification', {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'Content-Type': 'application/json',
          Authorization: user?.email ? `Bearer ${user.email}` : '',
        },
      });

      const data = await res.json();
      const unread = data?.unread || data?.notifications || [];
      const mapped = unread.map((n) => ({
        id: n._id || n.id,
        title: n.title || n.type?.toUpperCase() || 'Notification',
        message: n.message || '',
        type: n.type,
        new: true,
        time: n.createdAt
          ? new Date(n.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })
          : '',
        route: getNotificationRoute(n),
      }));

      if (mapped.length > notifications.length) {
        startBeep();
      }

      setNotifications(mapped);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.email) return;

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user?.email]);

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    fetch(`/api/notification/read?id=${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: user?.email ? `Bearer ${user.email}` : '',
      },
    });

    if (notifications.length <= 1) stopBeep();
  };

  const handleClick = (notif) => {
    dismissNotification(notif.id);
    if (notif.route) router.push(notif.route);
  };

  return (
    <>
      {children}
      <div className='fixed bottom-5 right-5 z-[9999] w-80 space-y-3 pointer-events-auto'>
        {isPlaying && (
          <button
            onClick={stopBeep}
            className='flex items-center gap-1 px-3 py-1 text-xs bg-red-500 text-white rounded'
          >
            <BellOff size={14} /> Stop Sound
          </button>
        )}

        <AnimatePresence>
          {!loading &&
            notifications.map((notif) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                transition={{ duration: 0.3 }}
                onClick={() => handleClick(notif)}
                className='relative cursor-pointer p-3 pr-8 rounded-lg shadow-xl bg-white/90 border border-gray-200 hover:bg-white transition-all'
              >
                <h3 className='text-sm font-semibold text-gray-900'>
                  {notif.title}
                </h3>
                <p className='text-xs text-gray-600 mt-1'>{notif.message}</p>
                <span className='absolute bottom-2 right-8 text-[11px] text-gray-400'>
                  {notif.time}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    dismissNotification(notif.id);
                  }}
                  className='absolute top-2 right-2 p-1 rounded-full hover:bg-gray-200 transition'
                >
                  <X size={14} className='text-gray-600' />
                </button>
              </motion.div>
            ))}
        </AnimatePresence>
      </div>
    </>
  );
}
