import { useState } from 'react';
import { useSelector } from 'react-redux';
import { X, Check } from 'lucide-react';

export default function AddMerchantModal({
  isOpen,
  onClose,
  refreshMerchants,
}) {
  const { user } = useSelector((state) => state.user);
  const [merchantEmail, setMerchantEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleAddMerchant = async () => {
    if (!merchantEmail) return;
    setIsLoading(true);
    setSuccessMessage('');

    try {
      await fetch('/api/invite/user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email}`,
        },
        body: JSON.stringify({ email: merchantEmail, role: 'merchant' }),
      });

      setSuccessMessage(`Invitation sent to ${merchantEmail}`);
      setMerchantEmail('');
      refreshMerchants();
    } catch (error) {
      setSuccessMessage('Failed to send invitation.');
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        setSuccessMessage('');
        onClose();
      }, 3000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50'>
      <div className='bg-white rounded-md p-6 w-full max-w-md'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl text-gray-700 font-semibold'>
            Add New Merchant
          </h2>
          <button onClick={onClose}>
            <X className='w-6 h-6 text-gray-600' />
          </button>
        </div>
        {!successMessage ? (
          <>
            <p className='text-md text-gray-600 mb-3 p-2'>
              Please enter the{' '}
              <span className='font-medium text-gray-800'>email address </span>
              of the merchant you want to invite.
            </p>
            <input
              type='email'
              placeholder='merchant@example.com'
              className='w-full px-4 py-1.5 text-gray-700 mb-4 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500'
              value={merchantEmail}
              onChange={(e) => setMerchantEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddMerchant()}
            />
            <button
              onClick={handleAddMerchant}
              disabled={isLoading}
              className={`w-full py-1.5 rounded-md font-medium transition ${
                isLoading
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              } text-white`}
            >
              {isLoading ? 'Sending...' : 'Send Invitation'}
            </button>
          </>
        ) : (
          <div className='text-center py-6'>
            <div className='bg-green-100 text-green-600 p-3 rounded-full inline-block mb-4'>
              <Check className='w-8 h-8' />
            </div>
            <h3 className='text-lg font-semibold text-gray-600'>
              Invitation Sent!
            </h3>
            <p className='text-gray-600'>{successMessage}</p>
          </div>
        )}
      </div>
    </div>
  );
}
