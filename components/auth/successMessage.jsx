export const SuccessMessage = ({
  title,
  description,
  buttonText,
  onButtonClick,
}) => {
  return (
    <div className='space-y-6 p-5 md:p-10 bg-white rounded-lg border border-gray-200 shadow-md'>
      <div className='text-center'>
        <h1 className='text-2xl font-bold text-gray-900 mb-2'>{title}</h1>
        <p className='text-md text-gray-600 max-w-xs mx-auto'>{description}</p>
      </div>

      <button
        type='button'
        onClick={onButtonClick}
        className='w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-500'
      >
        {buttonText}
      </button>
    </div>
  );
};
