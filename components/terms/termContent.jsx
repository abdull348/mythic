import { termsData } from '@/data/termData';
import TermItem from './termItem';

const TermsContent = () => (
  <div className='max-w-4xl mx-auto px-4 py-12'>
    <div className='bg-white rounded-md shadow-md overflow-hidden'>
      <div className='p-4 md:p-8 border-b border-gray-200'>
        <p className='text-gray-600'>
          Welcome to GPU Rental Platform. These Terms and Conditions govern your
          use of our services. By accessing or using our platform, you agree to
          be bound by these terms.
        </p>
      </div>

      <div className='divide-y divide-gray-200'>
        {termsData.map((term, index) => (
          <TermItem key={index} {...term} />
        ))}
      </div>

      <div className='p-4 md:p-8 bg-gray-50'>
        <h3 className='text-lg font-semibold text-gray-900 mb-4'>
          Acceptance of Terms
        </h3>
        <p className='text-gray-600'>
          By using GPU Rental Platform, you acknowledge that you have read,
          understood, and agree to be bound by these Terms and Conditions. If
          you do not agree, you must discontinue use of our services
          immediately.
        </p>
      </div>
    </div>

    <div className='mt-8 text-center text-gray-600 text-sm'>
      <p>For questions about these Terms, please contact us at:</p>
      <p className='mt-1'>
        <a
          href='mailto:support@mythicgpu.tech'
          className='text-indigo-600 hover:underline'
        >
          support@mythicgpu.tech
        </a>
      </p>
    </div>
  </div>
);

export default TermsContent;
