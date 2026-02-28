export const ProgressBar = ({ currentStep, totalSteps }) => {
  const progressPercentage = Math.min(
    100,
    Math.max(0, (currentStep / totalSteps) * 100)
  );

  return (
    <div className='w-24 bg-gray-300 rounded-full h-2'>
      <div
        className='bg-indigo-600 h-2 rounded-full transition-all duration-500'
        style={{ width: `${progressPercentage}%` }}
      />
    </div>
  );
};
