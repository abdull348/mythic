import { useState } from 'react';
import { Edit, Trash2, X } from 'lucide-react';
import { getCategoryClass } from '@/components/shared/constants';

const HEADERS = ['References', 'Files', 'Level', 'Actions'];

export default function QuestionTable({
  questions = [],
  onEdit,
  onDelete,
  isLoading,
}) {
  const truncateText = (text, wordLimit = 12) => {
    if (!text) return 'No question';
    const words = text.split(' ');
    return (
      words.slice(0, wordLimit).join(' ') +
      (words.length > wordLimit ? '...' : '')
    );
  };

  const [selectedMedia, setSelectedMedia] = useState(null);

  const closeModal = () => setSelectedMedia(null);

  const isVideoUrl = (url) => {
    if (!url) return false;
    return (
      url.endsWith('.mp4') ||
      url.endsWith('.webm') ||
      url.endsWith('.mov') ||
      url.endsWith('.avi') ||
      url.endsWith('.mkv')
    );
  };

  return (
    <div className='bg-white rounded-md shadow-sm overflow-hidden border border-gray-100 mt-6'>
      <div className='overflow-x-auto'>
        <table className='min-w-full divide-y divide-gray-200'>
          <thead className='bg-gray-50'>
            <tr>
              {HEADERS.map((title, idx) => (
                <th
                  key={idx}
                  className={`px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider ${
                    title === 'Actions' ? 'text-right' : 'text-left'
                  }`}
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className='bg-white divide-y divide-gray-200'>
            {isLoading ? (
              <tr>
                <td colSpan={5} className='py-10 text-center text-gray-500'>
                  <div className='flex justify-center items-center gap-2'>
                    <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
                    <span>Loading questions..</span>
                  </div>
                </td>
              </tr>
            ) : questions.length === 0 ? (
              <tr>
                <td colSpan={6} className='py-10 text-center text-gray-500'>
                  No question available.
                </td>
              </tr>
            ) : (
              questions.map((q) => (
                <tr key={q._id}>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {truncateText(q?.text)}
                  </td>

                  <td className='px-6 py-3 whitespace-nowrap text-sm text-gray-700'>
                    {q.imageUrl || q.videoUrl ? (
                      <div
                        className='relative group inline-flex items-center gap-1 cursor-pointer'
                        onClick={() => {
                          setSelectedMedia({
                            url: q.imageUrl || q.videoUrl,
                            isVideo: isVideoUrl(q.imageUrl || q.videoUrl),
                          });
                        }}
                      >
                        {isVideoUrl(q.imageUrl || q.videoUrl) ? (
                          <div className='h-8 w-8 bg-black bg-opacity-20 rounded flex items-center justify-center'>
                            <svg
                              className='w-5 h-5 text-white'
                              fill='currentColor'
                              viewBox='0 0 20 20'
                            >
                              <path d='M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z' />
                            </svg>
                          </div>
                        ) : (
                          <img
                            src={q.imageUrl}
                            alt='Preview'
                            className='h-8 w-8 object-cover rounded'
                          />
                        )}
                        <span className='absolute left-6 bottom-0 text-xs bg-black text-white px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap'>
                          View
                        </span>
                      </div>
                    ) : (
                      <span className='text-gray-400 text-xs'>No File</span>
                    )}
                  </td>
                  <td className='px-6 py-2 text-sm'>
                    <span
                      className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full capitalize ${getCategoryClass(
                        q.category
                      )}`}
                    >
                      {q.category}
                    </span>
                  </td>

                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    <button
                      onClick={() => onEdit(q)}
                      className='text-blue-600 hover:text-blue-900 mr-4'
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      onClick={() => onDelete(q._id)}
                      className='text-red-600 hover:text-red-900'
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {selectedMedia && (
          <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
            <div className='relative max-w-4xl max-h-full'>
              <button
                onClick={closeModal}
                className='absolute -top-10 -right-10 md:top-0 md:right-0 bg-gray-200 bg-opacity-20 hover:bg-opacity-30 rounded-full w-8 h-8 flex items-center justify-center text-2xl font-bold z-10 transition'
                aria-label='Close'
              >
                <X className='w-5 h-5 text-gray-950' />
              </button>

              {selectedMedia.isVideo ? (
                <video
                  src={selectedMedia.url}
                  controls
                  className='max-h-[90vh] max-w-full rounded-lg shadow-2xl'
                  autoPlay
                  playsInline
                />
              ) : (
                <img
                  src={selectedMedia.url}
                  alt='Preview'
                  className='max-h-[90vh] max-w-full rounded-lg shadow-2xl object-contain'
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
