import { useState } from 'react';
import { Check, X, Loader2 } from 'lucide-react';

const TimeRequestModal = ({ request, onClose, onApprove, onDecline }) => {
  const [amount, setAmount] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!request) return null;

  const handleAction = async (actionFn) => {
    try {
      setLoading(true);
      await actionFn(amount, adminNotes);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4'>
      <div className='bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col max-h-[90vh]'>
        <div className='flex justify-between items-center border-b p-4 flex-shrink-0'>
          <h3 className='text-lg font-semibold text-gray-800'>
            Time Extension Request Details
          </h3>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700'
            disabled={loading}
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        <div className='p-6 space-y-4 overflow-y-auto flex-1'>
          <div>
            <h4 className='text-sm font-medium text-gray-500'>User</h4>
            <p className='mt-1 text-sm text-gray-900'>{request.userName}</p>
          </div>

          <div>
            <h4 className='text-sm font-medium text-gray-500'>
              Current Duration
            </h4>
            <p className='mt-1 text-sm text-gray-900'>
              {request.currentDuration}
            </p>
          </div>

          <div>
            <h4 className='text-sm font-medium text-gray-500'>
              Requested Extension
            </h4>
            <p className='mt-1 text-sm text-gray-900'>
              {request.requestedExtension}
            </p>
          </div>

          <div>
            <h4 className='text-sm font-medium text-gray-500'>Request Title</h4>
            <p className='mt-1 text-sm text-gray-900'>{request.requestTitle}</p>
          </div>

          <div>
            <h4 className='text-sm font-medium text-gray-500'>Request Date</h4>
            <p className='mt-1 text-sm text-gray-900'>
              {new Date(request.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>

          <div>
            <h4 className='text-sm font-medium text-gray-500'>Amount (USD)</h4>
            <input
              type='number'
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder='Enter amount in USD'
              disabled={loading}
              className='mt-1 block w-full px-3 py-1.5 text-gray-900 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500'
            />
          </div>

          <div>
            <h4 className='text-sm font-medium text-gray-500'>Admin Notes</h4>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder='Enter notes for the decision'
              disabled={loading}
              className='mt-1 block w-full px-3 py-1.5 text-gray-900 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500'
            />
          </div>
        </div>

        <div className='flex justify-end gap-3 p-4 border-t flex-shrink-0'>
          {request.status === 'Pending' && (
            <>
              <button
                onClick={() => handleAction(onApprove)}
                disabled={loading}
                className='px-4 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-2 disabled:opacity-50'
              >
                {loading ? (
                  <Loader2 className='w-4 h-4 animate-spin' />
                ) : (
                  <Check className='w-4 h-4' />
                )}
                Approve
              </button>
              <button
                onClick={() => handleAction(onDecline)}
                disabled={loading}
                className='px-4 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center gap-2 disabled:opacity-50'
              >
                {loading ? (
                  <Loader2 className='w-4 h-4 animate-spin' />
                ) : (
                  <X className='w-4 h-4' />
                )}
                Decline
              </button>
            </>
          )}
          {/* <button
            onClick={onClose}
            disabled={loading}
            className='px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50'
          >
            Close
          </button> */}
        </div>
      </div>
    </div>
  );
};

export default TimeRequestModal;
