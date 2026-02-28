import { Trash2, Edit } from 'lucide-react';
import toast from 'react-hot-toast';

const HEADERS = [
  'Trading Model Name',
  'EPR',
  'Time',
  'Leverage',
  'Amount',
  'Position',
  'Portfolio Instrument',
  'Market',
  'Actions',
];

export default function AvailableTradingTable({
  tradings,
  onDelete,
  onEdit,
  isLoading,
}) {
  const handleDelete = (id) => {
    if (!id) return;
    onDelete(id);
  };

  // Handle edit button click
  const handleEditClick = (trading) => {
    if (onEdit) {
      onEdit(trading);
    }
  };

  return (
    <div className='bg-white rounded-md shadow-sm overflow-hidden border border-gray-100 mt-2'>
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
                    <span>Loading available trading models...</span>
                  </div>
                </td>
              </tr>
            ) : tradings.length === 0 ? (
              <tr>
                <td
                  colSpan={HEADERS.length}
                  className='py-10 text-center text-gray-500'
                >
                  No available trading models.
                </td>
              </tr>
            ) : (
              tradings.map((trading) => (
                <tr key={trading.id}>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.tradingName}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.epr}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.time}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.leverage}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.amount}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.position}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.portfolioInstrument} + assets
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {trading.market}
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    {/* <button
                      onClick={() => onEdit(trading)}
                      className='text-blue-600 hover:text-blue-800 mr-3'
                    >
                      <Edit className='w-4 h-4' />

                    </button> */}

                    <button
                      className='text-blue-600 hover:text-blue-800 mr-3'
                      onClick={() => handleEditClick(trading)}
                      aria-label='Edit trading'
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      onClick={() => handleDelete(trading.id)}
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
