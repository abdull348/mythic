import { ScanFace, Trash2 } from 'lucide-react';
import { getCategoryClass } from '@/components/shared/constants';

const HEADERS = [
  'Assessment Name',
  'Performed By',
  'Level',
  'Questions',
  'Merchant',
  'Admin',
  'Status',
  'Actions',
];

export default function AttemptTable({ data = [], onView, isLoading }) {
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
                    <span>Loading attempts..</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={6} className='py-10 text-center text-gray-500'>
                  No attempt available.
                </td>
              </tr>
            ) : (
              data.map((attempt) => (
                <tr key={attempt.id}>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {attempt.title}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {attempt.performedBy}
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-sm'>
                    <span
                      className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full capitalize ${getCategoryClass(
                        attempt.level
                      )}`}
                    >
                      {attempt?.level || '--'}
                    </span>
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {attempt.totalQuestions}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {attempt.merchantName}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {attempt.adminName}
                  </td>

                  <td className='px-6 py-2 text-sm'>
                    <span
                      className={`px-2 py-1 inline-flex text-xs font-semibold capitalize rounded-full ${
                        attempt.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : attempt.status === 'declined'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {attempt?.status || 'pending'}
                    </span>
                  </td>

                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    <button
                      onClick={() => onView(attempt)}
                      className='text-indigo-600 hover:text-indigo-800 mr-4'
                    >
                      <ScanFace className='w-4 h-4' />
                    </button>
                    <button className='text-red-600 hover:text-red-800'>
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
