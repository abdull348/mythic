import Link from 'next/link';

export default function GPUCard({ gpu }) {
  return (
    <div className='bg-white rounded-md shadow-sm overflow-hidden transform transition-all duration-300 hover:shadow-sm border border-gray-200 group'>
      <Link
        href={`/gpu/${gpu._id}`}
        className='block p-5 text-center space-y-4'
      >
        <div className='flex flex-col items-center'>
          <img
            src={gpu.imageUrl || '/gpu_m1070.png'}
            alt={gpu.name}
            className='w-36 h-32 object-contain mb-4 rounded-md bg-gray-50 p-2 transition-transform duration-300 group-hover:scale-105'
          />
        </div>

        <div className='flex justify-between items-center w-full text-sm'>
          <h3 className='font-bold text-gray-800 truncate'>{gpu.name}</h3>
          <span className='text-xs font-semibold text-indigo-600 uppercase tracking-wide bg-indigo-100 px-2 py-0.5 rounded-full'>
            {gpu.brand}
          </span>
        </div>

        <div className='flex items-center justify-center gap-2'>
          <span className='text-sm text-gray-500'>Computing Power:</span>
          <span className='text-sm font-semibold text-blue-700 px-2 py-1 bg-blue-50 rounded-md'>
            {gpu.computePower} TOPS
          </span>
        </div>
      </Link>

      {/* <div className='px-5 pb-5'>
        {gpu.freeTierUnlocked ? (
          <Link
            href={`/gpu/${gpu._id}?free-tier=true`}
            className='block text-center text-sm font-medium text-yellow-500 border border-yellow-500 px-3 py-1.5 rounded-sm transition hover:bg-yellow-500 hover:text-white'
          >
            Free Tier Unlocked
          </Link>
        ) : (
          <button
            disabled
            className='block w-full text-center text-sm font-medium text-gray-400 border border-gray-300 px-3 py-1.5 rounded-sm cursor-not-allowed'
          >
            Free Tier Locked
          </button>
        )}
      </div> */}
    </div>
  );
}
