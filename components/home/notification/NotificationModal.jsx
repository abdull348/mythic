'use client';
import { X } from 'lucide-react';
import NotificationIcon from './NotificationIcon';

const NotificationModal = ({ notification, onClose }) => {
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
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex justify-center items-center px-4'>
      <div className='bg-white max-w-md w-full rounded-lg shadow-xl p-6 relative'>
        <button
          className='absolute top-3 right-3 text-gray-400 hover:text-gray-600'
          onClick={onClose}
        >
          <X className='h-5 w-5' />
        </button>

        <div className='flex items-start gap-3 mb-4'>
          <div className='mt-1'>
            <NotificationIcon type={notification.type} />
          </div>
          <div>
            <h2 className='text-lg font-semibold text-gray-900'>
              {notification.title || 'System Notification'}
            </h2>
            <p className='text-sm text-gray-500'>{formattedDate}</p>
          </div>
        </div>

        <p className='text-sm text-gray-700 whitespace-pre-line'>
          {notification.message}
        </p>
      </div>
    </div>
  );
};

export default NotificationModal;
