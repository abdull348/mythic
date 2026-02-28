import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export const Breadcrumbs = ({ project }) => {
  return (
    <div className='bg-indigo-50 rounded-md p-4 md:p-7 mb-4 text-center'>
      <Link
        href='/projects'
        className='inline-flex items-center text-indigo-600 hover:underline font-medium transition-colors duration-200'
      >
        <span className='mr-2'>Projects</span>
        <span className='mx-1 text-indigo-400'>
          <ChevronRight className='h-4 w-4' />
        </span>
      </Link>

      <span className='ml-2 inline-block text-indigo-700 font-semibold'>
        {project?.company || 'Project Detail'}
      </span>
    </div>
  );
};
