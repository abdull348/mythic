export const ProjectSidebar = ({ project }) => {
  const payoutStructure = [
    {
      role: 'Demand Representative',
      name: project.demandRepresentative?.name,
      percentage: project.demandRepresentative?.percentage,
    },
    {
      role: 'Executive Representative',
      name: project.executiveRepresentative?.name,
      percentage: project.executiveRepresentative?.percentage,
    },
    {
      role: 'GPU Provider',
      name: project.gpuProvider?.name,
      percentage: project.gpuProvider?.percentage,
    },
    {
      role: 'Platform',
      name: project.platform?.name,
      percentage: project.platform?.percentage,
    },
  ].filter(item => item.name && item.percentage != null); // only include valid entries

  return (
    <div className='bg-white rounded-xl shadow-md p-3 md:p-6 border border-gray-100 transition-all duration-300 hover:shadow-lg'>
      <h3 className='text-xl font-bold mb-6 text-gray-800'>
        Financial Breakdown
      </h3>

      <div className='space-y-5'>
        {payoutStructure.map((item, index) => (
          <div
            key={index}
            className='p-2 rounded-lg hover:bg-blue-50 border border-blue-100 transition-colors duration-200'
          >
            <div className='flex justify-between items-start'>
              <div>
                <p className='text-sm font-medium text-gray-500'>{item.role}</p>
                <p className='mt-1 font-semibold text-gray-800'>{item.name}</p>
              </div>
              <div className='text-right'>
                <p className='text-sm font-medium text-gray-500'>
                  Amount Payable
                </p>
                <p className='mt-1 font-semibold text-indigo-700'>
                  {item.percentage}%
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
