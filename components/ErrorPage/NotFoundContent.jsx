'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Ghost, ChevronLeft } from 'lucide-react';
import FloatingBubble from './FloatingBubble';

const NotFoundContent = () => {
  return (
    <div className='relative min-h-screen flex items-center justify-center px-4 py-16'>
      <FloatingBubble top='15%' left='10%' delay={0.2} />
      <FloatingBubble top='35%' right='15%' delay={0.5} />
      <FloatingBubble bottom='30%' left='25%' delay={0.8} />

      <motion.div
        className='flex flex-col items-center max-w-md text-center'
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <div className='bg-indigo-50 p-5 rounded-full mb-6'>
          <Ghost className='w-16 h-16 text-indigo-500' />
        </div>
        <h1 className='text-2xl md:text-5xl font-bold text-gray-700 tracking-wide mb-4'>
          404 - Not Found
        </h1>
        <p className='text-base md:text-lg text-slate-600 leading-relaxed mb-6'>
          Looks like this page got lost in the GPU cloud.
          <br />
          It doesn’t exist or may have been moved.
        </p>
        <Link
          href='/'
          className='inline-flex items-center gap-2 px-5 py-2 md:px-6 md:py-3 bg-indigo-500 hover:bg-indigo-400 transition rounded-md text-white font-medium text-sm md:text-base shadow-lg'
        >
          <ChevronLeft className='w-4 h-4' />
          Back to Mythic
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFoundContent;
