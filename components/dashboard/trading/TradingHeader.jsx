import { Blend } from 'lucide-react';

export default function tradingHeader({ onCreate }) {
  return (
    <div className='bg-white rounded-md shadow-sm p-6 border border-gray-100'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between'>
        <h1 className='text-2xl text-gray-800 font-bold'>Trading Management</h1>
        <div className='flex items-center mt-4 md:mt-0 space-x-2'>
          <button
            onClick={onCreate}
            className='bg-gray-800 hover:bg-blue-950 text-white px-4 py-1.5 rounded-md flex items-center'
          >
            <Blend className='w-5 h-5 mr-2' /> Create Model
          </button>
        </div>
      </div>
    </div>
  );
}
