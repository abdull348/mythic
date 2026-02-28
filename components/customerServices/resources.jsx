import { ChevronRight } from 'lucide-react';

const resources = [
  {
    title: 'GPU Selection Guide',
    description: 'Choose the right GPU for your workload',
    link: '#',
  },
  {
    title: 'API Documentation',
    description: 'Integrate with our GPU cloud',
    link: '#',
  },
  {
    title: 'Billing Help Center',
    description: 'Understand pricing and payments',
    link: '#',
  },
  {
    title: 'Performance Optimization',
    description: 'Maximize your GPU utilization',
    link: '#',
  },
];

const ResourceLink = ({ title, description, link }) => (
  <a
    href={link}
    className='group border border-gray-200 rounded-md p-4 hover:border-indigo-300 transition-colors'
  >
    <h3 className='font-medium text-gray-900 group-hover:text-indigo-600 mb-1'>
      {title}
    </h3>
    <p className='text-sm text-gray-600'>{description}</p>
    <div className='mt-3 flex items-center text-indigo-600 text-sm'>
      Learn more{' '}
      <ChevronRight className='ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform' />
    </div>
  </a>
);

const HelpfulResources = () => {
  return (
    <div className='bg-white rounded-md shadow-md p-8 max-w-4xl mx-auto mb-10 hidden md:block'>
      <h2 className='text-2xl font-bold text-gray-900 mb-10 text-center'>
        Helpful Resources
      </h2>
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {resources.map((resource, index) => (
          <ResourceLink
            key={index}
            title={resource.title}
            description={resource.description}
            link={resource.link}
          />
        ))}
      </div>
    </div>
  );
};

export default HelpfulResources;
