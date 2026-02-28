'use client';
import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { useNotification } from '@/app/context/notificationContext';
import NotificationModal from './NotificationModal';
import NotificationIcon from './NotificationIcon';

export default function Notification() {
  const { notifications, markAsRead } = useNotification();
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [loading, setLoading] = useState(true);

  const unreadNotifications = notifications.filter((n) => !n.read);
  const readNotifications = notifications.filter((n) => n.read);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    setSelectedNotification(notification);
  };

  if (loading && !notifications.length) {
    return (
      <div className='flex justify-center items-center gap-2'>
        <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
        <span className='text-gray-500'>Loading notifications...</span>
      </div>
    );
  }

  return (
    <div className='space-y-10'>
      {unreadNotifications.length > 0 && (
        <div>
          <div className='flex justify-between items-center mb-4'>
            <h2 className='text-lg font-semibold text-gray-900 flex items-center'>
              <span className='h-3 w-3 bg-indigo-600 rounded-full mr-2'></span>
              Unread Notifications
            </h2>
            <span className='text-sm text-gray-500'>
              {unreadNotifications.length} unread
            </span>
          </div>
          <div className='space-y-3'>
            {unreadNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onClick={() => handleNotificationClick(notification)}
              />
            ))}
          </div>
        </div>
      )}

      {readNotifications.length > 0 && (
        <div>
          <div className='flex justify-between items-center mb-4'>
            <h2 className='text-lg font-semibold text-gray-700 flex items-center'>
              <span className='h-3 w-3 bg-gray-400 rounded-full mr-2'></span>
              Earlier Notifications
            </h2>
            <span className='text-sm text-gray-500'>
              {readNotifications.length} read
            </span>
          </div>
          <div className='space-y-3'>
            {readNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onClick={() => handleNotificationClick(notification)}
              />
            ))}
          </div>
        </div>
      )}

      {notifications.length === 0 && (
        <div className='text-center py-12'>
          <Bell className='h-10 w-10 text-indigo-400 mx-auto mb-4' />
          <h3 className='text-lg font-medium text-gray-800'>
            No notifications yet
          </h3>
          <p className='text-gray-500 mt-1'>
            We'll notify you when something important happens
          </p>
        </div>
      )}

      {selectedNotification && (
        <NotificationModal
          notification={selectedNotification}
          onClose={() => setSelectedNotification(null)}
        />
      )}
    </div>
  );
}

const NotificationCard = ({ notification, onClick }) => {
  const formattedDate = new Date(notification.timestamp).toLocaleString(
    'en-US',
    {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }
  );

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer bg-white rounded-md shadow-sm border ${
        notification.read ? 'border-gray-200' : 'border-indigo-200'
      } transition hover:shadow-md`}
    >
      <div className='p-4 flex items-start gap-3'>
        <NotificationIcon type={notification.type} />
        <div className='flex-1'>
          <div className='flex justify-between'>
            <h3
              className={`text-sm font-medium ${
                notification.read ? 'text-gray-700' : 'text-gray-900'
              }`}
            >
              {notification.title || 'System Notification'}
            </h3>
            <span className='text-xs text-gray-500'>{formattedDate}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
