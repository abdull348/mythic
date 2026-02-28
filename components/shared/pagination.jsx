import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  className = '',
}) {
  const startItem = Math.min((currentPage - 1) * itemsPerPage + 1, totalItems);
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  if (totalItems === 0 || totalPages <= 1) return null;

  return (
    <div className={`flex justify-between items-center mt-3 ${className}`}>
      <div className='text-xs text-gray-600 font-medium'>
        Showing{' '}
        <span className='text-gray-900'>
          {startItem}-{endItem}
        </span>{' '}
        of <span className='text-gray-900'>{totalItems}</span> items
      </div>

      <div className='flex items-center space-x-1'>
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className='flex items-center justify-center w-8 h-8 rounded-lg border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-all duration-200 group'
          aria-label='Previous page'
        >
          <ChevronLeft className='w-4 h-4 text-gray-600 group-hover:text-gray-800' />
        </button>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className='flex items-center justify-center w-8 h-8 rounded-lg border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-all duration-200 group'
          aria-label='Next page'
        >
          <ChevronRight className='w-4 h-4 text-gray-600 group-hover:text-gray-800' />
        </button>
      </div>
    </div>
  );
}
