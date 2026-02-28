import { ScanFace, Edit, Trash2 } from 'lucide-react';
import { getCategoryClass } from '@/components/shared/constants';

const HEADERS = ['Title', 'Questions', 'Level', 'Actions'];

export default function AssessmentTable({
  data = [],
  onView,
  onEdit,
  onDelete,
  isLoading,
}) {
  return (
    <div className='bg-white rounded-md shadow-sm overflow-hidden border border-gray-100'>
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
                  <span>Loading assessments..</span>
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={6} className='py-10 text-center text-gray-500'>
                No assessment available.
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr key={item?._id}>
                <td className='px-6 py-3 text-sm text-gray-600'>
                  {item?.title}
                </td>
                <td className='px-6 py-3 text-sm text-gray-600'>
                  {item?.questionIds?.length}
                </td>
                <td className='px-6 py-2 whitespace-nowrap text-sm'>
                  <span
                    className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full capitalize ${getCategoryClass(
                      item?.category
                    )}`}
                  >
                    {item?.category}
                  </span>
                </td>
                <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                  <button
                    className='text-indigo-600 hover:text-indigo-800 mr-4'
                    onClick={() => onView(item)}
                  >
                    <ScanFace className='w-4 h-4' />
                  </button>
                  <button
                    className='text-blue-600 hover:text-blue-800 mr-4'
                    onClick={() => onEdit(item)}
                  >
                    <Edit className='w-4 h-4' />
                  </button>
                  <button
                    className='text-red-600 hover:text-red-800'
                    onClick={() => onDelete(item?._id)}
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
