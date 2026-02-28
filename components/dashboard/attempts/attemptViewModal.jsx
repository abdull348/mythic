import { X } from 'lucide-react';

export default function AttemptViewModal({
  isOpen,
  onClose,
  attempt,
  onApprove,
  onDecline,
}) {
  if (!isOpen || !attempt) return null;

  return (
    <div className='fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex justify-center items-center p-4'>
      <div className='bg-white rounded-lg shadow-xl w-full max-w-4xl my-8 overflow-hidden'>
        <div className='flex justify-between items-center p-6 border-b border-gray-200'>
          <h2 className='text-xl font-semibold text-gray-800'>
            Attempt Details
          </h2>
          <button
            onClick={onClose}
            className='p-1.5 hover:bg-gray-100 rounded-full transition'
            aria-label='Close'
          >
            <X className='w-5 h-5 text-gray-600' />
          </button>
        </div>

        <div className='p-6 max-h-[70vh] overflow-y-auto'>
          <p className='text-gray-700 mb-6'>
            <strong>Assessment:</strong> {attempt.title}
          </p>

          <div className='space-y-6'>
            {attempt.questions.map((q, i) => (
              <div
                key={i}
                className='border border-gray-200 rounded-lg p-4 bg-gray-50'
              >
                <div className='grid md:grid-cols-2 gap-4 items-start'>
                  <div className='bg-white rounded-md p-3 flex flex-col items-center justify-center min-h-32 border border-gray-200'>
                    {q.imageUrl ? (
                      q.imageUrl.endsWith('.mp4') ||
                      q.imageUrl.endsWith('.webm') ||
                      q.imageUrl.endsWith('.mov') ? (
                        <video
                          src={q.imageUrl}
                          controls
                          className='max-w-full max-h-40 rounded-md object-contain'
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                        />
                      ) : (
                        <img
                          src={q.imageUrl}
                          alt={`Visual for Q${i + 1}`}
                          className='max-w-full max-h-40 object-contain rounded-md'
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                        />
                      )
                    ) : null}

                    <div
                      className={`text-gray-500 text-center mt-2 transition-opacity duration-300 ${
                        q.imageUrl
                          ? 'opacity-0 pointer-events-none'
                          : 'opacity-100'
                      }`}
                    >
                      <p className='text-xs'>No image available</p>
                    </div>
                  </div>

                  <div className='flex flex-col'>
                    <label className='text-sm font-medium text-gray-700 mb-2'>
                      Q{i + 1}: {q.question}
                    </label>
                    <textarea
                      readOnly
                      value={q.answer || ''}
                      rows={1}
                      onInput={(e) => {
                        e.target.style.height = 'auto';
                        e.target.style.height = `${e.target.scrollHeight}px`;
                      }}
                      className='w-full p-2.5 border border-gray-300 rounded-md bg-gray-50 text-gray-800 resize-none focus:outline-none focus:ring-1 focus:ring-blue-400'
                      placeholder='No answer provided'
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className='flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50'>
          <button
            onClick={() => onApprove(attempt)}
            className='bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-md font-medium transition shadow-sm hover:shadow'
          >
            Approve
          </button>
          <button
            onClick={() => onDecline(attempt)}
            className='bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-md font-medium transition shadow-sm hover:shadow'
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
