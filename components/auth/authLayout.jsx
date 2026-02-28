import Image from 'next/image';

export const AuthLayout = ({ children }) => {
  return (
    <div className='min-h-screen bg-gray-50 flex lg:flex-row'>
      <div className='hidden lg:block lg:w-1/2 bg-gradient-to-br from-blue-500 to-indigo-600 relative overflow-hidden'>
        <div className='absolute inset-0 flex flex-col justify-center items-center p-12 text-white'>
          <div className='max-w-md text-center'>
            <Image
              src='/register_logo.png'
              alt='Mythic GPU Logo'
              className='mx-auto w-24 h-auto mb-8'
              width={96}
              height={96}
              priority
            />
            <h2 className='text-3xl font-bold mb-6'>
              Power Your Projects with Mythic
            </h2>
            <p className='text-lg opacity-90 mb-8'>
              Create your account today and access high-performance GPUs for AI,
              rendering, development, and more — on demand and hassle-free.
            </p>
            <div className='grid grid-cols-2 gap-4 max-w-xs mx-auto'>
              <div className='bg-white/10 backdrop-blur-sm rounded-md p-4'>
                <div className='text-2xl font-bold'>500+</div>
                <div className='text-sm opacity-80'>GPUs Available</div>
              </div>
              <div className='bg-white/10 backdrop-blur-sm rounded-md p-4'>
                <div className='text-2xl font-bold'>99.9%</div>
                <div className='text-sm opacity-80'>Uptime Guarantee</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='w-full lg:w-1/2 flex items-center'>
        <div className='w-full px-4 sm:px-6 lg:px-8 py-12'>
          <div className='flex flex-col justify-center items-center w-full'>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
