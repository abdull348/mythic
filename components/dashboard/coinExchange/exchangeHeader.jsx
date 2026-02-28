import { Search } from 'lucide-react';

export default function ExchangeHeader({ searchQuery, setSearchQuery }) {
  return (
    <div className='bg-white p-6 rounded-md shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between'>
      <h1 className='text-2xl font-bold text-gray-800'>
        Training Coin Exchange
      </h1>
      <div className='flex items-center space-x-4 mt-4 md:mt-0'>
        <div className='relative'>
          <input
            type='text'
            placeholder='Search...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='pl-10 pr-4 py-1.5 text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all duration-200'
          />
          <Search className='w-5 h-5 text-gray-400 absolute left-3 top-2.5' />
        </div>
      </div>
    </div>
  );
}
