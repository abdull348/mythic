import { ScanFace, Trash2, Clock, CheckCircle2, XCircle } from 'lucide-react';

const HEADERS = [
  'Customer',
  'GPU',
  'Compute Power',
  'Duration',
  'Status',
  'Time Remaining',
  'Actions',
];

export default function GPUTable({ gpus = [], onView, onDelete, isLoading }) {
  const statusStyles = {
    Completed: 'bg-green-100 text-green-800',
    Approved: 'bg-green-100 text-green-800',
    Rejected: 'bg-red-100 text-red-800',
    Pending: 'bg-yellow-100 text-yellow-800',
    Consumed: 'bg-indigo-100 text-indigo-800',
  };

  const formatRemainingTime = (endTime) => {
    if (!endTime) return '--';
    const diff = endTime - Date.now();
    if (diff <= 0) return 'Completed';

    const days = Math.floor(diff / (24 * 3600000));
    const hours = Math.floor((diff % (24 * 3600000)) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    return [
      days > 0 ? `${days}d` : null,
      hours > 0 ? `${hours}h` : null,
      `${minutes}m`,
      `${seconds}s`,
    ]
      .filter(Boolean)
      .join(' ');
  };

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
                    <span>Loading GPUs orders..</span>
                  </div>
                </td>
              </tr>
            ) : gpus.length === 0 ? (
              <tr>
                <td colSpan={6} className='py-10 text-center text-gray-500'>
                  No GPU order available.
                </td>
              </tr>
            ) : (
              gpus.map((gpu) => (
                <tr key={gpu.id}>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {gpu.customerName}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {gpu.gpuName}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {gpu.computePower}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {gpu.duration}
                  </td>
                  <td className='px-6 py-2'>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                        statusStyles[gpu.status]
                      }`}
                    >
                      {gpu.status === 'Consumed' && (
                        <Clock className='w-3 h-3' />
                      )}
                      {gpu.status === 'Approved' && (
                        <CheckCircle2 className='w-3 h-3' />
                      )}
                      {gpu.status === 'Rejected' && (
                        <XCircle className='w-3 h-3' />
                      )}
                      {gpu.status}
                    </span>
                  </td>
                  <td className='px-6 py-3 text-sm font-mono text-gray-600'>
                    {gpu.status === 'Consumed'
                      ? formatRemainingTime(gpu.endTime)
                      : '--'}
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    <button
                      className='text-indigo-600 hover:text-indigo-800 mr-4'
                      onClick={() => onView(gpu)}
                    >
                      <ScanFace className='w-4 h-4' />
                    </button>
                    <button
                      className='text-red-600 hover:text-red-800'
                      onClick={() => onDelete(gpu.id)}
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
