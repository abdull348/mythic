import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const categories = [
  'intern',
  'junior',
  'advanced',
  'senior',
  'expert',
  'master',
];

export default function AssessmentModal({
  isOpen,
  onClose,
  onSave,
  questions = [],
  editing = false,
  existingAssessment = null,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (editing && existingAssessment) {
      setTitle(existingAssessment.title);
      setCategory(existingAssessment.category);

      const normalizedIds = existingAssessment.questionIds.map((q) =>
        typeof q === 'string' ? q : q._id
      );
      setSelectedQuestions(normalizedIds);
    } else {
      setTitle('');
      setCategory('');
      setSelectedQuestions([]);
    }
  }, [editing, existingAssessment]);

  const toggleQuestion = (id) => {
    setSelectedQuestions((prev) =>
      prev.includes(id) ? prev.filter((q) => q !== id) : [...prev, id]
    );
  };

  const removeQuestion = (id) => {
    setSelectedQuestions((prev) => prev.filter((q) => q !== id));
  };

  const handleSave = () => {
    if (title && category && selectedQuestions.length > 0) {
      const payload = {
        ...(editing && {
          id:
            typeof existingAssessment._id === 'string'
              ? existingAssessment._id
              : existingAssessment._id.toString(),
        }),
        title,
        category,
        questionIds: selectedQuestions,
      };

      if (editing) {
        toast.success(`Assessment for ${category} level edited`);
      } else {
        toast.success(`New Assessment for ${category} level created`);
      }

      onSave(payload);
      setTitle('');
      setCategory('');
      setSelectedQuestions([]);
      setSearchQuery('');
      onClose();
      onClose();
    }
  };

  const filteredQuestions = questions.filter(
    (q) =>
      q.category.toLowerCase() === category.toLowerCase() &&
      q.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedQuestionObjects = questions.filter((q) =>
    selectedQuestions.includes(q._id)
  );

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center'>
      <div className='bg-white p-6 rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl font-semibold text-gray-700'>
            {editing ? 'Edit Assessment' : 'Create Assessment'}
          </h2>
          <button onClick={onClose}>
            <X className='w-6 h-6 text-gray-500' />
          </button>
        </div>

        <div className='mb-4'>
          <label className='block text-sm font-medium text-gray-600 mb-1'>
            Assessment Title
          </label>
          <input
            type='text'
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className='w-full text-gray-700 text-sm border border-gray-300 rounded-md px-4 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500'
            placeholder='assessment title here'
          />
        </div>

        <div className='mb-4'>
          <label className='block text-sm font-medium text-gray-600 mb-1'>
            Select Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className='w-full text-gray-700 border border-gray-300 rounded-md px-4 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500'
          >
            <option value=''>select category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {category && (
          <>
            <div className='mb-2'>
              <input
                type='text'
                placeholder='Search questions...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500'
              />
            </div>

            <div className='mb-4'>
              <p className='text-sm font-medium text-gray-600 mb-2'>
                Select Questions
              </p>
              <div className='space-y-2 max-h-[180px] overflow-y-auto border p-2 rounded-md'>
                {filteredQuestions.map((q) => (
                  <div key={q._id} className='flex items-center space-x-2'>
                    <input
                      type='checkbox'
                      checked={selectedQuestions.includes(q._id)}
                      onChange={() => toggleQuestion(q._id)}
                    />
                    <span className='text-sm text-gray-700'>{q.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {selectedQuestionObjects.length > 0 && (
              <div className='mb-4'>
                <p className='text-sm font-medium text-gray-700 mb-2'>
                  Selected Questions
                </p>
                <div className='flex flex-wrap gap-2'>
                  {selectedQuestionObjects.map((q) => (
                    <div
                      key={q._id}
                      className='bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded-full flex items-center gap-1'
                    >
                      <span>{q.text}</span>
                      <button onClick={() => removeQuestion(q._id)}>
                        <X className='w-4 h-4' />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <div className='text-right'>
          <button
            onClick={handleSave}
            className='bg-blue-600 hover:bg-blue-700 transition text-white px-4 py-1.5 rounded-md'
          >
            {editing ? 'Update' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
