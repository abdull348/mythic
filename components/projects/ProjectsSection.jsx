import ProjectListing from './ProjectListing';

export const ProjectsSection = () => {
  return (
    <section className='py-16 px-4 bg-gray-50'>
      <div className='max-w-7xl mx-auto p-0 md:p-5'>
        <h2 className='text-4xl font-extrabold text-center text-gray-900 mb-4'>
          Active Projects
        </h2>
        <p className='text-gray-700 text-lg text-center md:text-lg max-w-3xl mx-auto mb-5'>
          Explore our current global projects across industries — powered by
          high-performance computing.
        </p>

        <ProjectListing />
      </div>
    </section>
  );
};
