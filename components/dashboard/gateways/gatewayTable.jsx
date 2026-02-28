import Pagination from '@/components/shared/pagination';
import { ScanFace, Trash2 } from 'lucide-react';

const HEADERS = ['Method', 'Account Holder', 'Merchant', 'Status', 'Actions'];

export default function GatewayTable({
  gateways,
  onView,
  onDelete,
  isLoading,
  pagination = null,
  onPageChange,
}) {
  const methodStyles = {
    Crypto: 'bg-purple-100 text-purple-800',
    Revolut: 'bg-blue-100 text-blue-800',
    'Local Banking': 'bg-green-100 text-green-800',
  };

  const statusStyles = {
    Approved: 'bg-green-100 text-green-800',
    Declined: 'bg-red-100 text-red-800',
    Pending: 'bg-yellow-100 text-yellow-800',
  };

  return (
    <>
      <div className='bg-white rounded-md shadow-sm overflow-hidden border border-gray-100 mt-4'>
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
                      <span>Loading gateways..</span>
                    </div>
                  </td>
                </tr>
              ) : gateways.length === 0 ? (
                <tr>
                  <td colSpan={6} className='py-10 text-center text-gray-500'>
                    No gateway available.
                  </td>
                </tr>
              ) : (
                gateways.map((gw) => (
                  <tr key={gw.id}>
                    <td className='px-6 py-2'>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          methodStyles[gw.method] || 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {gw.method}
                      </span>
                    </td>
                    <td className='px-6 py-2 text-sm text-gray-600'>
                      {gw.accountHolderName}
                    </td>
                    <td className='px-6 py-2 text-sm text-gray-600'>
                      {gw.merchant}
                    </td>

                    <td className='px-6 py-2'>
                      <span
                        className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full ${
                          statusStyles[gw.status] || 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {gw.status}
                      </span>
                    </td>
                    <td className='px-6 py-2 whitespace-nowrap text-right text-sm font-medium'>
                      <button
                        onClick={() => onView(gw)}
                        className='text-indigo-600 hover:text-indigo-800 mr-4'
                      >
                        <ScanFace className='w-4 h-4' />
                      </button>
                      <button
                        className='text-red-600 hover:text-red-800'
                        onClick={() => onDelete(gw.id)}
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

      {pagination && (
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          itemsPerPage={pagination.limit}
          onPageChange={onPageChange}
        />
      )}
    </>
  );
}
