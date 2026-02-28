import React from 'react';

export const ProjectCard = ({
  company,
  brand,
  duration,
  budget,
  computingPower,
  imageUrl,
}) => {
  return (
    <div className='bg-white rounded-xl shadow-md hover:shadow-md transition-all duration-300 border border-gray-100 overflow-hidden'>
      <div className='w-full h-36 bg-blue-50 flex items-center justify-center overflow-hidden'>
        <img
          src={imageUrl}
          alt={`${company} logo`}
          className='h-full w-full object-cover'
        />
      </div>

      <div className='p-6'>
        <h3 className='text-xl font-bold text-gray-800 mb-1'>{company}</h3>
        <p className='text-sm text-gray-600 mb-4'>{brand}</p>

        <div className='grid grid-cols-2 gap-x-4 gap-y-2 text-sm'>
          <div>
            <p className='text-gray-500'>Duration</p>
            <p className='font-medium text-gray-800'>{duration}</p>
          </div>
          <div>
            <p className='text-gray-500'>Budget</p>
            <p className='font-medium text-gray-800'>{budget}</p>
          </div>
          <div>
            <p className='text-gray-500'>Computing Power</p>
            <p className='font-medium text-gray-800'>{computingPower}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
