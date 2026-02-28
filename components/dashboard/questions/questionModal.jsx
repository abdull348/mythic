import { useState, useEffect, useCallback } from 'react';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'intern',
  'junior',
  'advanced',
  'senior',
  'expert',
  'master',
];

export default function QuestionModal({
  isOpen,
  onClose,
  onSave,
  question,
  isEditing,
}) {
  const [category, setCategory] = useState('intern');
  const [questionText, setQuestionText] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [mediaType, setMediaType] = useState('image'); // ✅ NEW: 'image' or 'video'

  useEffect(() => {
    if (isOpen) {
      setCategory(question?.category || 'intern');
      setQuestionText(question?.text || '');
      setImage(question?.image || null);
      setVideo(question?.video || null);
      setMediaType(question?.video ? 'video' : 'image'); // Default based on existing data
    }
  }, [isOpen, question]);

  // Reset unused field when switching media type
  useEffect(() => {
    if (mediaType === 'image') {
      setVideo(null);
    } else {
      setImage(null);
    }
  }, [mediaType]);

  const handleVideoChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideo(file);
    }
  }, []);

  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
    }
  }, []);

  const handleCategorySelect = useCallback((selectedCategory) => {
    setCategory(selectedCategory);
    setShowDropdown(false);
  }, []);

  const handleTextChange = useCallback((e) => {
    setQuestionText(e.target.value);
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!questionText.trim()) return;

      const isEdit = Boolean(question?._id);

      if (isEdit) {
        toast.success(`Question for ${category} level edited`);
      } else {
        toast.success(`New Question for ${category} level added`);
      }

      onSave(
        {
          _id: question?._id,
          text: questionText.trim(),
          category,
          image: mediaType === 'image' ? image : null, // ✅ Only send selected type
          video: mediaType === 'video' ? video : null,
        },
        isEditing
      );

      onClose();
    },
    [questionText, category, question, image, video, mediaType, onSave, onClose]
  );

  if (!isOpen) return null;

  return (
    <div
      className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50'
      role='dialog'
      aria-modal='true'
      aria-labelledby='modal-title'
    >
      <div className='bg-white rounded-md p-6 w-full max-w-md mx-4'>
        <div className='flex justify-between items-center mb-4'>
          <h2 id='modal-title' className='text-xl text-gray-800 font-semibold'>
            {isEditing ? 'Edit Question' : 'Add Question'}
          </h2>
          <button
            onClick={onClose}
            aria-label='Close modal'
            className='p-1 rounded-md hover:bg-gray-100 transition-colors'
          >
            <X className='w-5 h-5 text-gray-500' />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className='mb-4'>
            <label
              htmlFor='category-selector'
              className='block text-sm text-gray-700 font-medium mb-1'
            >
              Category
            </label>
            <div className='relative'>
              <button
                id='category-selector'
                type='button'
                onClick={() => setShowDropdown(!showDropdown)}
                className='w-full flex justify-between items-center px-3 py-1.5 border rounded-md text-gray-700 border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all'
                aria-haspopup='listbox'
                aria-expanded={showDropdown}
              >
                <span className='capitalize'>{category}</span>
                {showDropdown ? (
                  <ChevronUp className='w-5 h-5' />
                ) : (
                  <ChevronDown className='w-5 h-5' />
                )}
              </button>

              {showDropdown && (
                <div
                  role='listbox'
                  className='absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md border border-gray-200'
                >
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type='button'
                      role='option'
                      aria-selected={category === cat}
                      onClick={() => handleCategorySelect(cat)}
                      className={`w-full text-left px-4 py-1.5 hover:bg-gray-100 transition-colors capitalize ${
                        category === cat
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ✅ Media Type Toggle */}
          <div className='mb-4'>
            <label className='block text-sm text-gray-700 font-medium mb-2'>
              Media Type
            </label>
            <div className='flex gap-4'>
              <label className='flex items-center cursor-pointer'>
                <input
                  type='radio'
                  name='mediaType'
                  value='image'
                  checked={mediaType === 'image'}
                  onChange={() => setMediaType('image')}
                  className='mr-2'
                />
                <span className='text-sm text-gray-700'>Image</span>
              </label>
              <label className='flex items-center cursor-pointer'>
                <input
                  type='radio'
                  name='mediaType'
                  value='video'
                  checked={mediaType === 'video'}
                  onChange={() => setMediaType('video')}
                  className='mr-2'
                />
                <span className='text-sm text-gray-700'>Video</span>
              </label>
            </div>
          </div>

          {/* ✅ Conditional Upload Field */}
          {mediaType === 'image' && (
            <div className='mb-6'>
              <label
                htmlFor='question-image'
                className='block text-sm text-gray-700 font-medium mb-1'
              >
                Upload Image
              </label>
              <input
                id='question-image'
                type='file'
                accept='image/*'
                onChange={handleImageChange}
                className='block w-full text-sm text-gray-700 border border-gray-300 rounded-md cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100'
              />
              {image && (
                <p className='mt-1 text-xs text-gray-500'>
                  Selected: {image.name}
                </p>
              )}
            </div>
          )}

          {mediaType === 'video' && (
            <div className='mb-6'>
              <label
                htmlFor='question-video'
                className='block text-sm text-gray-700 font-medium mb-1'
              >
                Upload Video
              </label>
              <input
                id='question-video'
                type='file'
                accept='video/*'
                onChange={handleVideoChange}
                className='block w-full text-sm text-gray-700 border border-gray-300 rounded-md cursor-pointer 
                        focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent 
                        file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 
                        file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 
                        hover:file:bg-blue-100'
              />
              {video && (
                <p className='mt-1 text-xs text-gray-500'>
                  Selected: {video.name}
                </p>
              )}
            </div>
          )}

          <div className='mb-4'>
            <label
              htmlFor='question-text'
              className='block text-sm text-gray-700 font-medium mb-1'
            >
              Reference Text
            </label>
            <textarea
              id='question-text'
              value={questionText}
              onChange={handleTextChange}
              required
              placeholder='Enter your question here...'
              className='w-full px-3 py-1.5 border rounded-md text-gray-700 border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent min-h-[100px] transition-all'
              aria-required='true'
            />
          </div>

          <div className='flex justify-end gap-3'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-1.5 border rounded-md border-gray-300 text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-gray-500 focus:ring-offset-2 transition-colors'
            >
              Cancel
            </button>
            <button
              type='submit'
              className='px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:ring-offset-2 transition-colors'
            >
              {isEditing ? 'Save Changes' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
