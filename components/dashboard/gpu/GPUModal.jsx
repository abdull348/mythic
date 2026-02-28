import { useEffect, useState } from 'react';
import { X, Clock, CheckCircle2, XCircle } from 'lucide-react';

export default function GPUModal({
  isOpen,
  onClose,
  gpu,
  onApprove,
  onDecline,
}) {
  const [timeRemaining, setTimeRemaining] = useState('--');

  useEffect(() => {
    if (!gpu?.endTime) return;

    const interval = setInterval(() => {
      const diff = gpu.endTime - Date.now();

      if (diff <= 0) {
        setTimeRemaining('Completed');
        clearInterval(interval);
        return;
      }

      const days = Math.floor(diff / (24 * 3600000));
      const hours = Math.floor((diff % (24 * 3600000)) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      setTimeRemaining(
        [
          days > 0 ? `${days}d` : null,
          hours > 0 ? `${hours}h` : null,
          `${minutes}m`,
          `${seconds}s`,
        ]
          .filter(Boolean)
          .join(' ')
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [gpu?.endTime]);

  if (!isOpen || !gpu) return null;

  const detailField = (label, value) => (
    <div className='py-2'>
      <h3 className='text-sm font-medium text-gray-500'>{label}</h3>
      <p className='mt-1 text-sm text-gray-900'>{value || '—'}</p>
    </div>
  );

  const renderStatusBadge = () => {
    const statusStyles = {
      Approved: 'bg-green-100 text-green-800',
      Rejected: 'bg-red-100 text-red-800',
      Pending: 'bg-yellow-100 text-yellow-800',
      Completed: 'bg-indigo-100 text-indigo-800',
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
          statusStyles[gpu.status]
        }`}
      >
        {gpu.status === 'Completed' && <Clock className='w-3 h-3' />}
        {gpu.status === 'Approved' && <CheckCircle2 className='w-3 h-3' />}
        {gpu.status === 'Declined' && <XCircle className='w-3 h-3' />}
        {gpu.status === 'Rejected' && <XCircle className='w-3 h-3' />}
        {gpu.status}
      </span>
    );
  };

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50'>
      <div className='bg-white rounded-md p-6 w-full max-w-md'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl font-semibold text-gray-800'>
            GPU Order Details
          </h2>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        <div className='space-y-3'>
          {detailField('Customer', gpu.customerName)}
          {detailField('GPU', gpu.gpuName)}
          {detailField('Compute Power', gpu.computePower)}
          {detailField('Duration', gpu.duration)}

          <div className='py-2'>
            <h3 className='text-sm font-medium text-gray-500'>Status</h3>
            <div className='mt-1'>{renderStatusBadge()}</div>
          </div>

          {gpu.status === 'Consumed' && (
            <div className='py-2'>
              <h3 className='text-sm font-medium text-gray-500'>
                Time Remaining
              </h3>
              <p className='mt-1 text-sm font-mono text-gray-900'>
                {timeRemaining}
              </p>
            </div>
          )}
        </div>

        {gpu.status === 'Pending' && (
          <div className='mt-6 flex gap-3'>
            <button
              onClick={() => onApprove(gpu.id)}
              className='flex-1 flex items-center justify-center gap-1 bg-green-600 hover:bg-green-700 text-white py-1.5 px-4 rounded-md'
            >
              <CheckCircle2 className='w-4 h-4' />
              Approve
            </button>
            <button
              onClick={() => onDecline(gpu.id)}
              className='flex-1 flex items-center justify-center gap-1 bg-red-600 hover:bg-red-700 text-white py-1.5 px-4 rounded-md'
            >
              <XCircle className='w-4 h-4' />
              Decline
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
