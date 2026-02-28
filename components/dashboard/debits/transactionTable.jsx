import { useState } from 'react';
import { ScanFace, Trash2, X } from 'lucide-react';

const HEADERS = ['Name', 'Amount', 'Method', 'Merchant', 'Status', 'Actions'];

export default function TransactionTable({
  transactions,
  onView,
  isLoading,
  onDelete,
}) {
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const getStatusBadge = (status) => {
    const styles = {
      completed: 'bg-green-100 text-green-800',
      declined: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800',
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
  };

  const getTypeBadge = (type) => {
    const styles = {
      Deposit: 'bg-blue-100 text-blue-800',
      Withdrawal: 'bg-purple-100 text-purple-800',
    };
    return styles[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <>
      <div className='bg-white rounded-md shadow-sm overflow-hidden border mt-6'>
        <div className='overflow-x-auto'>
          <table className='min-w-full divide-y divide-gray-200'>
            <thead className='bg-gray-50'>
              <tr>
                {HEADERS.map((title, idx) => (
                  <th
                    key={idx}
                    className={`px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider ${
                      title === 'Actions' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className='bg-white divide-y divide-gray-200'>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className='py-10 text-center text-gray-500'>
                    <div className='flex justify-center items-center gap-2'>
                      <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
                      <span>Loading transactions..</span>
                    </div>
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className='py-10 text-center text-gray-500'>
                    No transaction available.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className='px-6 py-3 text-sm text-gray-600'>
                      {tx.name}
                    </td>
                    <td className='px-6 py-3 text-sm text-gray-600'>
                      ${tx.amount}
                    </td>
                    <td className='px-6 py-2'>
                      <span className='inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800'>
                        {tx.method}
                      </span>
                    </td>
                    <td className='px-6 py-3 text-sm text-gray-600'>
                      {tx.merchant || 'N/A'}
                    </td>

                    <td className='px-6 py-2'>
                      <span
                        className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full capitalize ${getStatusBadge(
                          tx.status
                        )}`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-2'>
                      <button
                        onClick={() => onView(tx)}
                        className='text-indigo-600 hover:text-indigo-800 mr-4'
                      >
                        <ScanFace className='w-4 h-4' />
                      </button>

                      <button
                        onClick={() => onDelete(tx)}
                        className='text-red-600 hover:text-red-800'
                      >
                        <Trash2 className='w-4 h-4' />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedReceipt && (
        <div className='fixed inset-0 z-50 bg-black bg-opacity-80 flex items-center justify-center'>
          <div className='relative w-full max-w-5xl px-4'>
            <button
              onClick={() => setSelectedReceipt(null)}
              className='absolute top-4 right-4 bg-black bg-opacity-50 text-white hover:bg-opacity-70 p-2 rounded-full z-10'
            >
              <X className='w-5 h-5' />
            </button>
            <img
              src={selectedReceipt}
              alt='Receipt'
              className='w-full max-h-[90vh] object-contain rounded-lg shadow-lg'
            />
          </div>
        </div>
      )}
    </>
  );
}
