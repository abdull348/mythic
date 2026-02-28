import { useState } from 'react';

const agreementData = [
  {
    id: 1,
    title: 'Description of Investment Project',
    content:
      'Investment Type: Foreign exchange, cryptocurrency, stocks, futures, or similar investment products.',
  },
  {
    id: 2,
    title: 'Compensation Responsibility',
    content: [
      'If losses occur due to the operations, advice, or management of Party B, Party B shall bear full responsibility for compensating all such losses.',
      'The scope of compensation includes:Losses of Party A’s principal;Any minimum return promised by Party B that is not achieved (if applicable).',
      'Party B shall ensure that Party A’s principal remains intact. If any reduction of principal occurs, Party B shall fully compensate Party A and transfer the amount to the account designated by Party A.',
    ],
  },
  {
    id: 3,
    title: 'Obligations of Both Parties',
    content: [
      'Party B shall ensure transparency in all investment activities and shall not conceal any actual operations or risk-related information.',
      'Under the premise that the profit promised by Party B can be achieved, Party A must follow the operational instructions given by Party B. If Party A fails to follow such instructions and losses occur as a result, this loss compensation agreement shall become invalid.',
      'Party B shall not misuse or transfer Party A’s assets under the name of investment.',
    ],
  },
];

export const CompensationAgreementModal = ({ onAccept }) => {
  const [isChecked, setIsChecked] = useState(false);

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50'>
      <div className='bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden transform transition-all sm:max-w-lg md:max-w-xl lg:max-w-2xl'>
        <div className='bg-indigo-950 px-3 py-1 sm:px-4 sm:py-3'>
          <h3 className='text-sm md:text-md font-semibold text-white'>
            Investment Loss Compensation Agreement
          </h3>
        </div>

        <div className='p-3 sm:p-4 max-h-[50vh] sm:max-h-[60vh] overflow-y-auto text-sm sm:text-base'>
          <div className='space-y-3 text-gray-600'>
            <p className='text-sm'>
              This Investment Loss Compensation Agreement is entered into by and
              between the parties on the basis of voluntariness, equality, and
              good faith, in order to clarify the responsibilities for any
              losses incurred during the investment process.
            </p>
            {agreementData.map((section) => (
              <div key={section.id} className='mb-4 last:mb-0'>
                <h4 className='text-sm sm:text-md font-semibold text-indigo-900 mt-1 mb-1'>
                  {section.title}
                </h4>
                {Array.isArray(section.content) ? (
                  <ul className='list-disc text-sm pl-6 space-y-1'>
                    {section.content.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className='text-sm'>{section.content}</p>
                )}
              </div>
            ))}
          </div>

          <div className='mt-4 flex items-center'>
            <input
              type='checkbox'
              id='agree'
              className='w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500'
              onChange={(e) => setIsChecked(e.target.checked)}
            />
            <label
              htmlFor='agree'
              className='ml-2 text-gray-700 font-semibold text-sm'
            >
              I agree to the Compensation Agreement
            </label>
          </div>
        </div>

        <div className='bg-gray-50 px-5 py-3 sm:px-6 sm:py-4 flex justify-end'>
          <button
            onClick={onAccept}
            disabled={!isChecked}
            className={`px-4 py-1.5 sm:px-6 rounded-md font-medium transition-colors ${
              isChecked
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            } text-sm sm:text-base`}
          >
            Agree & Sign
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompensationAgreementModal;
