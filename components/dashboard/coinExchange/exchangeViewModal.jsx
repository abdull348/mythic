import { X } from 'lucide-react';

export default function ExchangeViewModal({
  isOpen,
  onClose,
  attempt,
  onApprove,
  onDecline,
}) {
  if (!isOpen || !attempt) return null;

  return (
    <div className='fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex justify-center items-center p-4'>
      <div className='bg-white rounded-xl shadow-xl w-full max-w-md my-8 overflow-hidden'>
        {/* Header */}
        <div className='flex justify-between items-center p-6 border-b border-gray-200'>
          <h2 className='text-xl font-bold text-gray-800'>
            Exchange Request Details
          </h2>
          <button
            onClick={onClose}
            className='p-1.5 hover:bg-gray-100 rounded-full transition'
            aria-label='Close'
          >
            <X className='w-5 h-5 text-gray-600' />
          </button>
        </div>

        <div className='p-6 space-y-4'>
          <div className='bg-blue-50 rounded-lg p-4 border border-blue-100 space-y-2'>
            <p className='text-sm text-gray-700'>
              <span className='font-medium'>User ID:</span>{' '}
              {attempt.userId?._id || attempt.userId || 'N/A'}
            </p>

            {attempt.userId?.name && (
              <p className='text-sm text-gray-700'>
                <span className='font-medium'>User Name:</span>{' '}
                {attempt.userId?.name}
              </p>
            )}

            <p className='text-sm text-gray-700'>
              <span className='font-medium'>Coins Amount:</span>{' '}
              {attempt.coinsAmount}
            </p>
            <p className='text-sm text-gray-700'>
              <span className='font-medium'>USDT Amount:</span>{' '}
              {attempt.usdtAmount}
            </p>

            <p className='text-sm text-gray-700'>
              <span className='font-medium'>Status:</span>{' '}
              <span
                className={`font-semibold ${
                  attempt.status === 'approved'
                    ? 'text-green-600'
                    : attempt.status === 'declined'
                    ? 'text-red-600'
                    : 'text-yellow-600'
                }`}
              >
                {attempt.status?.toUpperCase() || 'PENDING'}
              </span>
            </p>

            <p className='text-sm text-gray-700'>
              <span className='font-medium'>Requested At:</span>{' '}
              {new Date(attempt.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div className='flex justify-between gap-3 p-6 border-t border-gray-200 bg-gray-50'>
          <button
            onClick={() => onDecline(attempt._id)}
            className='flex-1 bg-red-600 hover:bg-red-700 text-white py-1.5 rounded-md font-medium transition shadow-sm hover:shadow disabled:opacity-70 disabled:cursor-not-allowed'
          >
            Reject
          </button>
          <button
            onClick={() => onApprove(attempt._id)}
            disabled={attempt.status === 'approved'}
            className='flex-1 bg-green-600 hover:bg-green-700 text-white py-1.5 rounded-md font-medium transition shadow-sm hover:shadow disabled:opacity-70 disabled:cursor-not-allowed'
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}
