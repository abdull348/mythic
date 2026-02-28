import { Search, ShieldPlus } from 'lucide-react';

export default function MerchantSearchHeader({
  onAddMerchant,
  searchQuery,
  setSearchQuery,
}) {
  return (
    <div className='bg-white rounded-md shadow-sm p-6 border border-gray-100 mb-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between'>
        <h1 className='text-2xl text-gray-800 font-bold'>Merchant Directory</h1>
        <div className='flex items-center mt-4 md:mt-0 space-x-4'>
          <div className='relative'>
            <input
              type='text'
              placeholder='Search merchants...'
              className='pl-10 pr-4 py-1.5 text-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className='w-5 h-5 text-gray-400 absolute left-3 top-2.5' />
          </div>
          <button
            onClick={onAddMerchant}
            className='bg-gray-800 hover:bg-blue-950 text-white px-4 py-1.5 rounded-md flex items-center'
          >
            <ShieldPlus className='w-5 h-5 mr-2' />
            Add Merchant
          </button>
        </div>
      </div>
    </div>
  );
}
