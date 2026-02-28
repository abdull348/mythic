import { useState } from 'react';

const termsData = [
  {
    id: 1,
    title: 'Acceptance of Terms',
    content:
      'By accessing Mythic’s GPU rental services, you agree to be bound by these Terms and all applicable laws...',
  },
  {
    id: 2,
    title: 'Rental Conditions',
    content: [
      'GPUs are provided on a first-come, first-served basis',
      'All transactions are final and non-refundable',
    ],
  },
  {
    id: 3,
    title: 'Liability',
    content:
      'Mythic is not responsible for any loss of data or profits resulting from service interruptions...',
  },
];

export const TermsModal = ({ onAccept }) => {
  const [isChecked, setIsChecked] = useState(false);

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50'>
      <div className='bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden transform transition-all sm:max-w-lg md:max-w-xl lg:max-w-2xl'>
        <div className='bg-indigo-900 px-5 py-4 sm:px-6 sm:py-7'>
          <h2 className='text-2xl sm:text-3xl font-bold text-white'>
            Terms of Services
          </h2>
        </div>

        <div className='p-5 sm:p-6 max-h-[50vh] sm:max-h-[60vh] overflow-y-auto text-sm sm:text-base'>
          <div className='space-y-4 text-gray-600'>
            {termsData.map((section) => (
              <div key={section.id} className='mb-6 last:mb-0'>
                <h3 className='text-lg sm:text-xl font-bold text-indigo-900 mt-2 mb-3'>
                  {section.title}
                </h3>
                {Array.isArray(section.content) ? (
                  <ul className='list-disc pl-6 space-y-1'>
                    {section.content.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>{section.content}</p>
                )}
              </div>
            ))}
          </div>

          <div className='mt-6 flex items-center'>
            <input
              type='checkbox'
              id='agree'
              className='w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500'
              onChange={(e) => setIsChecked(e.target.checked)}
            />
            <label
              htmlFor='agree'
              className='ml-2 text-gray-700 text-sm sm:text-base'
            >
              I agree to the Terms of Service
            </label>
          </div>
        </div>

        <div className='bg-gray-50 px-5 py-3 sm:px-6 sm:py-4 flex justify-end'>
          <button
            onClick={onAccept}
            disabled={!isChecked}
            className={`px-4 py-1.5 sm:px-6 sm:py-2 rounded-lg font-medium transition-colors ${
              isChecked
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            } text-sm sm:text-base`}
          >
            Agree & Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
