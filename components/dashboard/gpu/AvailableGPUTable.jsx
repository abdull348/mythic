import { Trash2, Edit } from 'lucide-react';

const HEADERS = [
  'Name',
  'Brand',
  'Compute Power',
  // 'Free Tier',
  'Image',
  'Description',
  'Features',
  'Pricing Options',
  'Actions',
];

export default function AvailableGPUTable({
  gpus = [],
  onDelete,
  onEdit,
  isLoading,
}) {
  const truncateText = (text = '', maxWords = 8) => {
    if (typeof text !== 'string') return '';
    const words = text.trim().split(/\s+/);
    return words.length > maxWords
      ? words.slice(0, maxWords).join(' ') + '...'
      : text;
  };

  return (
    <div className='bg-white rounded-md shadow-sm overflow-hidden border border-gray-100 mt-2'>
      <div className='overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100'>
        <div className='inline-block min-w-full align-middle'>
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
                      <span>Loading available GPUs..</span>
                    </div>
                  </td>
                </tr>
              ) : gpus.length === 0 ? (
                <tr>
                  <td
                    colSpan={HEADERS.length}
                    className='py-10 text-center text-gray-500'
                  >
                    No GPU available.
                  </td>
                </tr>
              ) : (
                gpus.map((gpu) => (
                  <tr key={gpu?.id || gpu?._id}>
                    <td className='px-6 py-3 text-sm text-gray-600 whitespace-nowrap'>
                      {gpu.name}
                    </td>
                    <td className='px-6 py-3 text-sm text-gray-600 whitespace-nowrap'>
                      {gpu.brand}
                    </td>
                    <td className='px-6 py-3 text-sm text-gray-600 whitespace-nowrap'>
                      {gpu.computePower}
                    </td>
                    {/* <td className='px-6 py-3 text-sm text-gray-600 whitespace-nowrap'>
                      {gpu.tier}
                    </td> */}
                    <td className='px-6 py-3 text-sm text-gray-600 whitespace-nowrap'>
                      <div className='flex items-center gap-3'>
                        <img
                          src={gpu.image}
                          alt={gpu.name}
                          className='w-10 h-10 object-cover rounded-md'
                        />
                        {gpu.name}
                      </div>
                    </td>
                    <td className='px-6 py-3 text-sm text-gray-600 max-w-xs'>
                      <div className='truncate' title={gpu.description}>
                        {truncateText(gpu.description)}
                      </div>
                    </td>
                    <td className='px-6 py-3 text-sm text-gray-600 max-w-xs'>
                      {gpu.features && (
                        <div className='truncate' title={gpu.features}>
                          {typeof gpu.features === 'string'
                            ? truncateText(gpu.features)
                            : JSON.stringify(gpu.features)}
                        </div>
                      )}
                    </td>
                    <td className='px-6 py-3 text-sm text-gray-600 whitespace-nowrap'>
                      <div className='space-y-1'>
                        {gpu.pricingOptions?.map((option, i) => (
                          <div key={i} className='flex gap-2'>
                            <span className='font-medium'>
                              {option.duration}:
                            </span>
                            <span>${option.price}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                      <button
                        onClick={() => onEdit(gpu)}
                        className='text-blue-600 hover:text-blue-800 mr-3'
                      >
                        <Edit className='w-4 h-4' />
                      </button>
                      <button
                        onClick={() => onDelete(gpu.id)}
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
    </div>
  );
}
