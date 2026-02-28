import { Plus, ClipboardList } from 'lucide-react';

export default function AssessmentHeader({ onAdd, onAssign }) {
  return (
    <div className='bg-white rounded-md shadow-sm p-6 border border-gray-100 mb-6'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between'>
        <h1 className='text-2xl font-bold text-gray-800'>Assessments</h1>
        <div className='flex items-center mt-4 md:mt-0 space-x-4'>
          <button
            onClick={onAssign}
            className='bg-blue-950 hover:bg-gray-800 text-white px-4 py-1.5 rounded-md flex items-center'
          >
            <ClipboardList className='w-5 h-5 mr-2' />
            Set Limit
          </button>
          <button
            onClick={onAdd}
            className='bg-gray-800 hover:bg-blue-950 text-white px-4 py-1.5 rounded-md flex items-center'
          >
            <Plus className='w-5 h-5 mr-2' />
            Create New
          </button>
        </div>
      </div>
    </div>
  );
}
