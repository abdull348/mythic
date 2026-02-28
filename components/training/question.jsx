import { useState } from 'react';
import { ChevronRight, Loader2 } from 'lucide-react';

export const QuestionCard = ({
  question,
  placeholder,
  answer,
  isLastQuestion,
  validationError,
  onAnswerChange,
  onNext,
  onSubmit,
  onSkip,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleButtonClick = async () => {
    if (!answer || isSubmitting) return;

    setIsSubmitting(true);

    try {
      if (isLastQuestion) {
        await onSubmit();
      } else {
        await onNext();
      }
    } catch (err) {
      console.error('Submission error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('isTrainingSkipped', 'true');
    if (onSkip) {
      onSkip();
    }
  };

  const mediaUrl = question.videoUrl || question.imageUrl;

  const hasVideo =
    Boolean(question.videoUrl) ||
    (Boolean(question.imageUrl) &&
      (question.imageUrl.endsWith('.mp4') ||
        question.imageUrl.endsWith('.webm') ||
        question.imageUrl.endsWith('.mov') ||
        question.imageUrl.endsWith('.avi')));

  return (
    <div className='bg-white rounded-md shadow-lg overflow-hidden'>
      <div className='p-6 md:p-8'>
        <div className='flex justify-between items-center mb-6'>
          <span className='text-sm font-medium text-indigo-600'>
            Question {question.number} of {question.total}
          </span>
          <button
            onClick={handleSkip}
            className='text-gray-500 hover:text-indigo-600 text-sm flex items-center'
          >
            Skip Training
          </button>
        </div>

        <div className='grid md:grid-cols-2 gap-6 mb-6'>
          <div className='bg-gray-50 rounded-lg p-4 flex flex-col items-center justify-center min-h-64 border border-gray-200'>
            {mediaUrl ? (
              hasVideo ? (
                <video
                  src={mediaUrl}
                  controls
                  className='max-w-full max-h-56 rounded-md shadow-sm'
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextSibling) {
                      e.target.nextSibling.style.display = 'block';
                    }
                  }}
                />
              ) : (
                <img
                  src={mediaUrl}
                  alt='Question visual'
                  className='max-w-full max-h-56 object-contain rounded-md shadow-sm'
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextSibling) {
                      e.target.nextSibling.style.display = 'block';
                    }
                  }}
                />
              )
            ) : (
              <div className='text-gray-500 text-center mt-4'>
                <p className='text-sm'>No file found</p>
              </div>
            )}
          </div>

          <div className='flex flex-col justify-center'>
            <p className='text-md md:text-lg font-normal text-gray-800 mb-4'>
              {question.text}
            </p>

            <div className='mb-4'>
              <textarea
                value={answer}
                onChange={(e) => onAnswerChange(e.target.value)}
                className='w-full p-4 border border-blue-200 text-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-transparent h-32 resize-none'
                placeholder={placeholder}
                required
              />
            </div>

            {validationError && (
              <p className='text-red-500 text-sm mb-4'>{validationError}</p>
            )}
          </div>
        </div>

        <div className='flex justify-end'>
          <button
            onClick={handleButtonClick}
            disabled={!answer || isSubmitting}
            className={`flex items-center px-6 py-2 rounded-md transition-all ${
              answer && !isSubmitting
                ? 'bg-indigo-500 text-white shadow-md hover:bg-indigo-600'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className='animate-spin h-4 w-4 mr-2' />
                Saving...
              </>
            ) : (
              <>
                {isLastQuestion ? 'Complete Training' : 'Next Question'}
                <ChevronRight className='ml-2 h-4 w-4' />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
