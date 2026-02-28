import { CheckCircle, ChevronRight } from 'lucide-react';

export const SuccessModal = ({ userName, userLevel, onRedirect }) => (
  <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50'>
    <div className='bg-white rounded-md p-8 max-w-md w-full text-center'>
      <div className='bg-green-100 rounded-full h-16 w-16 flex items-center justify-center mx-auto mb-4'>
        <CheckCircle className='h-8 w-8 text-green-600' />
      </div>
      <h2 className='text-2xl font-bold text-gray-900 mb-3'>
        Training Complete!
      </h2>
      <p className='text-gray-600 mb-6'>
        Congratulations, {userName}! You've completed{' '}
        <span className='font-semibold text-green-600'>{userLevel} Level</span>{' '}
        and advanced to{' '}
        <span className='font-semibold text-indigo-600'>Level 2</span>.
      </p>
      <div className='bg-indigo-50 rounded-md p-4 mb-6'>
        <p className='text-sm text-indigo-700'>
          Your account has been upgraded with premium features!
        </p>
      </div>
      <button
        onClick={onRedirect}
        className='inline-flex items-center justify-center w-full px-6 py-3 bg-indigo-500 text-white rounded-md'
      >
        Account Setup
        <ChevronRight className='ml-2 h-4 w-4' />
      </button>
    </div>
  </div>
);
