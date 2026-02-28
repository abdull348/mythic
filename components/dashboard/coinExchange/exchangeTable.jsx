import { ScanFace, Trash2 } from 'lucide-react';

const HEADERS = [
  'User',
  'No of Coins',
  'Exchange Rate (USDT)',
  'Status',
  'Actions',
];

export default function ExchangeTable({ data = [], onView, isLoading }) {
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
                <td
                  colSpan={HEADERS.length}
                  className='py-10 text-center text-gray-500'
                >
                  <div className='flex justify-center items-center gap-2'>
                    <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
                    <span>Loading exchanges...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={HEADERS.length}
                  className='py-10 text-center text-gray-500'
                >
                  No exchanges available.
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item._id}>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {item.userId?.name || 'Unknown User'}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {item.coinsAmount}
                  </td>

                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {item.usdtAmount}
                  </td>
                  <td className='px-6 py-3 text-sm'>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        item.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : item.status === 'declined'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    <button
                      onClick={() => onView(item)}
                      className='text-indigo-600 hover:text-indigo-800 mr-4'
                    >
                      <ScanFace className='w-4 h-4' />
                    </button>
                    <button
                      onClick={() => alert(`Delete ${item._id}`)}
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
  );
}
