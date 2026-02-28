import { Trash2, Edit } from 'lucide-react';
import toast from 'react-hot-toast';
import { getCategoryClass } from '@/components/shared/constants';

const HEADERS = [
  'Project Name',
  'Company',
  'Compute Power',
  'Level',
  'Duration',
  'Budget',
  'Profit',
  'Security Deposit',
  'Image',
  'Financial Distribution',
  'Actions',
];

export default function AvailableProjectTable({
  projects,
  onDelete,
  onEdit,
  isLoading,
}) {
  const handleDelete = (id) => {
    onDelete(id);
    toast.success('Project deleted successfully');
  };

  return (
    <div className='bg-white rounded-md shadow-sm overflow-hidden border border-gray-100 mt-2'>
      <div className='overflow-x-auto'>
        <table className='min-w-full divide-y divide-gray-200'>
          <thead className='bg-gray-50'>
            <tr>
              {HEADERS.map((title, idx) => (
                <th
                  key={idx}
                  className={`px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider ${
                    title === 'Actions' ? 'text-right' : 'text-left'
                  }`}
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className='bg-white divide-y divide-gray-200'>
            {isLoading ? (
              <tr>
                <td colSpan={5} className='py-10 text-center text-gray-500'>
                  <div className='flex justify-center items-center gap-2'>
                    <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
                    <span>Loading available projects..</span>
                  </div>
                </td>
              </tr>
            ) : projects.length === 0 ? (
              <tr>
                <td colSpan={6} className='py-10 text-center text-gray-500'>
                  No available project.
                </td>
              </tr>
            ) : (
              projects.map((project) => (
                <tr key={project.id || project._id || project.projectName}>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {project.projectName}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {project.companyName}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {project.computingPower} TOPS
                  </td>

                  <td className='px-6 py-3 whitespace-nowrap text-sm'>
                    <span
                      className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full capitalize ${getCategoryClass(
                        project.projectLevel
                      )}`}
                    >
                      {project?.projectLevel || '--'}
                    </span>
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {project.duration}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    ${project.budget}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    ${project.profitPercentage}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    ${project.securityDeposit}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    <img
                      src={project.imageUrl}
                      alt={project.projectName}
                      className='w-10 h-10 object-cover rounded-md mx-auto'
                    />
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    <div className='flex flex-wrap gap-2'>
                      {[
                        ['D', project.demandRepresentative],
                        ['E', project.executiveRepresentative],
                        ['G', project.gpuProvider],
                        ['P', project.platform],
                      ]
                        .filter(([, rep]) => rep)
                        .map(([abbr, rep]) => (
                          <div
                            key={abbr}
                            className='relative group bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-xs font-medium hover:bg-gray-200'
                          >
                            {abbr}: {rep.percentage}%
                            <div className='absolute z-10 hidden group-hover:block w-max px-2 py-1 bg-black text-white text-xs rounded shadow top-full left-1/2 -translate-x-1/2 mt-1'>
                              {rep.name}
                            </div>
                          </div>
                        ))}
                    </div>
                  </td>

                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    <button
                      onClick={() => onEdit(project)}
                      className='text-blue-600 hover:text-blue-800 mr-3'
                      aria-label='Edit project'
                    >
                      <Edit className='w-4 h-4' />
                    </button>
                    <button
                      onClick={() => handleDelete(project.id)}
                      className='text-red-600 hover:text-red-800'
                      aria-label='Delete project'
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
