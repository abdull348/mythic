import { Gift } from 'lucide-react';

export default function LevelAdvancement({ current = 0, total = 10 }) {
  const progress = Math.min((current / total) * 100, 100);

  return (
    <div className='max-w-xl mx-auto text-center p-5 my-6'>
      <h3 className='text-md text-gray-800 font-semibold mb-2'>
        Level Advancement Computing Power For Free
      </h3>
      <div className='flex items-center justify-between bg-white shadow px-4 py-2 rounded-full border'>
        <div className='w-full relative mr-2'>
          <div className='w-full h-4 bg-gray-200 rounded-full overflow-hidden'>
            <div
              className='h-4 bg-indigo-400 rounded-full'
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className='absolute top-0 left-0 w-full h-full flex items-center justify-center text-sm font-semibold text-black'>
            {current} / {total}
          </div>
        </div>
        <Gift className='text-yellow-500 text-xl ml-2' />
      </div>
      <p className='text-sm text-gray-600 mt-2'>
        Complete model training sessions
      </p>
    </div>
  );
}
