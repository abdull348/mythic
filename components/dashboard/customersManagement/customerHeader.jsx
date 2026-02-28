import { Search } from 'lucide-react';

export default function CustomerHeader({ searchQuery, setSearchQuery }) {
  return (
    <div className='bg-white rounded-md shadow-sm px-6 py-4 border border-gray-100 mb-4'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between'>
        <h1 className='text-2xl font-bold text-gray-800'>
          Customer Management
        </h1>
        <div className='flex items-center mt-4 md:mt-0 gap-4'>
          <div className='relative'>
            <input
              type='text'
              placeholder='Search customers...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='pl-10 pr-4 py-1.5 text-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all duration-200'
            />
            <Search className='w-5 h-5 text-gray-400 absolute left-3 top-2.5' />
          </div>
        </div>
      </div>
    </div>
  );
}
