import { Search } from 'lucide-react';

export default function TransactionHeader({ searchQuery, setSearchQuery }) {
  return (
    <div className='bg-white rounded-md shadow-sm p-6 border border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between'>
      <h1 className='text-2xl font-bold text-gray-800'>
        Withdrawal Transactions
      </h1>
      <div className='flex items-center space-x-4 mt-4 md:mt-0'>
        <div className='relative'>
          <input
            type='text'
            placeholder='Search...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='pl-10 pr-4 py-1.5 rounded-md border border-gray-300 text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500'
          />
          <Search className='w-5 h-5 text-gray-400 absolute left-3 top-2.5' />
        </div>
      </div>
    </div>
  );
}
