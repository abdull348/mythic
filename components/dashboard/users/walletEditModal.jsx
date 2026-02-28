import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function WalletEditModal({ isOpen, onClose, user, onSave }) {
  const [transactionType, setTransactionType] = useState('credit');
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setTransactionType('credit');
      setAmount('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!amount || isNaN(amount)) {
      toast.error('Please enter a valid amount');
      return;
    }

    setIsSubmitting(true);

    try {
      await onSave({
        transactionType,
        amount: parseFloat(amount),
      });

      setAmount('');
      onClose();
    } catch (error) {
      toast.error('Failed to update wallet');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50'>
      <div className='bg-white rounded-md shadow-md p-6 w-full max-w-md'>
        <h2 className='text-xl font-semibold text-center text-gray-800 mb-6'>
          Update Wallet for {user?.name}
        </h2>

        <form onSubmit={handleSubmit} className='space-y-6'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              What would you like to do?
            </label>
            <div className='space-y-3'>
              <label className='flex items-start gap-3 p-3 border rounded-md hover:bg-gray-100 cursor-pointer'>
                <input
                  type='radio'
                  className='mt-1 form-radio text-indigo-600'
                  name='transactionType'
                  value='credit'
                  checked={transactionType === 'credit'}
                  onChange={() => setTransactionType('credit')}
                  disabled={isSubmitting}
                />
                <div>
                  <p className='font-medium text-gray-800'>Add Funds</p>
                  <p className='text-xs text-gray-500'>
                    Increases the user’s wallet balance.
                  </p>
                </div>
              </label>

              <label className='flex items-start gap-3 p-3 border rounded-md hover:bg-gray-100 cursor-pointer'>
                <input
                  type='radio'
                  className='mt-1 form-radio text-indigo-600'
                  name='transactionType'
                  value='debit'
                  checked={transactionType === 'debit'}
                  onChange={() => setTransactionType('debit')}
                  disabled={isSubmitting}
                />
                <div>
                  <p className='font-medium text-gray-800'>Remove Funds</p>
                  <p className='text-xs text-gray-500'>
                    Decreases the user’s wallet balance.
                  </p>
                </div>
              </label>
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Amount (USD)
            </label>
            <input
              type='number'
              className='w-full px-4 py-1.5 text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500'
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder='Enter amount'
              step='0.01'
              min='0'
              required
              disabled={isSubmitting}
            />
          </div>

          <div className='flex justify-end gap-3'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200'
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type='submit'
              className='px-5 py-1.5 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 flex items-center justify-center min-w-[130px]'
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className='h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2'></span>
                  Updating...
                </>
              ) : (
                'Update Wallet'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
