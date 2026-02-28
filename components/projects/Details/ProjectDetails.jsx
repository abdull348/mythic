import { DetailItem } from './DetailItem';

export const ProjectDetails = ({ project }) => {
  return (
    <div className='bg-white border-1 border-blue-50 rounded-md shadow-md p-3 md:p-6 transition-all'>
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-8'>
        <DetailItem
          label='Budget'
          value={`${parseFloat(project.budget || 0).toFixed(2)} $`}
        />
        <DetailItem
          label='Project Duration'
          value={`${project.duration || 0} hours`}
        />
        <DetailItem
          label='Computing Power'
          value={`${project.computingPower || 0} TOPS`}
        />
        <DetailItem
          label='Security Deposit'
          value={`${parseFloat(project.securityDeposit || 0).toFixed(2)} $`}
        />
        <DetailItem
          label='Profit Percentage'
          value={`${project.profitPercentage || 0}% $`}
        />
      </div>

      <div>
        <h2 className='text-xl font-semibold text-gray-800 mb-3'>
          Project Details
        </h2>
        <p className='text-gray-600 leading-relaxed'>{project.description}</p>
      </div>
    </div>
  );
};
