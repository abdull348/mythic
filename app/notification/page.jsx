import { Notification } from '@/components/home';
import React from 'react';

const page = () => {
  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='max-w-3xl mx-auto px-4 md:py-20 py-10 mb-12 md:mb-0'>
        <Notification />
      </div>
    </div>
  );
};

export default page;
