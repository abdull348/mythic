import { X, CheckCircle, XCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function TransactionModal({
  isOpen,
  onClose,
  transaction,
  refreshData,
}) {
  const { user } = useSelector((state) => state.user);
  if (!isOpen || !transaction) return null;

  const handleApprove = async () => {
    try {
      await axios.put(
        '/api/transactions',
        { transactionId: transaction.id, status: 'completed' },
        {
          headers: { Authorization: `Bearer ${user.email}` },
        }
      );
      toast.success('Transaction approved successfully');
      refreshData();
    } catch (err) {
      toast.error('Failed to approve transaction');
    } finally {
      onClose();
    }
  };

  const handleDecline = async () => {
    try {
      await axios.put(
        '/api/transactions',
        { transactionId: transaction.id, status: 'declined' },
        {
          headers: { Authorization: `Bearer ${user.email}` },
        }
      );
      toast.success('Transaction declined successfully');
      refreshData();
    } catch (err) {
      toast.error('Failed to decline transaction');
    } finally {
      onClose();
    }
  };

  const detailField = (label, value) => (
    <div className='bg-gray-50 rounded-md px-4 py-2 shadow-sm border'>
      <h3 className='text-xs font-semibold text-gray-500'>{label}</h3>
      <p className='text-sm text-gray-900 truncate'>{value || '—'}</p>
    </div>
  );

  return (
    <div className='fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center px-4'>
      <div className='bg-white rounded-xl w-full max-w-lg shadow-lg max-h-[90vh] flex flex-col overflow-hidden animate-fadeIn'>
        <div className='flex justify-between items-center px-6 py-4 border-b'>
          <h2 className='text-xl font-bold text-gray-800'>
            Transaction Details
          </h2>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700 transition'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <div className='flex-1 overflow-y-auto px-6 py-3 space-y-2'>
          {detailField('Transaction ID', transaction.id)}
          {detailField('User Name', transaction.name)}
          {detailField('Amount', `$${transaction.amount}`)}
          {detailField('Forward Address', transaction.address || 'N/A')}
          {detailField('Type', transaction.type)}
          {detailField('Merchant', transaction.merchant)}
          {detailField('Date', transaction.date)}
          {detailField('Status', transaction.status)}
        </div>

        {transaction.status === 'pending' && (
          <div className='px-6 py-4 border-t flex gap-4 bg-white'>
            <button
              onClick={handleApprove}
              className='flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-1.5 rounded-md shadow-sm transition'
            >
              <CheckCircle className='w-4 h-4' />
              Approve
            </button>
            <button
              onClick={handleDecline}
              className='flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-1.5 rounded-md shadow-sm transition'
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
