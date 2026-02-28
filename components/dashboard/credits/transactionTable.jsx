import { useState } from 'react';
import { ScanFace, Trash2, X } from 'lucide-react';

export default function TransactionTable({
  transactions = [],
  onView,
  isLoading,
  onDelete,
}) {
  const statusColors = {
    completed: 'bg-green-100 text-green-800',
    declined: 'bg-red-100 text-red-800',
    pending: 'bg-yellow-100 text-yellow-800',
  };

  const HEADERS = [
    'Name',
    'Amount',
    'Forward Address',
    'Receipt',
    'Merchant',
    'Status',
    'Actions',
  ];

  const [selectedImage, setSelectedImage] = useState(null);
  const closeModal = () => setSelectedImage(null);

  return (
    <div className='bg-white rounded-md shadow-sm overflow-hidden border border-gray-100 mt-6'>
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
                  <td className='px-6 py-3 text-sm text-gray-600'>{tx.name}</td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    ${tx.amount}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {tx.address || 'N/A'}
                  </td>

                  <td className='px-6 py-3 whitespace-nowrap text-sm text-gray-700'>
                    {tx.receiptImageUrl ? (
                      <div
                        className='relative group inline-flex items-center gap-1 cursor-pointer'
                        onClick={() => setSelectedImage(tx.receiptImageUrl)}
                      >
                        <img
                          src={tx.receiptImageUrl}
                          alt='Receipt'
                          className='h-8 w-8'
                        />
                        <span className='absolute left-6 bottom-0 text-xs bg-black text-white px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition'>
                          View
                        </span>
                      </div>
                    ) : (
                      <span className='text-gray-400 text-xs'>No Receipt</span>
                    )}
                  </td>

                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {tx.merchant || 'N/A'}
                  </td>
                  <td className='px-6 py-2'>
                    <span
                      className={`px-2 py-1 inline-flex text-xs font-semibold capitalize rounded-full ${
                        statusColors[tx.status] || 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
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

        {selectedImage && (
          <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
            <div className='relative max-w-4xl max-h-full'>
              <button
                onClick={closeModal}
                className='absolute -top-10 -right-10 md:top-0 md:right-0 bg-gray-200 bg-opacity-20 hover:bg-opacity-30 rounded-full w-8 h-8 flex items-center justify-center text-2xl font-bold z-10 transition'
                aria-label='Close'
              >
                <X className='w-5 h-5 text-gray-950' />
              </button>
              <img
                src={selectedImage}
                alt='Preview'
                className='max-h-[90vh] max-w-full rounded-lg shadow-2xl object-contain'
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
