import { Award } from 'lucide-react';
import { ProgressBar } from '.';

export const TrainingHeader = ({
  userName,
  userLevel,
  currentStep,
  totalQuestions,
}) => (
  <div className='p-2 mb-2 md:p-5'>
    <div className='max-w-3xl mx-auto px-4 flex justify-between items-center'>
      <div>
        <h2 className='text-base sm:text-lg font-semibold text-gray-800'>
          {userName}
        </h2>
        <div className='flex justify-center sm:justify-start items-center mt-1'>
          <Award className='h-5 w-5 text-amber-500 mr-1' />
          <span className='text-sm text-gray-600'>Level {userLevel}</span>
        </div>
      </div>

      <div className='flex items-center'>
        <span className='text-sm font-medium text-gray-600 mr-2'>
          {currentStep > 0 ? `${currentStep}/${totalQuestions}` : 'Welcome'}
        </span>
        <ProgressBar
          currentStep={currentStep}
          totalSteps={totalQuestions + 1}
        />
      </div>
    </div>
  </div>
);
