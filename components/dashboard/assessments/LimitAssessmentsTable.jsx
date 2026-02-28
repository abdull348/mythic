import { Edit, Trash2 } from 'lucide-react';
import { getCategoryClass } from '@/components/shared/constants';

const HEADERS = [
  'User Level',
  'Daily Limit',
  'Required Assessments',
  'Reward',
  'Actions',
];

export default function LimitsTable({ limits, onEdit, onDelete, isLoading }) {
  return (
    <div className='bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden'>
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
                  <span>Loading limits...</span>
                </div>
              </td>
            </tr>
          ) : limits.length === 0 ? (
            <tr>
              <td colSpan={5} className='py-10 text-center text-gray-500'>
                No limit available.
              </td>
            </tr>
          ) : (
            limits.map((limit, index) => (
              <tr key={limit._id || index} className='hover:bg-gray-50'>
                <td className='px-6 py-2 whitespace-nowrap text-sm'>
                  <span
                    className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full capitalize ${getCategoryClass(
                      limit.level
                    )}`}
                  >
                    {limit.level}
                  </span>
                </td>
                <td className='px-6 py-3 whitespace-nowrap text-sm text-gray-800'>
                  {limit.dailyLimit}
                </td>
                <td className='px-6 py-3 whitespace-nowrap text-sm text-gray-800'>
                  {limit.requiredTrainings}
                </td>
                <td className='px-6 py-3 whitespace-nowrap text-sm text-gray-800'>
                  {limit.reward} $
                </td>
                <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                  <button
                    onClick={() => onEdit(limit, index)}
                    className='text-blue-600 hover:text-blue-900 mr-4'
                    aria-label='Edit'
                  >
                    <Edit className='w-4 h-4' />
                  </button>
                  <button
                    onClick={() => onDelete(index)}
                    className='text-red-600 hover:text-red-900'
                    aria-label='Delete'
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
  );
}
