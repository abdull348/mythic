import { Search, Plus } from 'lucide-react';

export default function QuestionHeader({ searchQuery, setSearchQuery, onAdd }) {
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  return (
    <header className='bg-white rounded-md shadow-sm p-6 border border-gray-100'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between'>
        <h1 className='text-2xl font-bold text-gray-800'>
          Question Repository
        </h1>
        <div className='flex items-center mt-4 md:mt-0 gap-4'>
          <div className='relative'>
            <input
              type='text'
              placeholder='Search questions...'
              value={searchQuery}
              onChange={handleSearchChange}
              className='pl-10 pr-4 py-1.5 text-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all duration-200'
              aria-label='Search questions'
            />
            <Search
              className='w-5 h-5 text-gray-400 absolute left-3 top-2.5'
              aria-hidden='true'
            />
          </div>
          <button
            onClick={onAdd}
            className='flex items-center bg-gray-800 hover:bg-blue-950 text-white px-4 py-1.5 rounded-md transition-colors duration-200 focus:outline-none'
            aria-label='Create new question'
          >
            <Plus className='w-5 h-5 mr-2' aria-hidden='true' />
            Create New
          </button>
        </div>
      </div>
    </header>
  );
}
