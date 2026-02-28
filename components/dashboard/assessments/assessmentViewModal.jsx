import { X } from 'lucide-react';

export default function AssessmentViewModal({ isView, onClose, assessment }) {
  if (!isView || !assessment) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4'>
      <div className='bg-white w-full max-w-2xl rounded-md shadow-2xl p-8 relative transition-all duration-300'>
        <button
          className='absolute h-5 top-4 right-4 text-gray-400 hover:text-gray-500'
          onClick={onClose}
        >
          <X className='w-6 h-6' />
        </button>

        <h2 className='text-2xl font-bold text-gray-800 mb-6 border-b pb-3'>
          📋 Assessment Details
        </h2>

        <div className='space-y-5 text-[15px] text-gray-700'>
          <div>
            <span className='font-semibold text-gray-900'>📝 Title:</span>{' '}
            <span className='ml-2'>{assessment.title}</span>
          </div>
          <div>
            <span className='font-semibold text-gray-900'>🎯 Category:</span>{' '}
            <span className='ml-2 capitalize'>{assessment.category}</span>
          </div>
          <div>
            <span className='font-semibold text-gray-900'>
              📚 No. of Questions:
            </span>{' '}
            <span className='ml-2'>{assessment.questionIds?.length || 0}</span>
          </div>
          <div>
            <span className='font-semibold text-gray-900 block mb-2'>
              ❓ Questions:
            </span>
            <ul className='space-y-3 pl-4 ml-5 list-decimal'>
              {assessment.questionIds?.map((q, index) => (
                <li key={index} className='text-sm text-gray-600'>
                  {typeof q === 'string' ? q : q?.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
